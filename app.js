const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'As', 'A', 'B', 'H'];
const SCALES = {
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  majorPenta: [0, 2, 4, 7, 9],
  minorPenta: [0, 3, 5, 7, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11]
};

const ROWS = [
  { start: 57, keys: ['1', '2', '3', '4', '5', '6', '7'] },
  { start: 49, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u'] },
  { start: 53, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j'] },
  { start: 57, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'] },
  { start: 49, keys: [',', '.', '/', '8', '9', '0', '-'] }
];

const STRIPES = {
  red:   ['2-0', '2-3', '2-4', '3-3'],
  gold:  ['0-0', '0-1', '0-2', '0-3', '0-4', '0-5', '0-6'],
  blue:  ['1-6', '1-5', '1-4', '1-3', '1-2', '1-1', '1-0'],
  white: ['4-0', '4-1', '4-2', '4-3', '4-4', '4-5', '4-6']
};

const state = {
  view: '2d', instrument: 'harmonic', playMode: 'single', scale: 'chromatic',
  tuning: 432, bpm: 62, reverb: 0.6, arpeggiator: false, aumLevel: 0.45,
  rotX: 0.55, rotY: 0.35, rotSens: 0.0084, isDragging: false, dragMoved: false,
  lastMouse: { x: 0, y: 0 }, activeNodes: new Map(), activePcs: new Map(),
  ripples: [], nodes: [], triangles: [], melodyTimer: null,
  isRecordingLoop: false, loopStartTime: 0, currentEvents: [], tracks: [],
  loopTimers: [], isPlayingLoops: false, isRecordingWav: false,
  mediaRecorder: null, wavChunks: [], sleepTimer: null
};

let audioCtx, masterGain, reverbNode, reverbGain, destStream, aumNodes = null;
const ambientNodes = {};
const $ = (id) => document.getElementById(id);
const getMirrorPc = (pc) => (4 - pc + 12) % 12;
const midiToFreq = (m) => state.tuning * Math.pow(2, (m - 69) / 12);

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.78;

  const rate = audioCtx.sampleRate, len = rate * 2.6;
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

// Vokální syntezátor slabiky Óm / Aum (základní rezonance 136,1 Hz s formantovou modulací A-U-M)
function startAumDrone() {
  initAudio();
  if (aumNodes) return;
  const now = audioCtx.currentTime;
  const baseFreq = 136.1 * (state.tuning / 432);

  const oFund = audioCtx.createOscillator();
  const oFifth = audioCtx.createOscillator();
  const oOct = audioCtx.createOscillator();
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();

  oFund.type = 'sine';
  oFifth.type = 'triangle';
  oOct.type = 'sine';
  oFund.frequency.setValueAtTime(baseFreq, now);
  oFifth.frequency.setValueAtTime(baseFreq * 1.498, now); // cista kvinta
  oOct.frequency.setValueAtTime(baseFreq * 2, now);

  // Plynuly formantovy filtr pro prechod A -> U -> M
  const formant = audioCtx.createBiquadFilter();
  formant.type = 'bandpass';
  formant.frequency.setValueAtTime(420, now);
  formant.Q.value = 2.4;

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(0.11, now); // pomaly meditační dechovy cyklus (~9 s)
  lfoGain.gain.setValueAtTime(240, now);
  lfo.connect(lfoGain);
  lfoGain.connect(formant.frequency);

  const gFund = audioCtx.createGain(); gFund.gain.value = 0.55;
  const gFifth = audioCtx.createGain(); gFifth.gain.value = 0.22;
  const gOct = audioCtx.createGain(); gOct.gain.value = 0.18;
  const aumMaster = audioCtx.createGain();
  aumMaster.gain.setValueAtTime(0.001, now);
  aumMaster.gain.linearRampToValueAtTime(state.aumLevel * 0.35, now + 1.5);

  oFund.connect(gFund); gFund.connect(aumMaster);
  oFifth.connect(gFifth); gFifth.connect(formant);
  oOct.connect(gOct); gOct.connect(formant);
  formant.connect(aumMaster);
  aumMaster.connect(masterGain);

  [oFund, oFifth, oOct, lfo].forEach((o) => o.start(now));
  aumNodes = { oscs: [oFund, oFifth, oOct, lfo], gain: aumMaster, baseOscs: [oFund, oFifth, oOct] };
}

function stopAumDrone() {
  if (!aumNodes || !audioCtx) return;
  const now = audioCtx.currentTime;
  const { oscs, gain } = aumNodes;
  gain.gain.setValueAtTime(Math.max(0.001, gain.gain.value), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
  oscs.forEach((o) => { try { o.stop(now + 1.3); } catch (e) {} });
  aumNodes = null;
}

// Hraní tónu podle Eulerova Tonnetzu a Research Labu (harmonické alikvoty + čistý souzvuk v síti)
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

  if (state.instrument === 'harmonic') {
    // Harmonicka rezonance Tonnetz uzlu: zakladni ton + jemna alikvotni oktava a kvinta
    osc.type = 'sine';
    const o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    const o3 = audioCtx.createOscillator(), g3 = audioCtx.createGain();
    const flt = audioCtx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(freq * 3.5, now);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.15, now + 2.6);

    o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(vel * 0.16, now);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    o3.type = 'sine'; o3.frequency.setValueAtTime(freq * 1.498, now);
    g3.gain.setValueAtTime(vel * 0.08, now);
    g3.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vel * 0.44, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);

    osc.connect(flt);
    o2.connect(g2); g2.connect(flt);
    o3.connect(g3); g3.connect(flt);
    flt.connect(gain); gain.connect(masterGain);

    osc.start(now); o2.start(now); o3.start(now);
    osc.stop(now + 3.1); o2.stop(now + 3.1); o3.stop(now + 3.1);
  } else if (state.instrument === 'harp') {
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vel * 0.48, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
    osc.connect(gain); gain.connect(masterGain);
    osc.start(now); osc.stop(now + 2.6);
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

function detectChord(now) {
  for (const t of state.triangles) {
    if (t.nodes.every((x) => now - (state.activeNodes.get(x.id) || 0) < 2800)) {
      return t.type === 'major'
        ? `${t.nodes[0].name} dur (${t.nodes[0].name}–${t.nodes[1].name}–${t.nodes[2].name})`
        : `${t.nodes[0].name.toLowerCase()} moll (${t.nodes[0].name}–${t.nodes[2].name}–${t.nodes[1].name})`;
    }
  }
  return null;
}

function activateNodes(list, vel = 0.65) {
  const now = Date.now();
  list.forEach((n) => {
    state.activeNodes.set(n.id, now);
    state.activePcs.set(n.pitchClass, now);
    state.ripples.push({ x: n.screenX, y: n.screenY, r: 10, alpha: 0.9 });
    triggerSingleVoice(n.midi, vel);
  });

  const chord = detectChord(now);
  if (chord) $('chordStatus').textContent = chord;
  else if (list.length === 1) $('chordStatus').textContent = `${list[0].name} (${list[0].octave}) ↔ Zrcadlo D–As: ${NOTES[getMirrorPc(list[0].pitchClass)]}`;
  else $('chordStatus').textContent = list.map((n) => n.name).join(' – ');
}

function playNode(node, vel = 0.65) {
  if (!node) return;
  if (state.playMode === 'mirror') {
    const mirPc = getMirrorPc(node.pitchClass);
    const mir = state.nodes.find((x) => x.row === node.row && x.pitchClass === mirPc) || state.nodes.find((x) => x.pitchClass === mirPc);
    if (mir && mir.id !== node.id) return activateNodes([node, mir], vel);
  } else if (state.playMode === 'major' || state.playMode === 'minor') {
    const tri = state.triangles.find((t) => t.type === state.playMode && t.nodes[0].id === node.id)
             || state.triangles.find((t) => t.type === state.playMode && t.nodes.some((x) => x.id === node.id));
    if (tri) return activateNodes(tri.nodes, vel);
  }
  activateNodes([node], vel);
}

function buildGrid() {
  state.nodes = [];
  const grid = [];
  ROWS.forEach((rd, r) => {
    const rowArr = [];
    for (let c = 0; c < 7; c++) {
      const pc = (rd.start + c * 7) % 12;
      const oct = r === 1 || r === 4 ? 3 : 4;
      const id = `${r}-${c}`;
      const stripe = STRIPES.red.includes(id) ? '#f43f5e' : STRIPES.gold.includes(id) ? '#fbbf24' : STRIPES.blue.includes(id) ? '#38bdf8' : STRIPES.white.includes(id) ? '#e2e8f0' : null;
      const node = { id, row: r, col: c, midi: oct * 12 + pc, octave: oct, pitchClass: pc, name: NOTES[pc], keyLabel: rd.keys[c].toUpperCase(), stripe, screenX: 0, screenY: 0, z: 0 };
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

function bindPianoKeys() {
  document.querySelectorAll('.piano-key').forEach((btn) => {
    const pc = Number(btn.dataset.pc);
    const match = state.nodes.find((x) => x.row === 2 && x.pitchClass === pc) || state.nodes.find((x) => x.pitchClass === pc);
    btn.onpointerdown = (e) => { e.preventDefault(); if (match) playNode(match, 0.65); };
  });
}

const canvas = $('stage'), ctx = canvas.getContext('2d');
function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) { canvas.width = rect.width; canvas.height = rect.height; }
}
window.addEventListener('resize', resizeCanvas);

function drawHexagon(x, y, rad, fill, stroke, lw = 1.5) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    i === 0 ? ctx.moveTo(x + rad * Math.cos(a), y + rad * Math.sin(a)) : ctx.lineTo(x + rad * Math.cos(a), y + rad * Math.sin(a));
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
}

const isNodeLit = (n, now) => now - (state.activeNodes.get(n.id) || 0) < 2800;

function render() {
  const wrap = canvas.parentElement;
  if (canvas.width !== wrap.clientWidth || canvas.height !== wrap.clientHeight) resizeCanvas();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const now = Date.now(), allowed = SCALES[state.scale], cx = canvas.width / 2, cy = canvas.height / 2;

  document.querySelectorAll('.piano-key').forEach((k) => {
    k.classList.toggle('lit', now - (state.activePcs.get(Number(k.dataset.pc)) || 0) < 2800);
  });

  if (state.view === '2d') {
    const hexR = Math.max(18, Math.min((canvas.width - 16) / (9.2 * Math.sqrt(3)), (canvas.height - 16) / 7.8, 44));
    const hexW = Math.sqrt(3) * hexR, hexH = 1.5 * hexR;
    const startX = (canvas.width - 8 * hexW) / 2, startY = (canvas.height - 4 * hexH) / 2;

    state.nodes.forEach((n) => { n.screenX = startX + (n.col + n.row * 0.5) * hexW; n.screenY = startY + n.row * hexH; n.z = 0; });

    const axisNode = state.nodes.find((x) => x.id === '2-3');
    if (axisNode) {
      ctx.save(); ctx.setLineDash([5, 5]); ctx.beginPath();
      ctx.moveTo(axisNode.screenX, startY - hexR * 0.8); ctx.lineTo(axisNode.screenX, startY + 4 * hexH + hexR * 0.8);
      ctx.strokeStyle = 'rgba(244,63,94,0.45)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
    }

    state.nodes.forEach((n) => {
      const lit = isNodeLit(n, now), inScale = allowed.includes(n.pitchClass);
      const fill = lit ? 'rgba(56,189,248,0.34)' : n.stripe === '#f43f5e' ? 'rgba(244,63,94,0.12)' : inScale ? 'rgba(15,23,42,0.6)' : 'rgba(15,23,42,0.3)';
      const stroke = lit ? '#38bdf8' : n.stripe || (inScale ? '#334155' : '#1e293b');
      drawHexagon(n.screenX, n.screenY, hexR, fill, stroke, lit ? 2.1 : n.stripe ? 1.5 : 1.1);
    });

    state.triangles.forEach((tri) => {
      const [p0, p1, p2] = tri.nodes;
      const allLit = isNodeLit(p0, now) && isNodeLit(p1, now) && isNodeLit(p2, now);
      if (allLit) {
        ctx.beginPath(); ctx.moveTo(p0.screenX, p0.screenY); ctx.lineTo(p1.screenX, p1.screenY); ctx.lineTo(p2.screenX, p2.screenY); ctx.closePath();
        ctx.fillStyle = tri.type === 'major' ? 'rgba(251,191,36,0.36)' : 'rgba(167,139,250,0.36)';
        ctx.strokeStyle = tri.type === 'major' ? '#fbbf24' : '#a78bfa'; ctx.lineWidth = 2.2; ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc((p0.screenX + p1.screenX + p2.screenX) / 3, (p0.screenY + p1.screenY + p2.screenY) / 3, hexR * 0.24, 0, Math.PI * 2);
      ctx.strokeStyle = tri.type === 'major' ? (allLit ? '#fbbf24' : 'rgba(217,155,38,0.6)') : (allLit ? '#a78bfa' : 'rgba(139,92,246,0.6)');
      ctx.lineWidth = allLit ? 2 : 1.2; ctx.stroke();
    });

    state.ripples = state.ripples.filter((r) => r.alpha > 0.02);
    state.ripples.forEach((r) => {
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56,189,248,${r.alpha})`; ctx.lineWidth = 2; ctx.stroke();
      r.r += 1.6; r.alpha *= 0.95;
    });

    state.nodes.forEach((n) => {
      const lit = isNodeLit(n, now), inScale = allowed.includes(n.pitchClass);
      if (lit) {
        ctx.beginPath(); ctx.arc(n.screenX, n.screenY, hexR * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#0284c7'; ctx.fill(); ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.fillStyle = lit ? '#ffffff' : inScale ? '#f8fafc' : '#64748b';
      ctx.font = `700 ${Math.max(11, Math.round(hexR * 0.38))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n.name, n.screenX, n.screenY - hexR * 0.14);
      ctx.fillStyle = lit ? '#bae6fd' : '#64748b'; ctx.font = `${Math.max(8, Math.round(hexR * 0.24))}px system-ui`;
      ctx.fillText(n.keyLabel, n.screenX, n.screenY + hexR * 0.34);
    });
  } else {
    const R = Math.min(canvas.width, canvas.height) * 0.28, r = R * 0.46;
    const projected = state.nodes.map((n) => {
      const u = (n.col / 7) * Math.PI * 2, v = ((n.row + (n.col % 2) * 0.5) / 5) * Math.PI * 2;
      const x = (R + r * Math.cos(v)) * Math.cos(u), y = (R + r * Math.cos(v)) * Math.sin(u), z = r * Math.sin(v);
      const y1 = y * Math.cos(state.rotX) - z * Math.sin(state.rotX), z1 = y * Math.sin(state.rotX) + z * Math.cos(state.rotX);
      const x2 = x * Math.cos(state.rotY) + z1 * Math.sin(state.rotY), z2 = -x * Math.sin(state.rotY) + z1 * Math.cos(state.rotY);
      const scale = 560 / (560 + z2 + R);
      n.screenX = cx + x2 * scale; n.screenY = cy + y1 * scale; n.z = z2;
      return { node: n, scale };
    });

    state.triangles.forEach((tri) => {
      const [p0, p1, p2] = tri.nodes;
      const allLit = isNodeLit(p0, now) && isNodeLit(p1, now) && isNodeLit(p2, now);
      ctx.beginPath(); ctx.moveTo(p0.screenX, p0.screenY); ctx.lineTo(p1.screenX, p1.screenY); ctx.lineTo(p2.screenX, p2.screenY); ctx.closePath();
      if (allLit) {
        ctx.fillStyle = tri.type === 'major' ? 'rgba(251,191,36,0.38)' : 'rgba(167,139,250,0.38)'; ctx.fill();
        ctx.strokeStyle = tri.type === 'major' ? '#fbbf24' : '#a78bfa'; ctx.lineWidth = 2;
      } else { ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 0.9; }
      ctx.stroke();
    });

    projected.sort((a, b) => b.node.z - a.node.z).forEach(({ node, scale }) => {
      const lit = isNodeLit(node, now), inScale = allowed.includes(node.pitchClass);
      const stroke = lit ? '#7dd3fc' : node.stripe || (inScale ? '#38bdf8' : '#334155');
      const fill = lit ? '#0284c7' : node.stripe === '#f43f5e' ? 'rgba(244,63,94,0.35)' : node.stripe ? 'rgba(30,41,59,0.9)' : '#0f172a';
      drawHexagon(node.screenX, node.screenY, 22 * scale, fill, stroke, lit ? 2.4 : node.stripe ? 1.8 : 1.2);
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
    if (best) playNode(best, 0.65);
  }
  state.isDragging = false;
});
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const n = state.nodes.find((x) => x.keyLabel.toLowerCase() === e.key.toLowerCase());
  if (n) playNode(n, 0.65);
});

$('btnView2D').onclick = (e) => { state.view = '2d'; e.target.classList.add('active'); $('btnView3D').classList.remove('active'); };
$('btnView3D').onclick = (e) => { state.view = '3d'; e.target.classList.add('active'); $('btnView2D').classList.remove('active'); };
$('instrumentSelect').onchange = (e) => state.instrument = e.target.value;
$('playModeSelect').onchange = (e) => state.playMode = e.target.value;
$('scaleSelect').onchange = (e) => state.scale = e.target.value;
$('reverbSlider').oninput = (e) => { state.reverb = e.target.value / 100; $('reverbVal').textContent = `${e.target.value} %`; if (reverbGain) reverbGain.gain.value = state.reverb; };
$('arpToggle').onchange = (e) => state.arpeggiator = e.target.checked;

$('tuningSelect').onchange = (e) => {
  state.tuning = Number(e.target.value);
  if (aumNodes) {
    const f = 136.1 * (state.tuning / 432);
    aumNodes.baseOscs[0].frequency.value = f;
    aumNodes.baseOscs[1].frequency.value = f * 1.498;
    aumNodes.baseOscs[2].frequency.value = f * 2;
  }
};

$('aumToggle').onchange = (e) => e.target.checked ? startAumDrone() : stopAumDrone();
$('aumSlider').oninput = (e) => {
  state.aumLevel = e.target.value / 100;
  $('aumVal').textContent = `${e.target.value} %`;
  if (aumNodes && audioCtx) aumNodes.gain.gain.setTargetAtTime(state.aumLevel * 0.35, audioCtx.currentTime, 0.1);
};

['rain', 'sea', 'fire'].forEach((type) => {
  $(`${type}Slider`).oninput = (e) => {
    initAudio(); $(`${type}Val`).textContent = `${e.target.value} %`;
    if (ambientNodes[type]) ambientNodes[type].gain.value = (e.target.value / 100) * 0.25;
  };
});

const MELODIES = {
  torusPaths: ['2-0', '2-3', '2-4', '3-3', '2-3', '2-4', '2-5', '1-5', '2-1', '2-2', '2-6', '2-3'],
  sacredTriads: ['2-5', '2-2', '2-3', '2-4', '3-3', '2-2', '2-4', '2-5', '1-5', '2-6', '2-5', '2-3', '2-1'],
  mirrorSymmetry: ['2-3', '2-4', '2-2', '2-5', '2-1', '3-3', '1-3', '1-1'],
  calm: ['2-1', '2-5', '2-2', '2-4', '2-5', '1-5', '2-0', '2-4', '2-1', '2-2', '2-6', '2-3'],
  meditation: ['2-1', '2-2', '2-3', '2-4', '2-5', '2-4', '2-3', '2-2']
};

let melIdx = 0;
function startMelodyLoop() {
  if (state.melodyTimer) clearInterval(state.melodyTimer);
  const seq = MELODIES[$('melodySelect').value];
  const step = () => {
    const n = state.nodes.find((x) => x.id === seq[melIdx % seq.length]);
    if (n) activateNodes([n], 0.58);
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
      if (!tr.muted && state.isPlayingLoops) { const n = state.nodes.find((x) => x.midi === ev.midi); if (n) activateNodes([n], 0.55); }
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
    state.mediaRecorder.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(state.wavChunks, { type: 'audio/wav' })); a.download = 'tonnetz-aum-432hz.wav'; a.click(); };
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
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'audio/midi' })); a.download = 'tonnetz-aum.mid'; a.click();
};

buildGrid();
bindPianoKeys();
resizeCanvas();
render();
