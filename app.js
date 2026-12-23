window.onerror = (msg) => {
  const el = document.getElementById('chordStatus');
  if (el) el.textContent = 'Chyba: ' + msg;
};

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'];
const BLACK = [1, 3, 6, 8, 10];
const ROWS = [
  { start: 57, keys: ['1', '2', '3', '4', '5', '6', '7'] },
  { start: 49, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u'] },
  { start: 53, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j'] },
  { start: 57, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'] },
  { start: 49, keys: [',', '.', '/', '8', '9', '0', '-'] }
];

const state = {
  lang: 'cs', view: '2d', inst: 'harp', mode: 'single',
  tuning: 432, bpm: 68, rev: 0.6,
  rotX: 0.55, rotY: 0.35, down: false, last: { x: 0, y: 0 },
  nodes: [], tris: [], actNodes: new Map(), actPcs: new Map(),
  held: [], ripples: [], timer: null,
  recLoop: false, loopStart: 0, curEvs: [], tracks: [], loopTimers: [], playingLoops: false,
  recWav: false, recorder: null, chunks: []
};

let ctxAudio, master, comp, revNode, revGain, streamDest;
const $ = (id) => document.getElementById(id);

function initGrid() {
  state.nodes = [];
  const g = [];
  ROWS.forEach((rd, r) => {
    const rowArr = [];
    for (let c = 0; c < 7; c++) {
      const pc = (rd.start + c * 7) % 12;
      const oct = r === 1 || r === 4 ? 3 : 4;
      const n = { id: `${r}-${c}`, r, c, pc, oct, midi: oct * 12 + pc, name: NOTES[pc], key: rd.keys[c], sx: 0, sy: 0, z: 0 };
      state.nodes.push(n);
      rowArr.push(n);
    }
    g.push(rowArr);
  });
  state.tris = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      state.tris.push({ type: 'major', n: [g[r][c], g[r][c + 1], g[r + 1][c]] });
      state.tris.push({ type: 'minor', n: [g[r][c + 1], g[r + 1][c], g[r + 1][c + 1]] });
    }
  }
}

function initPiano() {
  const kb = $('pianoKeyboard');
  if (!kb) return;
  kb.innerHTML = '';
  for (let pc = 0; pc < 12; pc++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `piano-key ${BLACK.includes(pc) ? 'black' : 'white'}`;
    b.dataset.pc = pc;
    const m = state.nodes.find((x) => x.r === 2 && x.pc === pc) || state.nodes.find((x) => x.pc === pc);
    b.innerHTML = `<span class="piano-key-name">${NOTES[pc]}</span><span class="piano-key-hint">${m ? m.key.toUpperCase() : ''}</span>`;
    b.onpointerdown = (e) => { e.preventDefault(); if (m) triggerNode(m, true); };
    b.onpointerup = () => stopHeld();
    b.onpointerleave = () => stopHeld();
    kb.appendChild(b);
  }
}

function bootAudio() {
  if (ctxAudio) return;
  ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
  comp = ctxAudio.createDynamicsCompressor();
  master = ctxAudio.createGain();
  master.gain.value = 0.8;
  const len = ctxAudio.sampleRate * 2.5;
  const imp = ctxAudio.createBuffer(2, len, ctxAudio.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = imp.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  }
  revNode = ctxAudio.createConvolver();
  revNode.buffer = imp;
  revGain = ctxAudio.createGain();
  revGain.gain.value = state.rev;
  streamDest = ctxAudio.createMediaStreamDestination();
  master.connect(comp);
  master.connect(revNode);
  revNode.connect(revGain);
  revGain.connect(comp);
  comp.connect(ctxAudio.destination);
  comp.connect(streamDest);
}

function playTone(midi, sustain = false) {
  bootAudio();
  if (ctxAudio.state === 'suspended') ctxAudio.resume();
  const now = ctxAudio.currentTime;
  const freq = state.tuning * Math.pow(2, (midi - 69) / 12);
  const g = ctxAudio.createGain();
  const f = ctxAudio.createBiquadFilter();
  f.type = 'lowpass';
  const o1 = ctxAudio.createOscillator();
  const o2 = ctxAudio.createOscillator();
  const g2 = ctxAudio.createGain();
  o1.frequency.setValueAtTime(freq, now);

  if (state.inst === 'harp') {
    o1.type = 'triangle'; o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2, now); g2.gain.value = 0.22;
    f.frequency.setValueAtTime(freq * 5, now); f.frequency.exponentialRampToValueAtTime(freq * 1.3, now + 1.8);
  } else if (state.inst === 'bowl') {
    o1.type = 'sine'; o2.type = 'sine'; o2.frequency.setValueAtTime(freq * 2.756, now); g2.gain.value = 0.16;
    f.frequency.value = 4000;
  } else {
    o1.type = 'sine'; o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 1.002, now); g2.gain.value = 0.28;
    f.frequency.setValueAtTime(freq * 3.4, now); f.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 2.2);
  }

  o1.connect(f); o2.connect(g2); g2.connect(f);
  const dur = state.inst === 'bowl' ? 4.0 : 2.4;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.32, now + 0.02);
  if (!sustain) g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  f.connect(g); g.connect(master);
  o1.start(now); o2.start(now);
  if (!sustain) { o1.stop(now + dur + 0.1); o2.stop(now + dur + 0.1); }
  return { oscs: [o1, o2], g };
}

function stopHeld() {
  if (!ctxAudio) return;
  const now = ctxAudio.currentTime;
  state.held.forEach(({ oscs, g }) => {
    try {
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(0.001, g.gain.value), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
      oscs.forEach((o) => o.stop(now + 1.1));
    } catch (e) {}
  });
  state.held = [];
}

function activate(list, label = null, sustain = false) {
  const now = Date.now();
  if (sustain) stopHeld();
  list.forEach((n) => {
    state.actNodes.set(n.id, now);
    state.actPcs.set(n.pc, now);
    state.ripples.push({ x: n.sx, y: n.sy, r: 8, a: 0.9 });
    const v = playTone(n.midi, sustain);
    if (sustain) state.held.push(v);
    if (state.recLoop) state.curEvs.push({ midi: n.midi, id: n.id, time: performance.now() - state.loopStart });
  });
  $('chordStatus').textContent = label || (list.length === 1 ? `${list[0].name} (${list[0].oct})` : list.map((x) => x.name).join('–'));
}

function triggerNode(n, sustain = false) {
  if (!n) return;
  if (state.mode === 'major') {
    const t = state.tris.find((x) => x.type === 'major' && x.n[0].id === n.id) || state.tris.find((x) => x.type === 'major' && x.n.some((y) => y.id === n.id));
    if (t) return activate(t.n, `${t.n[0].name} dur (${t.n[0].name}–${t.n[1].name}–${t.n[2].name})`, sustain);
  } else if (state.mode === 'minor') {
    const t = state.tris.find((x) => x.type === 'minor' && x.n[0].id === n.id) || state.tris.find((x) => x.type === 'minor' && x.n.some((y) => y.id === n.id));
    if (t) return activate(t.n, `${t.n[0].name.toLowerCase()} moll (${t.n[0].name}–${t.n[2].name}–${t.n[1].name})`, sustain);
  }
  activate([n], null, sustain);
}

const canvas = $('stage');
const ctx = canvas.getContext('2d');

function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) { canvas.width = r.width; canvas.height = r.height; }
}
window.addEventListener('resize', resize);

function hex(x, y, rad, fill, stroke, lw = 1.2) {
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
  const w = canvas.parentElement;
  if (canvas.width !== w.clientWidth || canvas.height !== w.clientHeight) resize();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const now = Date.now(), cx = canvas.width / 2, cy = canvas.height / 2;

  $('pianoKeyboard').querySelectorAll('.piano-key').forEach((k) => {
    k.classList.toggle('lit', now - (state.actPcs.get(Number(k.dataset.pc)) || 0) < 650);
  });

  if (state.view === '2d') {
    const hr = Math.max(18, Math.min((canvas.width - 16) / (9.2 * Math.sqrt(3)), (canvas.height - 16) / 7.8, 44));
    const hw = Math.sqrt(3) * hr, hh = 1.5 * hr;
    const sx0 = (canvas.width - 8 * hw) / 2, sy0 = (canvas.height - 4 * hh) / 2;

    state.nodes.forEach((n) => { n.sx = sx0 + (n.c + n.r * 0.5) * hw; n.sy = sy0 + n.r * hh; n.z = 0; });
    state.nodes.forEach((n) => {
      const lit = now - (state.actNodes.get(n.id) || 0) < 650;
      hex(n.sx, n.sy, hr, lit ? 'rgba(56,189,248,0.35)' : 'rgba(15,23,42,0.55)', lit ? '#38bdf8' : 'rgba(51,65,85,0.85)', lit ? 2 : 1.2);
    });

    state.tris.forEach((t) => {
      const [p0, p1, p2] = t.n;
      const all = t.n.every((x) => now - (state.actNodes.get(x.id) || 0) < 650);
      if (all) {
        ctx.beginPath(); ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.closePath();
        ctx.fillStyle = t.type === 'major' ? 'rgba(251,191,36,0.34)' : 'rgba(167,139,250,0.34)';
        ctx.strokeStyle = t.type === 'major' ? '#fbbf24' : '#a78bfa'; ctx.lineWidth = 2.2; ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc((p0.sx + p1.sx + p2.sx) / 3, (p0.sy + p1.sy + p2.sy) / 3, hr * 0.24, 0, Math.PI * 2);
      ctx.strokeStyle = t.type === 'major' ? (all ? '#fbbf24' : 'rgba(217,155,38,0.65)') : (all ? '#a78bfa' : 'rgba(139,92,246,0.65)');
      ctx.lineWidth = all ? 2 : 1.2; ctx.stroke();
    });

    state.ripples = state.ripples.filter((r) => r.a > 0.02);
    state.ripples.forEach((r) => {
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56,189,248,${r.a})`; ctx.lineWidth = 2; ctx.stroke();
      r.r += 1.5; r.a *= 0.94;
    });

    state.nodes.forEach((n) => {
      const lit = now - (state.actNodes.get(n.id) || 0) < 650;
      if (lit) {
        ctx.beginPath(); ctx.arc(n.sx, n.sy, hr * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#0284c7'; ctx.fill(); ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.fillStyle = lit ? '#ffffff' : '#e2e8f0'; ctx.font = `700 ${Math.max(11, Math.round(hr * 0.38))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n.name, n.sx, n.sy - hr * 0.14);
      ctx.fillStyle = lit ? '#bae6fd' : '#64748b'; ctx.font = `${Math.max(8, Math.round(hr * 0.24))}px system-ui`;
      ctx.fillText(n.key.toUpperCase(), n.sx, n.sy + hr * 0.34);
    });
  } else {
    const R = Math.min(canvas.width, canvas.height) * 0.28, r = R * 0.46;
    const proj = state.nodes.map((n) => {
      const u = (n.c / 7) * Math.PI * 2, v = (n.r / 5) * Math.PI * 2;
      const x = (R + r * Math.cos(v)) * Math.cos(u), y = (R + r * Math.cos(v)) * Math.sin(u), z = r * Math.sin(v);
      const y1 = y * Math.cos(state.rotX) - z * Math.sin(state.rotX), z1 = y * Math.sin(state.rotX) + z * Math.cos(state.rotX);
      const x2 = x * Math.cos(state.rotY) + z1 * Math.sin(state.rotY), z2 = -x * Math.sin(state.rotY) + z1 * Math.cos(state.rotY);
      const sc = 560 / (560 + z2 + R);
      n.sx = cx + x2 * sc; n.sy = cy + y1 * sc; n.z = z2;
      return { n, sc };
    });
    proj.sort((a, b) => b.n.z - a.n.z).forEach(({ n, sc }) => {
      const lit = now - (state.actNodes.get(n.id) || 0) < 650;
      ctx.beginPath(); ctx.arc(n.sx, n.sy, 21 * sc, 0, Math.PI * 2);
      ctx.fillStyle = lit ? '#0284c7' : '#1e293b'; ctx.fill();
      ctx.lineWidth = lit ? 2.4 : 1.3; ctx.strokeStyle = lit ? '#7dd3fc' : '#38bdf8'; ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = `bold ${Math.max(10, Math.round(12 * sc))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n.name, n.sx, n.sy);
    });
  }
  requestAnimationFrame(render);
}

canvas.onpointerdown = (e) => {
  state.down = true; state.last = { x: e.clientX, y: e.clientY };
  const rect = canvas.getBoundingClientRect();
  let best = null, minD = 36;
  state.nodes.forEach((n) => {
    const d = Math.hypot(n.sx - (e.clientX - rect.left), n.sy - (e.clientY - rect.top));
    if (d < minD) { minD = d; best = n; }
  });
  if (best) triggerNode(best, true);
};

window.onpointermove = (e) => {
  if (!state.down || state.view !== '3d') return;
  state.rotY += (e.clientX - state.last.x) * 0.0084;
  state.rotX += (e.clientY - state.last.y) * 0.0084;
  state.last = { x: e.clientX, y: e.clientY };
};

window.onpointerup = () => { if (state.down) { state.down = false; stopHeld(); } };
window.onkeydown = (e) => { if (!e.repeat) { const n = state.nodes.find((x) => x.key === e.key.toLowerCase()); if (n) triggerNode(n, false); } };

$('btnView2D').onclick = () => { state.view = '2d'; $('btnView2D').classList.add('active'); $('btnView3D').classList.remove('active'); };
$('btnView3D').onclick = () => { state.view = '3d'; $('btnView3D').classList.add('active'); $('btnView2D').classList.remove('active'); };
$('instrumentSelect').onchange = (e) => state.inst = e.target.value;
$('playModeSelect').onchange = (e) => state.mode = e.target.value;
$('tuningSelect').onchange = (e) => state.tuning = Number(e.target.value);
$('reverbSlider').oninput = (e) => { state.rev = e.target.value / 100; $('reverbVal').textContent = `${e.target.value} %`; if (revGain) revGain.gain.value = state.rev; };
$('bpmSlider').oninput = (e) => { state.bpm = Number(e.target.value); $('bpmVal').textContent = `${state.bpm} BPM`; if (state.timer) startMel(); };

const SEQS = {
  videoSeq: [
    { ids: ['2-5'], l: 'E (4)' }, { ids: ['2-2'], l: 'G (3)' }, { ids: ['2-3', '2-4', '3-3'], l: 'D dur (D–A–F#)' },
    { ids: ['3-3'], l: 'F# (3)' }, { ids: ['2-2'], l: 'G (3)' }, { ids: ['2-4', '2-5', '1-5'], l: 'a moll (A–C–E)' },
    { ids: ['2-6'], l: 'H (3)' }, { ids: ['2-5'], l: 'E (4)' }, { ids: ['2-3'], l: 'D (4)' }, { ids: ['2-1'], l: 'C (4)' }
  ],
  calm: [
    { ids: ['2-1', '2-5', '2-2'], l: 'C dur (C–E–G)' }, { ids: ['2-4', '2-5', '1-5'], l: 'a moll (A–C–E)' },
    { ids: ['2-0', '2-4', '2-1'], l: 'F dur (F–A–C)' }, { ids: ['2-2', '2-6', '2-3'], l: 'G dur (G–H–D)' }
  ],
  meditation: [
    { ids: ['2-1'], l: 'C (4)' }, { ids: ['2-2'], l: 'G (3)' }, { ids: ['2-3'], l: 'D (4)' }, { ids: ['2-4'], l: 'A (3)' },
    { ids: ['2-5'], l: 'E (4)' }, { ids: ['2-4'], l: 'A (3)' }, { ids: ['2-3'], l: 'D (4)' }, { ids: ['2-2'], l: 'G (3)' }
  ]
};

let mIdx = 0;
function startMel() {
  if (state.timer) clearInterval(state.timer);
  const s = SEQS[$('melodySelect').value];
  const step = () => {
    const it = s[mIdx % s.length];
    const ns = it.ids.map((id) => state.nodes.find((x) => x.id === id)).filter(Boolean);
    if (ns.length) activate(ns, it.l, false);
    mIdx++;
  };
  step();
  state.timer = setInterval(step, Math.round(60000 / state.bpm));
}
$('btnPlayMelody').onclick = () => { if (!state.timer) { mIdx = 0; startMel(); } };
$('btnStopMelody').onclick = () => { clearInterval(state.timer); state.timer = null; };

initGrid();
initPiano();
resize();
render();
