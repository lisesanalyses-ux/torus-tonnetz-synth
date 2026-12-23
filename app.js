const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'];
const BLACK_PCS = [1, 3, 6, 8, 10];

const GRID_LAYOUT = [
  { startMidi: 57, keys: ['1', '2', '3', '4', '5', '6', '7'] },
  { startMidi: 49, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u'] },
  { startMidi: 53, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j'] },
  { startMidi: 57, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'] },
  { startMidi: 49, keys: [',', '.', '/', '8', '9', '0', '-'] }
];

const I18N = {
  cs: {
    subtitle: 'Interaktivní harmonická tónová mřížka & 3D Toroid',
    midiOff: 'MIDI: Nepřipojeno', midiOn: 'MIDI: Připojeno',
    view2d: '2D Mřížka', view3d: '3D Toroid',
    legendActive: 'Aktivní tón', legendMajor: 'Durový trojzvuk', legendMinor: 'Mollový trojzvuk',
    hint: 'Kvinty (→) · Velké tercie (↘) · Malé tercie (↗) · Klávesy Q–U, A–J, Z–M',
    secInstrument: 'Zvukový rejstřík & Režim', lblInstrument: 'Zvukový rejstřík',
    instHarp: 'Harfa', instPad: 'Jemný syntezátor (Pad)', instBowl: 'Tibetská mísa', instPiano: 'Elektrické piano',
    lblPlayMode: 'Režim kliknutí',
    modeSingle: 'Jednotlivé tóny (s detekcí akordů)',
    modeMajor: 'Durový trojzvuk (Zlatý)',
    modeMinor: 'Mollový trojzvuk (Fialový)',
    lblReverb: 'Dozvuk (Ozvěna)', lblTuning: 'Ladění komorního A',
    tun432: '432 Hz (Relaxační)', tun440: '440 Hz (Standardní)',
    secRelax: 'Relaxační melodie', lblMelody: 'Výběr melodie',
    melVideo: 'Harmonická sekvence (Dur & Moll)',
    melCalm: 'Klidné rozklady (Cmaj7 – Am7)',
    melMed: 'Meditativní kvinty',
    lblBpm: 'Tempo', btnPlay: '▶ Přehrát', btnStop: '■ Zastavit',
    secLooper: 'Looper & Export', btnRecLoop: '● Nahrát', btnSaveLoop: '■ Uložit',
    btnPlayLoop: '▶ Přehrát', btnStopLoop: '■ Zastavit', btnClearLoops: 'Smazat',
    btnWav: '● Záznam WAV', btnSaveWav: '■ Uložit WAV', btnMidi: 'Stáhnout MIDI',
    ready: 'Připraveno ke hře'
  },
  en: {
    subtitle: 'Interactive Harmonic Tone Lattice & 3D Toroid',
    midiOff: 'MIDI: Disconnected', midiOn: 'MIDI: Connected',
    view2d: '2D Grid', view3d: '3D Toroid',
    legendActive: 'Active Note', legendMajor: 'Major Triad', legendMinor: 'Minor Triad',
    hint: 'Fifths (→) · Major Thirds (↘) · Minor Thirds (↗) · Keys Q–U, A–J, Z–M',
    secInstrument: 'Instrument & Mode', lblInstrument: 'Instrument Preset',
    instHarp: 'Harp', instPad: 'Soft Ambient Pad', instBowl: 'Tibetan Bowl', instPiano: 'Electric Piano',
    lblPlayMode: 'Click Mode',
    modeSingle: 'Single Notes (with Chord Detection)',
    modeMajor: 'Major Triad (Gold)',
    modeMinor: 'Minor Triad (Purple)',
    lblReverb: 'Reverb (Echo)', lblTuning: 'Concert A Tuning',
    tun432: '432 Hz (Relaxing)', tun440: '440 Hz (Standard)',
    secRelax: 'Relaxing Melody', lblMelody: 'Select Melody',
    melVideo: 'Harmonic Sequence (Major & Minor)',
    melCalm: 'Calm Arpeggios (Cmaj7 – Am7)',
    melMed: 'Meditative Fifths',
    lblBpm: 'Tempo', btnPlay: '▶ Play', btnStop: '■ Stop',
    secLooper: 'Looper & Export', btnRecLoop: '● Record', btnSaveLoop: '■ Save',
    btnPlayLoop: '▶ Play', btnStopLoop: '■ Stop', btnClearLoops: 'Clear',
    btnWav: '● Record WAV', btnSaveWav: '■ Save WAV', btnMidi: 'Download MIDI',
    ready: 'Ready to play'
  }
};

const state = {
  lang: 'cs', midiConnected: false, view: '2d', instrument: 'harp', playMode: 'single',
  tuning: 432, bpm: 68, reverb: 0.6,
  rotX: 0.55, rotY: 0.35, isDown: false, dragMoved: false, lastMouse: { x: 0, y: 0 },
  nodes: [], triangles: [],
  activeNotes: new Map(),
  activePcs: new Map(),
  heldVoices: new Map(),
  ripples: [],
  melodyTimer: null, isRecLoop: false, loopStart: 0, curEvents: [],
  tracks: [], loopTimers: [], isPlayingLoops: false, isRecWav: false,
  recorder: null, wavChunks: []
};

let audioCtx, masterGain, compressor, reverbNode, reverbGain, destStream;
const $ = (id) => document.getElementById(id);

function buildGrid() {
  state.nodes = [];
  const grid = [];

  GRID_LAYOUT.forEach((rowDef, r) => {
    const rowNodes = [];
    for (let c = 0; c < 7; c++) {
      const pc = (rowDef.startMidi + c * 7) % 12;
      const octave = r === 0 ? 4 : r === 1 ? 3 : r === 2 ? 4 : r === 3 ? 4 : 3;
      const midi = octave * 12 + pc;
      const node = {
        id: `${r}-${c}`,
        row: r,
        col: c,
        pc,
        midi,
        octave,
        name: NOTE_NAMES[pc],
        key: rowDef.keys[c],
        screenX: 0,
        screenY: 0,
        z: 0
      };
      state.nodes.push(node);
      rowNodes.push(node);
    }
    grid.push(rowNodes);
  });

  state.triangles = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const a = grid[r][c];
      const b = grid[r][c + 1];
      const d = grid[r + 1][c];
      const e = grid[r + 1][c + 1];
      state.triangles.push({ type: 'major', nodes: [a, b, d] });
      state.triangles.push({ type: 'minor', nodes: [b, d, e] });
    }
  }
}

function buildPianoKeyboard() {
  const kb = $('pianoKeyboard');
  kb.innerHTML = '';
  for (let pc = 0; pc < 12; pc++) {
    const keyBtn = document.createElement('button');
    keyBtn.type = 'button';
    const isBlack = BLACK_PCS.includes(pc);
    keyBtn.className = `piano-key ${isBlack ? 'black' : 'white'}`;
    keyBtn.dataset.pc = pc;
    const matchNode = state.nodes.find((n) => n.row === 2 && n.pc === pc) || state.nodes.find((n) => n.pc === pc);
    keyBtn.innerHTML = `<span class="piano-key-name">${NOTE_NAMES[pc]}</span><span class="piano-key-hint">${matchNode ? matchNode.key.toUpperCase() : ''}</span>`;
    keyBtn.onpointerdown = (e) => {
      e.preventDefault();
      if (matchNode) handleNodeTrigger(matchNode, 0.65, true);
    };
    keyBtn.onpointerup = () => releaseHeld();
    keyBtn.onpointerleave = () => releaseHeld();
    kb.appendChild(keyBtn);
  }
}

function applyLang(lang) {
  state.lang = lang;
  const d = I18N[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.getAttribute('data-i18n');
    if (d[k]) el.textContent = d[k];
  });
  $('midiStatus').textContent = state.midiConnected ? d.midiOn : d.midiOff;
}

$('btnLang').onclick = () => applyLang(state.lang === 'cs' ? 'en' : 'cs');

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  compressor = audioCtx.createDynamicsCompressor();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.8;

  const len = audioCtx.sampleRate * 2.8;
  const imp = audioCtx.createBuffer(2, len, audioCtx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const ch = imp.getChannelData(c);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  }
  reverbNode = audioCtx.createConvolver();
  reverbNode.buffer = imp;
  reverbGain = audioCtx.createGain();
  reverbGain.gain.value = state.reverb;
  destStream = audioCtx.createMediaStreamDestination();

  masterGain.connect(compressor);
  masterGain.connect(reverbNode);
  reverbNode.connect(reverbGain);
  reverbGain.connect(compressor);
  compressor.connect(audioCtx.destination);
  compressor.connect(destStream);
}

const midiToFreq = (m) => state.tuning * Math.pow(2, (m - 69) / 12);

function triggerVoice(midi, vel = 0.65, sustain = false) {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;
  const freq = midiToFreq(midi);
  const vGain = audioCtx.createGain();
  const flt = audioCtx.createBiquadFilter();
  flt.type = 'lowpass';

  const o1 = audioCtx.createOscillator();
  const o2 = audioCtx.createOscillator();
  const o2Gain = audioCtx.createGain();
  o1.frequency.setValueAtTime(freq, now);

  if (state.instrument === 'harp') {
    o1.type = 'triangle';
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, now);
    o2Gain.gain.value = 0.22;
    flt.frequency.setValueAtTime(freq * 5, now);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.3, now + 1.8);
  } else if (state.instrument === 'bowl') {
    o1.type = 'sine';
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2.756, now);
    o2Gain.gain.value = 0.16;
    flt.frequency.value = 4000;
  } else if (state.instrument === 'pad') {
    o1.type = 'sine';
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 1.0025, now);
    o2Gain.gain.value = 0.35;
    flt.frequency.setValueAtTime(freq * 3.2, now);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 2.4);
  } else {
    o1.type = 'sine';
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, now);
    o2Gain.gain.value = 0.12;
    flt.frequency.setValueAtTime(freq * 3.8, now);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 1.6);
  }

  o1.connect(flt);
  o2.connect(o2Gain);
  o2Gain.connect(flt);

  const dur = state.instrument === 'bowl' ? 4.2 : 2.5;
  vGain.gain.setValueAtTime(0.0001, now);
  vGain.gain.linearRampToValueAtTime(vel * 0.42, now + (state.instrument === 'bowl' ? 0.15 : 0.02));
  if (!sustain) vGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  flt.connect(vGain);
  vGain.connect(masterGain);

  o1.start(now);
  o2.start(now);
  if (!sustain) {
    o1.stop(now + dur + 0.1);
    o2.stop(now + dur + 0.1);
  }
  return { oscs: [o1, o2], vGain };
}

function releaseHeld() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  state.heldVoices.forEach((vs) => vs.forEach(({ oscs, vGain }) => {
    try {
      vGain.gain.cancelScheduledValues(now);
      vGain.gain.setValueAtTime(Math.max(0.001, vGain.gain.value), now);
      vGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      oscs.forEach((o) => o.stop(now + 1.2));
    } catch (e) {}
  }));
  state.heldVoices.clear();
}

function activateNodes(nodeList, labelOverride = null, vel = 0.65, sustain = false) {
  const now = Date.now();
  const createdVoices = [];

  nodeList.forEach((n) => {
    state.activeNotes.set(n.id, now);
    state.activePcs.set(n.pc, now);
    state.ripples.push({ x: n.screenX, y: n.screenY, r: 8, a: 0.9 });
    createdVoices.push(triggerVoice(n.midi, vel, sustain));

    if (state.isRecLoop) {
      state.curEvents.push({ midi: n.midi, id: n.id, time: performance.now() - state.loopStart });
    }
  });

  if (sustain) {
    releaseHeld();
    state.heldVoices.set('current', createdVoices);
  }

  const statusEl = $('chordStatus');
  if (labelOverride) {
    statusEl.textContent = labelOverride;
  } else if (nodeList.length === 1) {
    const n = nodeList[0];
    statusEl.textContent = `${n.name} (${n.octave})`;
  } else if (nodeList.length >= 3) {
    const names = nodeList.map((x) => x.name).join('–');
    statusEl.textContent = `${nodeList[0].name} (${names})`;
  }
}

function handleNodeTrigger(node, vel = 0.65, sustain = false) {
  if (!node) return;
  if (state.playMode === 'major') {
    const tri = state.triangles.find((t) => t.type === 'major' && t.nodes[0].id === node.id)
             || state.triangles.find((t) => t.type === 'major' && t.nodes.some((x) => x.id === node.id));
    if (tri) {
      const [a, b, d] = tri.nodes;
      activateNodes(tri.nodes, `${a.name} dur (${a.name}–${b.name}–${d.name})`, vel, sustain);
      return;
    }
  } else if (state.playMode === 'minor') {
    const tri = state.triangles.find((t) => t.type === 'minor' && t.nodes[0].id === node.id)
             || state.triangles.find((t) => t.type === 'minor' && t.nodes.some((x) => x.id === node.id));
    if (tri) {
      const [b, d, e] = tri.nodes;
      activateNodes(tri.nodes, `${b.name.toLowerCase()} moll (${b.name}–${e.name}–${d.name})`, vel, sustain);
      return;
    }
  }
  activateNodes([node], null, vel, sustain);
}

if (navigator.requestMIDIAccess) {
  navigator.requestMIDIAccess().then((acc) => {
    const sync = () => {
      const ins = Array.from(acc.inputs.values());
      state.midiConnected = ins.length > 0;
      $('midiStatus').classList.toggle('connected', state.midiConnected);
      $('midiStatus').textContent = state.midiConnected ? I18N[state.lang].midiOn : I18N[state.lang].midiOff;
      ins.forEach((i) => i.onmidimessage = (m) => {
        if ((m.data[0] & 0xf0) === 0x90 && m.data[2] > 0) {
          const n = state.nodes.find((x) => x.pc === m.data[1] % 12);
          if (n) handleNodeTrigger(n, m.data[2] / 127, false);
        }
      });
    };
    sync(); acc.onstatechange = sync;
  }).catch(() => {});
}

const canvas = $('stage');
const ctx = canvas.getContext('2d');

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) {
    canvas.width = r.width;
    canvas.height = r.height;
  }
}
window.addEventListener('resize', resize);

function drawHex(x, y, rad, fill, stroke, lw = 1.2) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    i === 0 ? ctx.moveTo(x + rad * Math.cos(a), y + rad * Math.sin(a)) : ctx.lineTo(x + rad * Math.cos(a), y + rad * Math.sin(a));
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function isNodeLit(node, now) {
  return now - (state.activeNotes.get(node.id) || 0) < 650;
}

function syncPianoHighlight(now) {
  const keys = $('pianoKeyboard').querySelectorAll('.piano-key');
  keys.forEach((k) => {
    const pc = Number(k.dataset.pc);
    const lit = now - (state.activePcs.get(pc) || 0) < 650;
    k.classList.toggle('lit', lit);
  });
}

function render() {
  const w = canvas.parentElement;
  if (canvas.width !== w.clientWidth || canvas.height !== w.clientHeight) resize();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const now = Date.now();
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  syncPianoHighlight(now);

  if (state.view === '2d') {
    const hexR = Math.max(18, Math.min((canvas.width - 16) / (9.2 * Math.sqrt(3)), (canvas.height - 16) / 7.8, 44));
    const hexW = Math.sqrt(3) * hexR;
    const hexH = 1.5 * hexR;
    const startX = (canvas.width - 8 * hexW) / 2;
    const startY = (canvas.height - 4 * hexH) / 2;

    state.nodes.forEach((n) => {
      n.screenX = startX + (n.col + n.row * 0.5) * hexW;
      n.screenY = startY + n.row * hexH;
      n.z = 0;
    });

    state.nodes.forEach((n) => {
      const lit = isNodeLit(n, now);
      drawHex(
        n.screenX, n.screenY, hexR,
        lit ? 'rgba(56, 189, 248, 0.35)' : 'rgba(15, 23, 42, 0.55)',
        lit ? '#38bdf8' : 'rgba(51, 65, 85, 0.85)',
        lit ? 2.0 : 1.2
      );
    });

    state.triangles.forEach((tri) => {
      const [p0, p1, p2] = tri.nodes;
      const allLit = isNodeLit(p0, now) && isNodeLit(p1, now) && isNodeLit(p2, now);

      if (allLit) {
        ctx.beginPath();
        ctx.moveTo(p0.screenX, p0.screenY);
        ctx.lineTo(p1.screenX, p1.screenY);
        ctx.lineTo(p2.screenX, p2.screenY);
        ctx.closePath();
        ctx.fillStyle = tri.type === 'major' ? 'rgba(251, 191, 36, 0.34)' : 'rgba(167, 139, 250, 0.34)';
        ctx.strokeStyle = tri.type === 'major' ? '#fbbf24' : '#a78bfa';
        ctx.lineWidth = 2.2;
        ctx.fill();
        ctx.stroke();
      }

      const tx = (p0.screenX + p1.screenX + p2.screenX) / 3;
      const ty = (p0.screenY + p1.screenY + p2.screenY) / 3;
      ctx.beginPath();
      ctx.arc(tx, ty, hexR * 0.24, 0, Math.PI * 2);
      ctx.strokeStyle = tri.type === 'major'
        ? (allLit ? '#fbbf24' : 'rgba(217, 155, 38, 0.65)')
        : (allLit ? '#a78bfa' : 'rgba(139, 92, 246, 0.65)');
      ctx.lineWidth = allLit ? 2.0 : 1.2;
      ctx.stroke();
    });

    state.ripples = state.ripples.filter((r) => r.a > 0.02);
    state.ripples.forEach((r) => {
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56, 189, 248, ${r.a})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      r.r += 1.5;
      r.a *= 0.94;
    });

    state.nodes.forEach((n) => {
      const lit = isNodeLit(n, now);

      if (lit) {
        ctx.beginPath();
        ctx.arc(n.screenX, n.screenY, hexR * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#0284c7';
        ctx.fill();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      ctx.fillStyle = lit ? '#ffffff' : '#e2e8f0';
      ctx.font = `700 ${Math.max(11, Math.round(hexR * 0.38))}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.name, n.screenX, n.screenY - hexR * 0.14);

      ctx.fillStyle = lit ? '#bae6fd' : '#64748b';
      ctx.font = `${Math.max(8, Math.round(hexR * 0.24))}px system-ui`;
      ctx.fillText(n.key.toUpperCase(), n.screenX, n.screenY + hexR * 0.34);
    });
  } else {
    const R = Math.min(canvas.width, canvas.height) * 0.28;
    const r = R * 0.46;

    const proj = state.nodes.map((n) => {
      const u = (n.col / 7) * Math.PI * 2;
      const v = (n.row / 5) * Math.PI * 2;
      const x = (R + r * Math.cos(v)) * Math.cos(u);
      const y = (R + r * Math.cos(v)) * Math.sin(u);
      const z = r * Math.sin(v);

      const y1 = y * Math.cos(state.rotX) - z * Math.sin(state.rotX);
      const z1 = y * Math.sin(state.rotX) + z * Math.cos(state.rotX);
      const x2 = x * Math.cos(state.rotY) + z1 * Math.sin(state.rotY);
      const z2 = -x * Math.sin(state.rotY) + z1 * Math.cos(state.rotY);

      const sc = 560 / (560 + z2 + R);
      n.screenX = cx + x2 * sc;
      n.screenY = cy + y1 * sc;
      n.z = z2;
      return { n, sc };
    });

    state.triangles.forEach((tri) => {
      const [p0, p1, p2] = tri.nodes;
      const allLit = isNodeLit(p0, now) && isNodeLit(p1, now) && isNodeLit(p2, now);
      ctx.beginPath();
      ctx.moveTo(p0.screenX, p0.screenY);
      ctx.lineTo(p1.screenX, p1.screenY);
      ctx.lineTo(p2.screenX, p2.screenY);
      ctx.closePath();

      if (allLit) {
        ctx.fillStyle = tri.type === 'major' ? 'rgba(251, 191, 36, 0.38)' : 'rgba(167, 139, 250, 0.38)';
        ctx.fill();
        ctx.strokeStyle = tri.type === 'major' ? '#fbbf24' : '#a78bfa';
        ctx.lineWidth = 2;
      } else {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 0.9;
      }
      ctx.stroke();
    });

    proj.sort((a, b) => b.n.z - a.n.z).forEach(({ n, sc }) => {
      const lit = isNodeLit(n, now);
      ctx.beginPath();
      ctx.arc(n.screenX, n.screenY, 21 * sc, 0, Math.PI * 2);
      ctx.fillStyle = lit ? '#0284c7' : '#1e293b';
      ctx.fill();
      ctx.lineWidth = lit ? 2.4 : 1.3;
      ctx.strokeStyle = lit ? '#7dd3fc' : '#38bdf8';
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = `bold ${Math.max(10, Math.round(12 * sc))}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.name, n.screenX, n.screenY);
    });
  }

  requestAnimationFrame(render);
}

function closestNode(x, y) {
  const rect = canvas.getBoundingClientRect();
  let best = null;
  let minD = 36;
  state.nodes.forEach((n) => {
    const d = Math.hypot(n.screenX - (x - rect.left), n.screenY - (y - rect.top));
    if (d < minD) {
      minD = d;
      best = n;
    }
  });
  return best;
}

canvas.onpointerdown = (e) => {
  state.isDown = true;
  state.dragMoved = false;
  state.lastMouse = { x: e.clientX, y: e.clientY };
  const n = closestNode(e.clientX, e.clientY);
  if (n) handleNodeTrigger(n, 0.65, true);
};

window.onpointermove = (e) => {
  if (!state.isDown) return;
  const dx = e.clientX - state.lastMouse.x;
  const dy = e.clientY - state.lastMouse.y;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.dragMoved = true;

  if (state.view === '3d') {
    state.rotY += dx * 0.0084;
    state.rotX += dy * 0.0084;
  }
  state.lastMouse = { x: e.clientX, y: e.clientY };
};

window.onpointerup = () => {
  if (state.isDown) {
    state.isDown = false;
    releaseHeld();
  }
};

window.onkeydown = (e) => {
  if (e.repeat) return;
  const n = state.nodes.find((x) => x.key === e.key.toLowerCase());
  if (n) handleNodeTrigger(n, 0.65, false);
};

$('btnView2D').onclick = () => { state.view = '2d'; $('btnView2D').classList.add('active'); $('btnView3D').classList.remove('active'); };
$('btnView3D').onclick = () => { state.view = '3d'; $('btnView3D').classList.add('active'); $('btnView2D').classList.remove('active'); };
$('instrumentSelect').onchange = (e) => state.instrument = e.target.value;
$('playModeSelect').onchange = (e) => state.playMode = e.target.value;
$('tuningSelect').onchange = (e) => state.tuning = Number(e.target.value);

$('reverbSlider').oninput = (e) => {
  state.reverb = e.target.value / 100;
  $('reverbVal').textContent = `${e.target.value} %`;
  if (reverbGain) reverbGain.gain.value = state.reverb;
};

$('bpmSlider').oninput = (e) => {
  state.bpm = Number(e.target.value);
  $('bpmVal').textContent = `${state.bpm} BPM`;
  if (state.melodyTimer) startMel();
};

const SEQUENCES = {
  videoSeq: [
    { ids: ['2-5'], label: 'E (4)' },
    { ids: ['2-2'], label: 'G (3)' },
    { ids: ['2-3', '2-4', '3-3'], label: 'D dur (D–A–F#)' },
    { ids: ['3-3'], label: 'F# (3)' },
    { ids: ['2-2'], label: 'G (3)' },
    { ids: ['2-4', '2-5', '1-5'], label: 'a moll (A–C–E)' },
    { ids: ['2-6'], label: 'H (3)' },
    { ids: ['2-5'], label: 'E (4)' },
    { ids: ['2-3'], label: 'D (4)' },
    { ids: ['2-1'], label: 'C (4)' }
  ],
  calm: [
    { ids: ['2-1', '2-5', '2-2'], label: 'C dur (C–E–G)' },
    { ids: ['2-4', '2-5', '1-5'], label: 'a moll (A–C–E)' },
    { ids: ['2-0', '2-4', '2-1'], label: 'F dur (F–A–C)' },
    { ids: ['2-2', '2-6', '2-3'], label: 'G dur (G–H–D)' }
  ],
  meditation: [
    { ids: ['2-1'], label: 'C (4)' },
    { ids: ['2-2'], label: 'G (3)' },
    { ids: ['2-3'], label: 'D (4)' },
    { ids: ['2-4'], label: 'A (3)' },
    { ids: ['2-5'], label: 'E (4)' },
    { ids: ['2-4'], label: 'A (3)' },
    { ids: ['2-3'], label: 'D (4)' },
    { ids: ['2-2'], label: 'G (3)' }
  ]
};

let melIdx = 0;
function startMel() {
  if (state.melodyTimer) clearInterval(state.melodyTimer);
  const seq = SEQUENCES[$('melodySelect').value];
  const step = () => {
    const item = seq[melIdx % seq.length];
    const targetNodes = item.ids.map((id) => state.nodes.find((n) => n.id === id)).filter(Boolean);
    if (targetNodes.length) activateNodes(targetNodes, item.label, 0.58, false);
    melIdx++;
  };
  step();
  state.melodyTimer = setInterval(step, Math.round(60000 / state.bpm));
}

$('btnPlayMelody').onclick = () => { if (!state.melodyTimer) { melIdx = 0; startMel(); } };
$('btnStopMelody').onclick = () => { clearInterval(state.melodyTimer); state.melodyTimer = null; };

$('btnRecLoop').onclick = () => {
  initAudio();
  if (!state.isRecLoop) {
    state.isRecLoop = true;
    state.loopStart = performance.now();
    state.curEvents = [];
    $('btnRecLoop').textContent = I18N[state.lang].btnSaveLoop;
    $('btnRecLoop').classList.add('recording');
  } else {
    state.isRecLoop = false;
    $('btnRecLoop').textContent = I18N[state.lang].btnRecLoop;
    $('btnRecLoop').classList.remove('recording');
    if (state.curEvents.length) {
      state.tracks.push({
        id: state.tracks.length + 1,
        events: [...state.curEvents],
        dur: Math.max(1500, performance.now() - state.loopStart),
        muted: false
      });
      renderTracks();
      $('btnPlayLoop').disabled = false;
      $('btnClearLoops').disabled = false;
      $('btnExportMidi').disabled = false;
    }
  }
};

function renderTracks() {
  $('tracksList').innerHTML = '';
  state.tracks.forEach((tr) => {
    const d = document.createElement('div');
    d.className = 'track-item';
    d.innerHTML = `<span>#${tr.id} (${tr.events.length} notes)</span>`;
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = tr.muted ? 'Mute' : 'On';
    b.onclick = () => { tr.muted = !tr.muted; renderTracks(); };
    d.appendChild(b);
    $('tracksList').appendChild(d);
  });
}

$('btnPlayLoop').onclick = () => {
  if (state.isPlayingLoops) {
    state.loopTimers.forEach(clearInterval);
    state.loopTimers = [];
    state.isPlayingLoops = false;
    $('btnPlayLoop').textContent = I18N[state.lang].btnPlayLoop;
    return;
  }
  state.isPlayingLoops = true;
  $('btnPlayLoop').textContent = I18N[state.lang].btnStopLoop;
  state.tracks.forEach((tr) => {
    const run = () => !tr.muted && tr.events.forEach((ev) => setTimeout(() => {
      if (state.isPlayingLoops && !tr.muted) {
        const n = state.nodes.find((x) => x.id === ev.id);
        if (n) activateNodes([n], null, 0.55, false);
      }
    }, ev.time));
    run();
    state.loopTimers.push(setInterval(run, tr.dur));
  });
};

$('btnClearLoops').onclick = () => {
  state.loopTimers.forEach(clearInterval);
  state.loopTimers = [];
  state.tracks = [];
  state.isPlayingLoops = false;
  renderTracks();
  $('btnPlayLoop').disabled = true;
  $('btnClearLoops').disabled = true;
  $('btnExportMidi').disabled = true;
};

$('btnRecWav').onclick = (e) => {
  initAudio();
  if (!state.isRecWav) {
    state.wavChunks = [];
    state.recorder = new MediaRecorder(destStream.stream);
    state.recorder.ondataavailable = (ev) => state.wavChunks.push(ev.data);
    state.recorder.onstop = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(state.wavChunks, { type: 'audio/wav' }));
      a.download = 'torus-tonnetz-synth.wav';
      a.click();
    };
    state.recorder.start();
    state.isRecWav = true;
    e.target.textContent = I18N[state.lang].btnSaveWav;
    e.target.classList.add('recording');
  } else {
    state.recorder.stop();
    state.isRecWav = false;
    e.target.textContent = I18N[state.lang].btnWav;
    e.target.classList.remove('recording');
  }
};

function encodeVlq(val) {
  let buf = val & 0x7f;
  const out = [];
  while ((val >>= 7)) buf = (buf << 8) | ((val & 0x7f) | 0x80);
  while (true) {
    out.push(buf & 0xff);
    if (buf & 0x80) buf >>= 8;
    else break;
  }
  return out;
}

$('btnExportMidi').onclick = () => {
  const evs = state.tracks.flatMap((t) => t.events).sort((a, b) => a.time - b.time);
  if (!evs.length) return;
  const td = [];
  let last = 0;
  evs.forEach((ev) => {
    const t = Math.round((ev.time / 1000) * 192);
    td.push(...encodeVlq(Math.max(0, t - last)), 0x90, ev.midi, 0x50, ...encodeVlq(96), 0x80, ev.midi, 0x00);
    last = t;
  });
  td.push(0x00, 0xff, 0x2f, 0x00);
  const len = td.length;
  const bytes = [
    0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 0, 0x60,
    0x4d, 0x54, 0x72, 0x6b, (len >> 24) & 255, (len >> 16) & 255, (len >> 8) & 255, len & 255,
    ...td
  ];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'audio/midi' }));
  a.download = 'torus-tonnetz.mid';
  a.click();
};

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

buildGrid();
buildPianoKeyboard();
resize();
render();
