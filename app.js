const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'];
const SCALES = {
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  majorPenta: [0, 2, 4, 7, 9],
  minorPenta: [0, 3, 5, 7, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11]
};

const ROWS = [
  { start: 57, keys: ['1', '2', '3', '4', '5', '6', '7'] }, // A, E, H, F#, C#, G#, D#
  { start: 49, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u'] }, // C#, G#, D#, B, F, C, G
  { start: 53, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j'] }, // F, C, G, D, A, E, H
  { start: 57, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'] }, // A, E, H, F#, C#, G#, D#
  { start: 49, keys: [',', '.', '/', '8', '9', '0', '-'] }  // C#, G#, D#, B, F, C, G
];

const state = {
  view: '2d',
  instrument: 'harp',
  playMode: 'single',
  scale: 'chromatic',
  tuning: 432,
  bpm: 64,
  reverb: 0.55,
  arpeggiator: false,
  rotX: 0.55,
  rotY: 0.35,
  rotSens: 0.0084,
  isDragging: false,
  dragMoved: false,
  lastMouse: { x: 0, y: 0 },
  nodes: [],
  triangles: [],
  litUntil: new Map(),
  ripples: [],
  melodyTimer: null,
  isRecordingLoop: false,
  loopStartTime: 0,
  currentEvents: [],
  tracks: [],
  loopTimers: [],
  isPlayingLoops: false,
  isRecordingWav: false,
  mediaRecorder: null,
  wavChunks: [],
  sleepTimer: null
};

let audioCtx, masterGain, reverbNode, reverbGain, destStream, droneOsc, droneGain;
const ambientNodes = {};
const $ = (id) => document.getElementById(id);
const midiToFreq = (m) => state.tuning * Math.pow(2, (m - 69) / 12);

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.78;

  const rate = audioCtx.sampleRate, len = rate * 2.5;
  const imp = audioCtx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const d = imp.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
  }
  reverbNode = audioCtx.createConvolver();
  reverbNode.buffer = imp;
  reverbGain = audioCtx.createGain();
  reverbGain.gain.value = state.reverb;
  destStream = audioCtx.createMediaStreamDestination();

  masterGain.connect(audioCtx.destination);
  masterGain.connect(reverbNode);
  reverbNode.connect(reverbGain);
  reverbGain.connect(audioCtx.destination);
  masterGain.connect(destStream);
  reverbGain.connect(destStream);

  const nBuf = audioCtx.createBuffer(1, rate * 3, rate);
  const nData = nBuf.getChannelData(0);
  for (let i = 0; i < nData.length; i++) nData[i] = Math.random() * 2 - 1;

  ['rain', 'sea', 'fire'].forEach((type) => {
    const src = audioCtx.createBufferSource();
    src.buffer = nBuf; src.loop = true;
    const flt = audioCtx.createBiquadFilter();
    flt.type = type === 'rain' ? 'bandpass' : type === 'sea' ? 'lowpass' : 'highpass';
    flt.frequency.value = type === 'rain' ? 1100 : type === 'sea' ? 340 : 1800;
    if (type === 'rain') flt.Q.value = 0.6;
    const g = audioCtx.createGain();
    g.gain.value = 0;
    src.connect(flt); flt.connect(g); g.connect(masterGain);
    src.start();
    ambientNodes[type] = g;
  });
}

function triggerSingleVoice(midi, vel = 0.65, isSub = false) {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  if (state.arpeggiator && !isSub) {
    [0, 4, 7, 12].forEach((step, idx) => setTimeout(() => triggerSingleVoice(midi + step, vel * 0.85, true), idx * 140));
    return;
  }

  const now = audioCtx.currentTime, freq = midiToFreq(midi);
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.frequency.setValueAtTime(freq, now);

  if (state.instrument === 'harp') {
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vel * 0.48, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    osc.connect(gain); gain.connect(masterGain);
    osc.start(now); osc.stop(now + 2.5);
  } else if (state.instrument === 'bowl') {
    osc.type = 'sine';
    const ov = audioCtx.createOscillator(), og = audioCtx.createGain();
    ov.type = 'sine'; ov.frequency.setValueAtTime(freq * 2.756, now);
    og.gain.setValueAtTime(vel * 0.14, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vel * 0.45, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);
    osc.connect(gain); ov.connect(og); og.connect(gain); gain.connect(masterGain);
    osc.start(now); ov.start(now); osc.stop(now + 4.6); ov.stop(now + 4.6);
  } else {
    osc.type = 'sine';
    const flt = audioCtx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(freq * 4, now);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.2, now + 1.5);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vel * 0.48, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
    osc.connect(flt); flt.connect(gain); gain.connect(masterGain);
    osc.start(now); osc.stop(now + 2.0);
  }

  if (state.isRecordingLoop) {
    state.currentEvents.push({ midi, time: performance.now() - state.loopStartTime });
  }
}

function buildGrid() {
  state.nodes = [];
  const grid = [];
  ROWS.forEach((rd, r) => {
    const rowArr = [];
    for (let c = 0; c < 7; c++) {
      const pc = (rd.start + c * 7) % 12;
      const oct = r === 1 || r === 4 ? 3 : 4;
      const node = { id: `${r}-${c}`, row: r, col: c, pc, octave: oct, midi: oct * 12 + pc, name: NOTES[pc], keyLabel: rd.keys[c].toUpperCase(), screenX: 0, screenY: 0, z: 0 };
      state.nodes.push(node);
      rowArr.push(node);
    }
    grid.push(rowArr);
  });

  state.triangles = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      state.triangles.push({ type: 'major', nodes: [grid[r][c], grid[r][c + 1], grid[r + 1][c]] });
      state.triangles.push({ type: 'minor', nodes: [grid[r][c + 1], grid[r + 1][c], grid[r + 1][c + 1]] });
    }
  }
}

const getLitAlpha = (id, now) => {
  const until = state.litUntil.get(id) || 0;
  return until <= now ? 0 : Math.min(1, (until - now) / 1400);
};

function detectChord(now) {
  for (const t of state.triangles) {
    if (t.nodes.every((x) => getLitAlpha(x.id, now) > 0.25)) {
      return t.type === 'major'
        ? `${t.nodes[0].name} dur (${t.nodes[0].name}–${t.nodes[1].name}–${t.nodes[2].name})`
        : `${t.nodes[0].name.toLowerCase()} moll (${t.nodes[0].name}–${t.nodes[2].name}–${t.nodes[1].name})`;
    }
  }
  return null;
}

function activateNodes(nodeList, customLabel = null, holdMs = 1600) {
  const now = Date.now();
  nodeList.forEach((n) => {
    state.nodes.filter((x) => x.pc === n.pc).forEach((same) => state.litUntil.set(same.id, now + holdMs));
    state.ripples.push({ x: n.screenX, y: n.screenY, r: 10, alpha: 0.85 });
    triggerSingleVoice(n.midi, 0.65);
  });

  if (customLabel) {
    $('chordStatus').textContent = customLabel;
  } else {
    const chord = detectChord(now);
    $('chordStatus').textContent = chord || (nodeList.length === 1 ? `${nodeList[0].name} (${nodeList[0].octave})` : nodeList.map((x) => x.name).join('–'));
  }
}

function playNode(node) {
  if (!node) return;
  if (state.playMode === 'major' || state.playMode === 'minor') {
    const tri = state.triangles.find((t) => t.type === state.playMode && t.nodes[0].id === node.id)
             || state.triangles.find((t) => t.type === state.playMode && t.nodes.some((x) => x.id === node.id));
    if (tri) return activateNodes(tri.nodes, null, 1800);
  }
  activateNodes([node], null, 1600);
}

const canvas = $('stage'), ctx = canvas.getContext('2d');
function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) { canvas.width = rect.width; canvas.height = rect.height; }
}
window.addEventListener('resize', resizeCanvas);

function drawHexagon(x, y, rad, fill, stroke, lw = 1.2) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    i === 0 ? ctx.moveTo(x + rad * Math.cos(a), y + rad * Math.sin(a)) : ctx.lineTo(x + rad * Math.cos(a), y + rad * Math.sin(a));
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
}

function render() {
  const wrap = canvas.parentElement;
  if (canvas.width !== wrap.clientWidth || canvas.height !== wrap.clientHeight) resizeCanvas();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const now = Date.now(), allowed = SCALES[state.scale], cx = canvas.width / 2, cy = canvas.height / 2;

  if (state.view === '2d') {
    const hexR = Math.max(18, Math.min((canvas.width - 16) / (9.2 * Math.sqrt(3)), (canvas.height - 16) / 7.8, 44));
    const hexW = Math.sqrt(3) * hexR, hexH = 1.5 * hexR;
    const startX = (canvas.width - 8 * hexW) / 2, startY = (canvas.height - 4 * hexH) / 2;

    state.nodes.forEach((n) => {
      n.screenX = startX + (n.col + n.row * 0.5) * hexW;
      n.screenY = startY + n.row * hexH;
      n.z = 0;
    });

    // 1. Sestiuhlenikova mrizka presne podle obrazku
    state.nodes.forEach((n) => {
      const alpha = getLitAlpha(n.id, now), inScale = allowed.includes(n.pc);
      const fill = alpha > 0 ? `rgba(56, 189, 248, ${(0.42 * alpha).toFixed(2)})` : inScale ? 'rgba(15, 23, 42, 0.55)' : 'rgba(15, 23, 42, 0.25)';
      const stroke = alpha > 0 ? `rgba(125, 211, 252, ${(0.35 + 0.65 * alpha).toFixed(2)})` : inScale ? 'rgba(51, 65, 85, 0.85)' : 'rgba(30, 41, 59, 0.6)';
      drawHexagon(n.screenX, n.screenY, hexR, fill, stroke, alpha > 0 ? 1.8 : 1.15);
    });

    // 2. Zlate a fialove krouzky a trojuhelniky akordu mezi uzly
    state.triangles.forEach((tri) => {
      const [p0, p1, p2] = tri.nodes;
      const minAlpha = Math.min(getLitAlpha(p0.id, now), getLitAlpha(p1.id, now), getLitAlpha(p2.id, now));
      if (minAlpha > 0.25) {
        ctx.beginPath(); ctx.moveTo(p0.screenX, p0.screenY); ctx.lineTo(p1.screenX, p1.screenY); ctx.lineTo(p2.screenX, p2.screenY); ctx.closePath();
        ctx.fillStyle = tri.type === 'major' ? `rgba(251, 191, 36, ${(0.42 * minAlpha).toFixed(2)})` : `rgba(167, 139, 250, ${(0.42 * minAlpha).toFixed(2)})`;
        ctx.strokeStyle = tri.type === 'major' ? '#fbbf24' : '#a78bfa'; ctx.lineWidth = 2.2; ctx.fill(); ctx.stroke();
      }
      const tx = (p0.screenX + p1.screenX + p2.screenX) / 3;
      const ty = (p0.screenY + p1.screenY + p2.screenY) / 3;
      ctx.beginPath(); ctx.arc(tx, ty, hexR * 0.25, 0, Math.PI * 2);
      ctx.strokeStyle = tri.type === 'major' ? (minAlpha > 0.25 ? '#fbbf24' : 'rgba(217, 155, 38, 0.7)') : (minAlpha > 0.25 ? '#a78bfa' : 'rgba(139, 92, 246, 0.7)');
      ctx.lineWidth = minAlpha > 0.25 ? 2.0 : 1.3; ctx.stroke();
    });

    // 3. Zvukove vlny
    state.ripples = state.ripples.filter((r) => r.alpha > 0.02);
    state.ripples.forEach((r) => {
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56, 189, 248, ${r.alpha})`; ctx.lineWidth = 2; ctx.stroke();
      r.r += 1.6; r.alpha *= 0.95;
    });

    // 4. Nazvy tonu v centrech sestiuhleniku
    state.nodes.forEach((n) => {
      const alpha = getLitAlpha(n.id, now), inScale = allowed.includes(n.pc);
      ctx.fillStyle = alpha > 0.2 ? '#ffffff' : inScale ? '#cbd5e1' : '#64748b';
      ctx.font = `600 ${Math.max(12, Math.round(hexR * 0.42))}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.name, n.screenX, n.screenY);
    });
  } else {
    // 3D Toroid
    const R = Math.min(canvas.width, canvas.height) * 0.28, r = R * 0.46;
    const projected = state.nodes.map((n) => {
      const u = (n.col / 7) * Math.PI * 2, v = (n.row / 5) * Math.PI * 2;
      const x = (R + r * Math.cos(v)) * Math.cos(u), y = (R + r * Math.cos(v)) * Math.sin(u), z = r * Math.sin(v);
      const y1 = y * Math.cos(state.rotX) - z * Math.sin(state.rotX), z1 = y * Math.sin(state.rotX) + z * Math.cos(state.rotX);
      const x2 = x * Math.cos(state.rotY) + z1 * Math.sin(state.rotY), z2 = -x * Math.sin(state.rotY) + z1 * Math.cos(state.rotY);
      const scale = 560 / (560 + z2 + R);
      n.screenX = cx + x2 * scale; n.screenY = cy + y1 * scale; n.z = z2;
      return { node: n, scale };
    });

    state.triangles.forEach((tri) => {
      const [p0, p1, p2] = tri.nodes;
      const minAlpha = Math.min(getLitAlpha(p0.id, now), getLitAlpha(p1.id, now), getLitAlpha(p2.id, now));
      ctx.beginPath(); ctx.moveTo(p0.screenX, p0.screenY); ctx.lineTo(p1.screenX, p1.screenY); ctx.lineTo(p2.screenX, p2.screenY); ctx.closePath();
      if (minAlpha > 0.25) {
        ctx.fillStyle = tri.type === 'major' ? 'rgba(251,191,36,0.38)' : 'rgba(167,139,250,0.38)'; ctx.fill();
        ctx.strokeStyle = tri.type === 'major' ? '#fbbf24' : '#a78bfa'; ctx.lineWidth = 2;
      } else { ctx.strokeStyle = 'rgba(56,189,248,0.16)'; ctx.lineWidth = 0.9; }
      ctx.stroke();
    });

    projected.sort((a, b) => b.node.z - a.node.z).forEach(({ node, scale }) => {
      const alpha = getLitAlpha(node.id, now), inScale = allowed.includes(node.pc);
      drawHexagon(node.screenX, node.screenY, 22 * scale, alpha > 0 ? '#0284c7' : '#0f172a', alpha > 0 ? '#7dd3fc' : inScale ? '#38bdf8' : '#334155', alpha > 0 ? 2.2 : 1.2);
      ctx.fillStyle = inScale ? '#f8fafc' : '#64748b'; ctx.font = `bold ${Math.max(10, Math.round(12 * scale))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(node.name, node.screenX, node.screenY);
    });
  }
  requestAnimationFrame(render);
}

canvas.addEventListener('pointerdown', (e) => { state.isDragging = true; state.dragMoved = false; state.lastMouse = { x: e.clientX, y: e.clientY }; });
window.addEventListener('pointermove', (e) => {
  if (!state.isDragging) return;
  const dx = e.clientX - state.lastMouse.x, dy = e.clientY - state.lastMouse.y;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.dragMoved = true;
  if (state.view === '3d') { state.rotY += dx * state.rotSens; state.rotX += dy * state.rotSens; }
  state.lastMouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointerup', (e) => {
  if (state.isDragging && !state.dragMoved) {
    const rect = canvas.getBoundingClientRect();
    let best = null, bestD = 42;
    state.nodes.forEach((n) => {
      const d = Math.hypot(n.screenX - (e.clientX - rect.left), n.screenY - (e.clientY - rect.top));
      if (d < bestD) { bestD = d; best = n; }
    });
    if (best) playNode(best);
  }
  state.isDragging = false;
});
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const n = state.nodes.find((x) => x.keyLabel.toLowerCase() === e.key.toLowerCase());
  if (n) playNode(n);
});

$('btnView2D').onclick = (e) => { state.view = '2d'; e.target.classList.add('active'); $('btnView3D').classList.remove('active'); };
$('btnView3D').onclick = (e) => { state.view = '3d'; e.target.classList.add('active'); $('btnView2D').classList.remove('active'); };
$('instrumentSelect').onchange = (e) => state.instrument = e.target.value;
$('playModeSelect').onchange = (e) => state.playMode = e.target.value;
$('scaleSelect').onchange = (e) => state.scale = e.target.value;
$('reverbSlider').oninput = (e) => { state.reverb = e.target.value / 100; $('reverbVal').textContent = `${e.target.value} %`; if (reverbGain) reverbGain.gain.value = state.reverb; };
$('arpToggle').onchange = (e) => state.arpeggiator = e.target.checked;
$('tuningSelect').onchange = (e) => { state.tuning = Number(e.target.value); if (droneOsc) droneOsc.frequency.value = midiToFreq(38); };

$('droneToggle').onchange = (e) => {
  initAudio();
  if (e.target.checked) {
    droneOsc = audioCtx.createOscillator(); droneGain = audioCtx.createGain();
    droneOsc.type = 'sine'; droneOsc.frequency.value = midiToFreq(38); droneGain.gain.value = 0.14;
    droneOsc.connect(droneGain); droneGain.connect(masterGain); droneOsc.start();
  } else if (droneOsc) { droneOsc.stop(); droneOsc = null; }
};

['rain', 'sea', 'fire'].forEach((type) => {
  $(`${type}Slider`).oninput = (e) => {
    initAudio(); $(`${type}Val`).textContent = `${e.target.value} %`;
    if (ambientNodes[type]) ambientNodes[type].gain.value = (e.target.value / 100) * 0.25;
  };
});

const MELODIES = {
  eveningCalm: [
    { ids: ['2-1', '2-5', '2-2'], label: 'C dur (C–E–G)' },
    { ids: ['2-4', '2-5', '1-5'], label: 'a moll (A–C–E)' },
    { ids: ['2-0', '2-4', '2-1'], label: 'F dur (F–A–C)' },
    { ids: ['2-2', '2-6', '2-3'], label: 'G dur (G–H–D)' }
  ],
  videoExact: [
    { ids: ['2-5'], label: 'E (4)' }, { ids: ['2-2'], label: 'G (3)' }, { ids: ['2-3', '2-4', '3-3'], label: 'D dur (D–A–F#)' },
    { ids: ['3-3'], label: 'F# (3)' }, { ids: ['2-2'], label: 'G (3)' }, { ids: ['2-4', '2-5', '1-5'], label: 'a moll (A–C–E)' },
    { ids: ['2-6'], label: 'H (3)' }, { ids: ['2-5'], label: 'E (4)' }, { ids: ['2-3'], label: 'D (4)' }, { ids: ['2-1'], label: 'C (4)' }
  ],
  meditation: [
    { ids: ['2-1'], label: 'C (4)' }, { ids: ['2-2'], label: 'G (3)' }, { ids: ['2-3'], label: 'D (4)' },
    { ids: ['2-4'], label: 'A (3)' }, { ids: ['2-5'], label: 'E (4)' }, { ids: ['2-4'], label: 'A (3)' }
  ],
  cosmic: [
    { ids: ['2-5'], label: 'E (4)' }, { ids: ['2-6'], label: 'H (3)' }, { ids: ['3-3'], label: 'F# (3)' },
    { ids: ['2-3'], label: 'D (4)' }, { ids: ['2-4'], label: 'A (3)' }
  ]
};

let melIdx = 0;
function startMelodyLoop() {
  if (state.melodyTimer) clearInterval(state.melodyTimer);
  const seq = MELODIES[$('melodySelect').value];
  const step = () => {
    const item = seq[melIdx % seq.length];
    const targetNodes = item.ids.map((id) => state.nodes.find((n) => n.id === id)).filter(Boolean);
    if (targetNodes.length) activateNodes(targetNodes, item.label, 1250);
    melIdx++;
  };
  step();
  state.melodyTimer = setInterval(step, Math.round(60000 / state.bpm));
}

$('bpmSlider').oninput = (e) => { state.bpm = Number(e.target.value); $('bpmVal').textContent = `${state.bpm} BPM`; if (state.melodyTimer) startMelodyLoop(); };
$('btnPlayMelody').onclick = (e) => {
  if (state.melodyTimer) { clearInterval(state.melodyTimer); state.melodyTimer = null; e.target.textContent = '▶ Přehrát'; return; }
  melIdx = 0; startMelodyLoop(); e.target.textContent = '■ Zastavit';
};

$('sleepSelect').onchange = (e) => {
  if (state.sleepTimer) clearTimeout(state.sleepTimer);
  const mins = Number(e.target.value);
  if (mins > 0 && masterGain) state.sleepTimer = setTimeout(() => masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 15), mins * 60000);
};

$('btnRecLoop').onclick = () => {
  initAudio();
  if (!state.isRecordingLoop) {
    state.isRecordingLoop = true; state.loopStartTime = performance.now(); state.currentEvents = [];
    $('btnRecLoop').textContent = '■ Uložit stopu'; $('btnRecLoop').classList.add('recording');
  } else {
    state.isRecordingLoop = false; $('btnRecLoop').textContent = '● Nahrát smyčku'; $('btnRecLoop').classList.remove('recording');
    if (state.currentEvents.length) {
      state.tracks.push({ id: state.tracks.length + 1, events: [...state.currentEvents], duration: Math.max(1500, performance.now() - state.loopStartTime), muted: false });
      renderTracks(); $('btnPlayLoop').disabled = false; $('btnClearLoops').disabled = false; $('btnExportMidi').disabled = false;
    }
  }
};

function renderTracks() {
  $('tracksList').innerHTML = '';
  state.tracks.forEach((tr) => {
    const div = document.createElement('div'); div.className = 'track-item';
    div.innerHTML = `<span>Stopa #${tr.id} (${tr.events.length} tónů)</span>`;
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = tr.muted ? 'Ztlumeno' : 'Aktivní';
    b.onclick = () => { tr.muted = !tr.muted; renderTracks(); };
    div.appendChild(b); $('tracksList').appendChild(div);
  });
}

$('btnPlayLoop').onclick = () => {
  if (state.isPlayingLoops) { state.loopTimers.forEach(clearInterval); state.loopTimers = []; state.isPlayingLoops = false; $('btnPlayLoop').textContent = '▶ Přehrát smyčky'; return; }
  state.isPlayingLoops = true; $('btnPlayLoop').textContent = '■ Zastavit smyčky';
  state.tracks.forEach((tr) => {
    const sched = () => !tr.muted && tr.events.forEach((ev) => setTimeout(() => {
      if (!tr.muted && state.isPlayingLoops) { const n = state.nodes.find((x) => x.midi === ev.midi); if (n) activateNodes([n], null, 1200); }
    }, ev.time));
    sched(); state.loopTimers.push(setInterval(sched, tr.duration));
  });
};

$('btnClearLoops').onclick = () => {
  state.loopTimers.forEach(clearInterval); state.loopTimers = []; state.tracks = []; state.isPlayingLoops = false;
  renderTracks(); $('btnPlayLoop').disabled = true; $('btnClearLoops').disabled = true; $('btnExportMidi').disabled = true;
};

$('btnRecWav').onclick = (e) => {
  initAudio();
  if (!state.isRecordingWav) {
    state.wavChunks = []; state.mediaRecorder = new MediaRecorder(destStream.stream);
    state.mediaRecorder.ondataavailable = (ev) => state.wavChunks.push(ev.data);
    state.mediaRecorder.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(state.wavChunks, { type: 'audio/wav' })); a.download = 'torus-tonnetz-synth.wav'; a.click(); };
    state.mediaRecorder.start(); state.isRecordingWav = true; e.target.textContent = '■ Uložit WAV'; e.target.classList.add('recording');
  } else { state.mediaRecorder.stop(); state.isRecordingWav = false; e.target.textContent = '● Záznam WAV'; e.target.classList.remove('recording'); }
};

function encodeVarLen(v) {
  let buf = v & 0x7f; const out = [];
  while ((v >>= 7)) { buf <<= 8; buf |= (v & 0x7f) | 0x80; }
  while (true) { out.push(buf & 0xff); if (buf & 0x80) buf >>= 8; else break; }
  return out;
}

$('btnExportMidi').onclick = () => {
  const evs = state.tracks.flatMap((t) => t.events).sort((a, b) => a.time - b.time);
  if (!evs.length) return;
  const td = []; let last = 0;
  evs.forEach((ev) => { const t = Math.round((ev.time / 1000) * 192); td.push(...encodeVarLen(Math.max(0, t - last)), 0x90, ev.midi, 0x50, ...encodeVarLen(96), 0x80, ev.midi, 0x00); last = t; });
  td.push(0x00, 0xff, 0x2f, 0x00);
  const len = td.length;
  const bytes = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 0x60, 0x4d, 0x54, 0x72, 0x6b, (len >> 24) & 0xff, (len >> 16) & 0xff, (len >> 8) & 0xff, len & 0xff, ...td];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'audio/midi' })); a.download = 'torus-tonnetz-synth.mid'; a.click();
};

buildGrid();
resizeCanvas();
render();
