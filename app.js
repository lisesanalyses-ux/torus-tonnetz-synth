const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'As', 'A', 'B', 'H'];

const ROWS = [
  { start: 57, keys: ['1', '2', '3', '4', '5', '6', '7'] },
  { start: 49, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u'] },
  { start: 53, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j'] },
  { start: 57, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'] },
  { start: 49, keys: [',', '.', '/', '8', '9', '0', '-'] }
];

// Kompletni sestiuhlenikova mozaika "La Estrella de Aureo" kolem prazdneho stredu (q=0, r=0)
// Axiální souřadnice (q, r) v šestiúhelníkové síti:
const PATTERN_HEXES = [
  // Vnitřní prstenec 6 šestiúhelníků (vzdálenost 1 od středu)
  { q: 0,  r: -1, pc: 2,  name: 'D',  midi: 62, side: 'axis' },
  { q: 1,  r: -1, pc: 4,  name: 'E',  midi: 64, side: 'sharp' },
  { q: 1,  r: 0,  pc: 6,  name: 'F#', midi: 66, side: 'sharp' },
  { q: 0,  r: 1,  pc: 8,  name: 'As', midi: 56, side: 'axis' },
  { q: -1, r: 1,  pc: 10, name: 'B',  midi: 58, side: 'flat' },
  { q: -1, r: 0,  pc: 0,  name: 'C',  midi: 60, side: 'flat' },

  // Vnějších 6 cípů šesticípé hvězdy (vzdálenost 2 od středu)
  { q: 1,  r: -2, pc: 9,  name: 'A',  midi: 57, side: 'sharp' },
  { q: 2,  r: -1, pc: 11, name: 'H',  midi: 59, side: 'sharp' },
  { q: 1,  r: 1,  pc: 1,  name: 'C#', midi: 61, side: 'sharp' },
  { q: -1, r: 2,  pc: 3,  name: 'D#', midi: 63, side: 'flat' },
  { q: -2, r: 1,  pc: 5,  name: 'F',  midi: 65, side: 'flat' },
  { q: -1, r: -1, pc: 7,  name: 'G',  midi: 67, side: 'flat' }
];

const state = {
  view: 'star',
  instrument: 'harp',
  playMode: 'single',
  tuning: 432,
  bpm: 64,
  reverb: 0.6,
  rotX: 0.55,
  rotY: 0.35,
  isDragging: false,
  dragMoved: false,
  lastMouse: { x: 0, y: 0 },
  nodes: [],
  triangles: [],
  starCoords: [],
  litUntil: new Map(),
  pcLitUntil: new Map(),
  melodyTimer: null
};

let audioCtx, masterGain, reverbNode, reverbGain, aumNodes = null;
const $ = (id) => document.getElementById(id);
const midiToFreq = (m) => state.tuning * Math.pow(2, (m - 69) / 12);
const getMirrorPc = (pc) => (4 - pc + 12) % 12;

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

  masterGain.connect(audioCtx.destination);
  masterGain.connect(reverbNode);
  reverbNode.connect(reverbGain);
  reverbGain.connect(audioCtx.destination);
}

function startAumDrone() {
  initAudio();
  if (aumNodes) return;
  const now = audioCtx.currentTime;
  const baseFreq = 136.1 * (state.tuning / 432);
  const o1 = audioCtx.createOscillator(), o2 = audioCtx.createOscillator(), lfo = audioCtx.createOscillator();
  const lfoG = audioCtx.createGain(), flt = audioCtx.createBiquadFilter(), g = audioCtx.createGain();

  o1.type = 'sine'; o1.frequency.setValueAtTime(baseFreq, now);
  o2.type = 'triangle'; o2.frequency.setValueAtTime(baseFreq * 1.498, now);
  flt.type = 'bandpass'; flt.frequency.setValueAtTime(420, now); flt.Q.value = 2.4;
  lfo.type = 'sine'; lfo.frequency.setValueAtTime(0.11, now); lfoG.gain.setValueAtTime(240, now);
  lfo.connect(lfoG); lfoG.connect(flt.frequency);

  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(0.16, now + 1.5);
  o1.connect(g); o2.connect(flt); flt.connect(g); g.connect(masterGain);
  [o1, o2, lfo].forEach((o) => o.start(now));
  aumNodes = { oscs: [o1, o2, lfo], gain: g };
}

function stopAumDrone() {
  if (!aumNodes || !audioCtx) return;
  const now = audioCtx.currentTime;
  aumNodes.gain.gain.setValueAtTime(Math.max(0.001, aumNodes.gain.gain.value), now);
  aumNodes.gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
  aumNodes.oscs.forEach((o) => { try { o.stop(now + 1.3); } catch (e) {} });
  aumNodes = null;
}

function playTone(midi, vel = 0.65) {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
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
  } else if (state.instrument === 'harmonic') {
    osc.type = 'sine';
    const o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
    o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(vel * 0.15, now); g2.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    gain.gain.setValueAtTime(0.001, now); gain.gain.linearRampToValueAtTime(vel * 0.44, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    osc.connect(gain); o2.connect(g2); g2.connect(gain); gain.connect(masterGain);
    osc.start(now); o2.start(now); osc.stop(now + 2.9); o2.stop(now + 2.9);
  } else if (state.instrument === 'bowl') {
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vel * 0.45, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
    osc.connect(gain); gain.connect(masterGain);
    osc.start(now); osc.stop(now + 4.3);
  } else {
    osc.type = 'sine';
    const flt = audioCtx.createBiquadFilter(); flt.type = 'lowpass';
    flt.frequency.setValueAtTime(freq * 4, now); flt.frequency.exponentialRampToValueAtTime(freq * 1.2, now + 1.5);
    gain.gain.setValueAtTime(0.001, now); gain.gain.exponentialRampToValueAtTime(vel * 0.48, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
    osc.connect(flt); flt.connect(gain); gain.connect(masterGain);
    osc.start(now); osc.stop(now + 2.0);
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

function bindPianoKeys() {
  document.querySelectorAll('.piano-key').forEach((btn) => {
    const pc = Number(btn.dataset.pc);
    const match = state.nodes.find((x) => x.row === 2 && x.pc === pc) || state.nodes.find((x) => x.pc === pc);
    btn.onpointerdown = (e) => { e.preventDefault(); if (match) playNode(match); };
  });
}

function getLitAlpha(nodeId, now) {
  const until = state.litUntil.get(nodeId) || 0;
  return until <= now ? 0 : Math.min(1, (until - now) / 1400);
}

function getPcAlpha(pc, now) {
  const until = state.pcLitUntil.get(pc) || 0;
  return until <= now ? 0 : Math.min(1, (until - now) / 1400);
}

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
    state.pcLitUntil.set(n.pc, now + holdMs);
    playTone(n.midi, 0.62);
  });

  if (customLabel) {
    $('chordStatus').textContent = customLabel;
  } else {
    const chord = detectChord(now);
    const mirName = NOTES[getMirrorPc(nodeList[0].pc)];
    $('chordStatus').textContent = chord || (nodeList.length === 1 ? `${nodeList[0].name} (${nodeList[0].octave}) ↔ Zrcadlo D–As: ${mirName}` : nodeList.map((x) => x.name).join('–'));
  }
}

function playNode(node) {
  if (!node) return;
  if (state.playMode === 'mirror') {
    const mirPc = getMirrorPc(node.pc);
    const mir = state.nodes.find((x) => x.row === node.row && x.pc === mirPc) || state.nodes.find((x) => x.pc === mirPc);
    if (mir && mir.id !== node.id) return activateNodes([node, mir], null, 1800);
  } else if (state.playMode === 'major' || state.playMode === 'minor') {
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

// Sestiuhlenik se spickou nahoru (pointy-top), aby do sebe bunky presne zapadaly jako v Patternu
function drawPointyHex(x, y, rad, fill, stroke, lw = 1.4) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    i === 0 ? ctx.moveTo(x + rad * Math.cos(a), y + rad * Math.sin(a)) : ctx.lineTo(x + rad * Math.cos(a), y + rad * Math.sin(a));
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
}

function drawFlatHex(x, y, rad, fill, stroke, lw = 1.2) {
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
  const now = Date.now(), cx = canvas.width / 2, cy = canvas.height / 2;

  document.querySelectorAll('.piano-key').forEach((k) => {
    k.classList.toggle('lit', (state.pcLitUntil.get(Number(k.dataset.pc)) || 0) > now);
  });

  if (state.view === 'star') {
    // KOMPLETNI SESTIUHELNIKOVY PATTERN (La Estrella de Aureo)
    const hexR = Math.max(20, Math.min(canvas.width, canvas.height) * 0.088);
    const axialToPixel = (q, r) => ({
      x: cx + hexR * Math.sqrt(3) * (q + r / 2),
      y: cy + hexR * 1.5 * r
    });

    // 1. Prazdny stredovy sestiuhlenik (q=0, r=0)
    drawPointyHex(cx, cy, hexR, 'rgba(15, 23, 42, 0.85)', 'rgba(148, 163, 184, 0.55)', 1.8);

    // 2. Vsech 12 propojenych sestiuhleniku tvoricich sesticípou hvezdu
    state.starCoords = PATTERN_HEXES.map((item) => {
      const pt = axialToPixel(item.q, item.r);
      return { ...item, x: pt.x, y: pt.y };
    });

    state.starCoords.forEach((pt) => {
      const alpha = getPcAlpha(pt.pc, now);
      const baseFill = pt.side === 'axis'
        ? 'rgba(244, 63, 94, 0.14)'
        : pt.side === 'sharp'
        ? 'rgba(251, 191, 36, 0.10)'
        : 'rgba(56, 189, 248, 0.10)';
      const baseStroke = pt.side === 'axis' ? '#f43f5e' : pt.side === 'sharp' ? '#fbbf24' : '#38bdf8';
      const fill = alpha > 0 ? `rgba(56, 189, 248, ${(0.55 * alpha).toFixed(2)})` : baseFill;
      drawPointyHex(pt.x, pt.y, hexR, fill, alpha > 0.2 ? '#ffffff' : baseStroke, alpha > 0.2 ? 2.4 : 1.6);
    });

    // 3. Dva velke protínající se trojúhelníky hexagramu (zlatý kvintový a modrý kvartový)
    const getTip = (pc) => state.starCoords.find((p) => p.pc === pc);
    const drawBigTriangle = (pcs, strokeColor, fillColor) => {
      const pts = pcs.map(getTip).filter(Boolean);
      if (pts.length !== 3) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };

    // Trojuhelnik 1: A - C# - F (zlata harmonie)
    drawBigTriangle([9, 1, 5], 'rgba(251, 191, 36, 0.85)', 'rgba(251, 191, 36, 0.08)');
    // Trojuhelnik 2: H - D# - G (modra/fialova harmonie)
    drawBigTriangle([11, 3, 7], 'rgba(167, 139, 250, 0.85)', 'rgba(167, 139, 250, 0.08)');

    // 4. Svisla zrcadlova osa D – As
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(cx, cy - hexR * 3.2);
    ctx.lineTo(cx, cy + hexR * 3.2);
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // 5. Nazvy vsech 12 tonu uprostred sestiuhleniku
    state.starCoords.forEach((pt) => {
      const alpha = getPcAlpha(pt.pc, now);
      ctx.fillStyle = alpha > 0.2 ? '#ffffff' : '#f8fafc';
      ctx.font = `700 ${Math.max(12, Math.round(hexR * 0.44))}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.name, pt.x, pt.y);
    });
  } else if (state.view === '2d') {
    const hexR = Math.max(18, Math.min((canvas.width - 16) / (9.2 * Math.sqrt(3)), (canvas.height - 16) / 7.8, 44));
    const hexW = Math.sqrt(3) * hexR, hexH = 1.5 * hexR;
    const startX = (canvas.width - 8 * hexW) / 2, startY = (canvas.height - 4 * hexH) / 2;

    state.nodes.forEach((n) => {
      n.screenX = startX + (n.col + n.row * 0.5) * hexW;
      n.screenY = startY + n.row * hexH;
      n.z = 0;
    });

    state.nodes.forEach((n) => {
      const alpha = getLitAlpha(n.id, now);
      const fill = alpha > 0 ? `rgba(56, 189, 248, ${(0.42 * alpha).toFixed(2)})` : 'rgba(15, 23, 42, 0.55)';
      const stroke = alpha > 0 ? `rgba(125, 211, 252, ${(0.35 + 0.65 * alpha).toFixed(2)})` : 'rgba(51, 65, 85, 0.85)';
      drawFlatHex(n.screenX, n.screenY, hexR, fill, stroke, alpha > 0 ? 1.8 : 1.15);
    });

    state.triangles.forEach((tri) => {
      const [p0, p1, p2] = tri.nodes;
      const minAlpha = Math.min(getLitAlpha(p0.id, now), getLitAlpha(p1.id, now), getLitAlpha(p2.id, now));
      if (minAlpha > 0.25) {
        ctx.beginPath(); ctx.moveTo(p0.screenX, p0.screenY); ctx.lineTo(p1.screenX, p1.screenY); ctx.lineTo(p2.screenX, p2.screenY); ctx.closePath();
        ctx.fillStyle = tri.type === 'major' ? `rgba(251, 191, 36, ${(0.42 * minAlpha).toFixed(2)})` : `rgba(167, 139, 250, ${(0.42 * minAlpha).toFixed(2)})`;
        ctx.strokeStyle = tri.type === 'major' ? '#fbbf24' : '#a78bfa'; ctx.lineWidth = 2.2; ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc((p0.screenX + p1.screenX + p2.screenX) / 3, (p0.screenY + p1.screenY + p2.screenY) / 3, hexR * 0.24, 0, Math.PI * 2);
      ctx.strokeStyle = tri.type === 'major' ? (minAlpha > 0.25 ? '#fbbf24' : 'rgba(217, 155, 38, 0.65)') : (minAlpha > 0.25 ? '#a78bfa' : 'rgba(139, 92, 246, 0.65)');
      ctx.lineWidth = minAlpha > 0.25 ? 2.0 : 1.2; ctx.stroke();
    });

    state.nodes.forEach((n) => {
      const alpha = getLitAlpha(n.id, now);
      ctx.fillStyle = alpha > 0.2 ? '#ffffff' : '#cbd5e1';
      ctx.font = `700 ${Math.max(11, Math.round(hexR * 0.4))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n.name, n.screenX, n.screenY - hexR * 0.14);
      ctx.fillStyle = alpha > 0.2 ? '#e0f2fe' : '#64748b'; ctx.font = `${Math.max(8, Math.round(hexR * 0.24))}px system-ui`;
      ctx.fillText(n.keyLabel, n.screenX, n.screenY + hexR * 0.34);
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
      const alpha = getLitAlpha(node.id, now);
      drawFlatHex(node.screenX, node.screenY, 22 * scale, alpha > 0 ? '#0284c7' : '#0f172a', alpha > 0 ? '#7dd3fc' : '#38bdf8', alpha > 0 ? 2.2 : 1.2);
      ctx.fillStyle = '#f8fafc'; ctx.font = `bold ${Math.max(10, Math.round(12 * scale))}px system-ui`;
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
  if (state.view === '3d') { state.rotY += dx * 0.0084; state.rotX += dy * 0.0084; }
  state.lastMouse = { x: e.clientX, y: e.clientY };
});
window.addEventListener('pointerup', (e) => {
  if (state.isDragging && !state.dragMoved) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    if (state.view === 'star') {
      let bestStar = null, bestD = 38;
      state.starCoords.forEach((pt) => {
        const d = Math.hypot(pt.x - mx, pt.y - my);
        if (d < bestD) { bestD = d; bestStar = pt; }
      });
      if (bestStar) {
        const match = state.nodes.find((x) => x.row === 2 && x.pc === bestStar.pc) || state.nodes.find((x) => x.pc === bestStar.pc);
        if (match) playNode(match);
      }
    } else {
      let best = null, bestD = 42;
      state.nodes.forEach((n) => {
        const d = Math.hypot(n.screenX - mx, n.screenY - my);
        if (d < bestD) { bestD = d; best = n; }
      });
      if (best) playNode(best);
    }
  }
  state.isDragging = false;
});
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const n = state.nodes.find((x) => x.keyLabel.toLowerCase() === e.key.toLowerCase());
  if (n) playNode(n);
});

function setView(v) {
  state.view = v;
  $('btnViewStar').classList.toggle('active', v === 'star');
  $('btnView2D').classList.toggle('active', v === '2d');
  $('btnView3D').classList.toggle('active', v === '3d');
}
$('btnViewStar').onclick = () => setView('star');
$('btnView2D').onclick = () => setView('2d');
$('btnView3D').onclick = () => setView('3d');

$('instrumentSelect').onchange = (e) => state.instrument = e.target.value;
$('playModeSelect').onchange = (e) => state.playMode = e.target.value;
$('tuningSelect').onchange = (e) => state.tuning = Number(e.target.value);
$('reverbSlider').oninput = (e) => { state.reverb = e.target.value / 100; $('reverbVal').textContent = `${e.target.value} %`; if (reverbGain) reverbGain.gain.value = state.reverb; };
$('aumToggle').onchange = (e) => e.target.checked ? startAumDrone() : stopAumDrone();

const MELODIES = {
  starCircle: [
    { ids: ['2-3'], label: 'D (Osa)' }, { ids: ['2-4'], label: 'A (Kvinta ♯)' }, { ids: ['2-5'], label: 'E (Kvinta ♯)' },
    { ids: ['2-6'], label: 'H (Kvinta ♯)' }, { ids: ['3-3'], label: 'F# (Kvinta ♯)' }, { ids: ['1-0'], label: 'C# (Kvinta ♯)' },
    { ids: ['1-1'], label: 'As (Osa)' }, { ids: ['1-2'], label: 'D# (Kvarta ♭)' }, { ids: ['1-3'], label: 'B (Kvarta ♭)' },
    { ids: ['2-0'], label: 'F (Kvarta ♭)' }, { ids: ['2-1'], label: 'C (Kvarta ♭)' }, { ids: ['2-2'], label: 'G (Kvarta ♭)' }
  ],
  videoExact: [
    { ids: ['2-5'], label: 'E (4)' }, { ids: ['2-2'], label: 'G (3)' }, { ids: ['2-3', '2-4', '3-3'], label: 'D dur (D–A–F#)' },
    { ids: ['3-3'], label: 'F# (3)' }, { ids: ['2-2'], label: 'G (3)' }, { ids: ['2-4', '2-5', '1-5'], label: 'a moll (A–C–E)' },
    { ids: ['2-6'], label: 'H (3)' }, { ids: ['0-5'], label: 'G# (4)' }, { ids: ['2-5'], label: 'E (5)' },
    { ids: ['2-5'], label: 'E (4)' }, { ids: ['1-2'], label: 'D# (4)' }, { ids: ['2-3'], label: 'D (4)' }, { ids: ['2-1'], label: 'C (4)' }
  ],
  calm: [
    { ids: ['2-1', '2-5', '2-2'], label: 'C dur (C–E–G)' }, { ids: ['2-4', '2-5', '1-5'], label: 'a moll (A–C–E)' },
    { ids: ['2-0', '2-4', '2-1'], label: 'F dur (F–A–C)' }, { ids: ['2-2', '2-6', '2-3'], label: 'G dur (G–H–D)' }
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

buildGrid();
bindPianoKeys();
resizeCanvas();
render();
