const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'];

const GRID_ROWS = [
  { startMidi: 57, keys: ['1', '2', '3', '4', '5', '6', '7'] }, // A, E, H, F#, C#, G#, D#
  { startMidi: 49, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u'] }, // C#, G#, D#, B, F, C, G
  { startMidi: 53, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j'] }, // F, C, G, D, A, E, H
  { startMidi: 57, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'] }, // A, E, H, F#, C#, G#, D#
  { startMidi: 49, keys: [',', '.', '/', '8', '9', '0', '-'] }  // C#, G#, D#, B, F, C, G
];

const I18N = {
  cs: {
    subtitle: 'Postupné vrstvení harmonických tónů · Tonnetz · 3D Toroid',
    midiOff: 'MIDI: Nepřipojeno', midiOn: 'MIDI: Připojeno',
    viewGrid: '🎹 Tonnetz Síť', view3d: '◎ 3D Toroid',
    legendActive: 'Poslední přidaný tón', legendGold: 'Kvintová vazba', legendBlue: 'Terciová vazba',
    hint: 'Každým kliknutím nebo krokem patternu přidáte další harmonický tón a propojíte jej do vznikajícího obrazce.',
    secPatterns: 'Postupná harmonizace', lblMelody: 'Automatické přidávání tónů (pattern)',
    patStar: 'Skládání šesticípého vzoru (po 1 tónu)',
    patMirror: 'Zrcadlové přidávání (Osa D–As)',
    patEvening: 'Večerní klid (Postupný rozklad)',
    lblBpm: 'Rychlost přidávání', btnPlay: '▶ Přidávat tóny', btnStop: '■ Zastavit',
    lblStack: 'Nechat přidané tóny jemně doznívat',
    btnUndo: '↩ Odebrat poslední', btnClearStar: '✕ Vymazat vše',
    secInstrument: 'Zvuk, Ladění 432 Hz & Kulisy', lblInstrument: 'Zvukový rejstřík',
    instPad: 'Jemný relaxační syntezátor', instHarp: 'Harfa',
    instBowl: 'Tibetská mísa', instPiano: 'Elektrické piano',
    lblReverb: 'Dozvuk (Ozvěna)', lblTuning: 'Ladění komorního A',
    tun432: '432 Hz (Relaxační)', tun440: '440 Hz (Standardní)',
    lblDrone: 'Podkladový meditační dron (D2)',
    lblRain: 'Déšť', lblSea: 'Šumění moře',
    secLooper: 'Export záznamu', btnWav: '● Záznam WAV', btnSaveWav: '■ Uložit WAV', btnMidi: 'Stáhnout MIDI',
    ready: 'Klikněte na tón pro jeho přidání do harmonie'
  },
  en: {
    subtitle: 'Progressive Harmonic Note Layering · Tonnetz · 3D Toroid',
    midiOff: 'MIDI: Disconnected', midiOn: 'MIDI: Connected',
    viewGrid: '🎹 Tonnetz Grid', view3d: '◎ 3D Toroid',
    legendActive: 'Last Added Note', legendGold: 'Fifth Connection', legendBlue: 'Third Connection',
    hint: 'Each click or pattern step adds one harmonic note and connects it into the emerging pattern.',
    secPatterns: 'Progressive Harmonization', lblMelody: 'Auto-Add Pattern',
    patStar: 'Weave Six-Pointed Pattern (1 note at a time)',
    patMirror: 'Mirror Addition (D–Ab Axis)',
    patEvening: 'Evening Calm (Gradual Arpeggio)',
    lblBpm: 'Addition Speed', btnPlay: '▶ Add Notes', btnStop: '■ Stop',
    lblStack: 'Let added notes softly sustain',
    btnUndo: '↩ Undo Last', btnClearStar: '✕ Clear All',
    secInstrument: 'Sound, 432 Hz Tuning & Ambience', lblInstrument: 'Sound Preset',
    instPad: 'Soft Ambient Pad Synth', instHarp: 'Harp',
    instBowl: 'Tibetan Singing Bowl', instPiano: 'Electric Piano',
    lblReverb: 'Reverb (Echo)', lblTuning: 'Concert A Tuning',
    tun432: '432 Hz (Relaxing)', tun440: '440 Hz (Standard)',
    lblDrone: 'Background Meditation Drone (D2)',
    lblRain: 'Rain', lblSea: 'Ocean Waves',
    secLooper: 'Export Recording', btnWav: '● Record WAV', btnSaveWav: '■ Save WAV', btnMidi: 'Download MIDI',
    ready: 'Click any note to add it to the harmony'
  }
};

const state = {
  lang: 'cs', midiConnected: false, view: 'grid', instrument: 'pad',
  sustainStack: true, tuning: 432, bpm: 60, reverb: 0.65,
  rotX: 0.55, rotY: 0.35, rotSens: 0.0084, isDown: false, dragMoved: false,
  lastMouse: { x: 0, y: 0 },
  addedSequence: [], // Postupne pridavane harmonicke uzly
  active: new Map(), ripples: [], nodes: [], triangles: [],
  melodyTimer: null, isRecWav: false, recorder: null, wavChunks: []
};

let audioCtx, masterGain, compressor, reverbNode, reverbGain, destStream, droneOsc;
const ambient = {};
const $ = (id) => document.getElementById(id);

function buildGrid() {
  state.nodes = [];
  const map = [];
  GRID_ROWS.forEach((rowDef, r) => {
    const rowArr = [];
    for (let c = 0; c < 7; c++) {
      const pc = (rowDef.startMidi + c * 7) % 12;
      const n = {
        id: `${r}-${c}`, row: r, col: c, pc,
        midi: 48 + pc + (r < 2 ? 12 : 0),
        name: NOTE_NAMES[pc], key: rowDef.keys[c],
        screenX: 0, screenY: 0, z: 0
      };
      state.nodes.push(n);
      rowArr.push(n);
    }
    map.push(rowArr);
  });

  state.triangles = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      state.triangles.push({ type: 'major', nodes: [map[r][c], map[r][c + 1], map[r + 1][c]] });
      state.triangles.push({ type: 'minor', nodes: [map[r][c + 1], map[r + 1][c], map[r + 1][c + 1]] });
    }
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
  updateStatus();
}

$('btnLang').onclick = () => applyLang(state.lang === 'cs' ? 'en' : 'cs');

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  compressor = audioCtx.createDynamicsCompressor();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.8;

  const len = audioCtx.sampleRate * 3;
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

  const nBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const nData = nBuf.getChannelData(0);
  for (let i = 0; i < len; i++) nData[i] = Math.random() * 2 - 1;

  ['rain', 'sea'].forEach((t) => {
    const src = audioCtx.createBufferSource();
    src.buffer = nBuf; src.loop = true;
    const flt = audioCtx.createBiquadFilter();
    flt.type = t === 'rain' ? 'bandpass' : 'lowpass';
    flt.frequency.value = t === 'rain' ? 1100 : 340;
    const g = audioCtx.createGain();
    g.gain.value = 0;
    src.connect(flt); flt.connect(g); g.connect(masterGain);
    src.start();
    ambient[t] = g;
  });
}

const midiToFreq = (m) => state.tuning * Math.pow(2, (m - 69) / 12);

function updateStatus() {
  const el = $('chordStatus');
  if (!state.addedSequence.length) {
    el.textContent = I18N[state.lang].ready;
    return;
  }
  const names = state.addedSequence.map((item) => item.node.name);
  const uniqueNames = [...new Set(names)];
  if (state.lang === 'cs') {
    el.textContent = `Vrstva (${state.addedSequence.length}): ${uniqueNames.join(' – ')}`;
  } else {
    el.textContent = `Layer (${state.addedSequence.length}): ${uniqueNames.join(' – ')}`;
  }
}

function triggerSingleNote(midi, vel = 0.65) {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime, freq = midiToFreq(midi);
  const vGain = audioCtx.createGain(), flt = audioCtx.createBiquadFilter();
  flt.type = 'lowpass';
  const oscs = [];

  const o1 = audioCtx.createOscillator(), o2 = audioCtx.createOscillator();
  o1.frequency.setValueAtTime(freq, now);
  if (state.instrument === 'pad') {
    o1.type = 'sine'; o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 1.0025, now);
    flt.frequency.setValueAtTime(freq * 3.0, now);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.05, now + 3.2);
    o1.connect(flt); o2.connect(flt); oscs.push(o1, o2);
  } else if (state.instrument === 'bowl') {
    o1.type = 'sine'; o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2.756, now);
    const og = audioCtx.createGain(); og.gain.value = 0.16;
    flt.frequency.value = 4000;
    o1.connect(flt); o2.connect(og); og.connect(flt); oscs.push(o1, o2);
  } else {
    o1.type = state.instrument === 'harp' ? 'triangle' : 'sine';
    flt.frequency.setValueAtTime(freq * 4, now);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.2, now + 1.8);
    o1.connect(flt); oscs.push(o1);
  }

  const dur = state.sustainStack ? 5.2 : 2.6;
  vGain.gain.setValueAtTime(0.0001, now);
  vGain.gain.linearRampToValueAtTime(vel * 0.34, now + (state.instrument === 'bowl' ? 0.18 : 0.05));
  vGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  flt.connect(vGain); vGain.connect(masterGain);
  oscs.forEach((o) => { o.start(now); o.stop(now + dur + 0.1); });
}

function addHarmonicNode(node, vel = 0.65) {
  if (!node) return;
  // Pridame jeden harmonicky ton do vrstvy
  triggerSingleNote(node.midi, vel);

  // Pokud uz uzel ve vrstve je, posuneme ho na konec jako nejnovejsi, jinak ho pridame
  const existingIdx = state.addedSequence.findIndex((x) => x.node.id === node.id);
  if (existingIdx !== -1) {
    state.addedSequence.splice(existingIdx, 1);
  }
  state.addedSequence.push({ node, time: performance.now() });

  // Jemne rozezneni i predchozich pridaných tonu pro souzvuk
  if (state.sustainStack && state.addedSequence.length > 1) {
    const prev = state.addedSequence.slice(-4, -1);
    prev.forEach((item, i) => {
      setTimeout(() => triggerSingleNote(item.node.midi, vel * 0.25), (i + 1) * 60);
    });
  }

  state.active.set(node.id, Date.now());
  state.ripples.push({ x: node.screenX, y: node.screenY, r: 8, a: 0.9 });
  updateStatus();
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
          if (n) addHarmonicNode(n, m.data[2] / 127);
        }
      });
    };
    sync(); acc.onstatechange = sync;
  }).catch(() => {});
}

const canvas = $('stage'), ctx = canvas.getContext('2d');
function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) { canvas.width = r.width; canvas.height = r.height; }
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
  ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
}

function areNeighbors(a, b) {
  const dr = b.row - a.row;
  const dc = b.col - a.col;
  return (dr === 0 && Math.abs(dc) === 1) ||
         (dr === -1 && (dc === 0 || dc === 1)) ||
         (dr === 1 && (dc === 0 || dc === -1));
}

function drawHarmonicConnections() {
  const added = state.addedSequence.map((x) => x.node);
  // Propojime kazde dva pridane harmonicke tony, ktere spolu sousedi (kvinty a tercie)
  for (let i = 0; i < added.length; i++) {
    for (let j = i + 1; j < added.length; j++) {
      const a = added[i];
      const b = added[j];
      if (areNeighbors(a, b)) {
        const isFifth = a.row === b.row;
        ctx.beginPath();
        ctx.moveTo(a.screenX, a.screenY);
        ctx.lineTo(b.screenX, b.screenY);
        ctx.strokeStyle = isFifth ? 'rgba(251, 191, 36, 0.85)' : 'rgba(167, 139, 250, 0.85)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    }
  }
}

function render() {
  const w = canvas.parentElement;
  if (canvas.width !== w.clientWidth || canvas.height !== w.clientHeight) resize();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const now = Date.now(), cx = canvas.width / 2, cy = canvas.height / 2;
  const lastAdded = state.addedSequence.length ? state.addedSequence[state.addedSequence.length - 1].node : null;

  if (state.view === 'grid') {
    const hexR = Math.max(16, Math.min((canvas.width - 16) / (9.2 * Math.sqrt(3)), (canvas.height - 16) / 7.8, 42));
    const hexW = Math.sqrt(3) * hexR, hexH = 1.5 * hexR;
    const startX = (canvas.width - 8 * hexW) / 2, startY = (canvas.height - 4 * hexH) / 2;

    state.nodes.forEach((n) => {
      n.screenX = startX + (n.col + n.row * 0.5) * hexW;
      n.screenY = startY + n.row * hexH;
      n.z = 0;
    });

    // 1. Zakladni sestiuhlenikova Tonnetz sit
    state.nodes.forEach((n) => {
      const isAdded = state.addedSequence.some((x) => x.node.id === n.id);
      const isLast = lastAdded && lastAdded.id === n.id;
      drawHex(
        n.screenX, n.screenY, hexR,
        isLast ? 'rgba(56,189,248,0.28)' : isAdded ? 'rgba(251,191,36,0.14)' : 'rgba(15,23,42,0.45)',
        isLast ? '#38bdf8' : isAdded ? 'rgba(251,191,36,0.75)' : 'rgba(51,65,85,0.75)',
        isAdded ? 1.7 : 1.15
      );
    });

    // 2. Zlate a fialove trojzvukove krouzky (rozsviti se, kdyz jsou vsechny 3 tony trojzvuku pridany)
    state.triangles.forEach((tri) => {
      const tx = (tri.nodes[0].screenX + tri.nodes[1].screenX + tri.nodes[2].screenX) / 3;
      const ty = (tri.nodes[0].screenY + tri.nodes[1].screenY + tri.nodes[2].screenY) / 3;
      const isComplete = tri.nodes.every((tn) => state.addedSequence.some((x) => x.node.id === tn.id));
      ctx.beginPath(); ctx.arc(tx, ty, hexR * 0.24, 0, Math.PI * 2);
      ctx.strokeStyle = tri.type === 'major'
        ? (isComplete ? '#fbbf24' : 'rgba(217,155,38,0.35)')
        : (isComplete ? '#a78bfa' : 'rgba(139,92,246,0.35)');
      ctx.fillStyle = isComplete ? (tri.type === 'major' ? 'rgba(251,191,36,0.35)' : 'rgba(167,139,250,0.35)') : 'transparent';
      ctx.lineWidth = isComplete ? 2.2 : 1.1;
      ctx.fill(); ctx.stroke();
    });

    // 3. Postupne vykreslovani harmonickych vazeb mezi pridanymi tony
    drawHarmonicConnections();

    // 4. Zvukove vlny
    state.ripples = state.ripples.filter((r) => r.a > 0.02);
    state.ripples.forEach((r) => {
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56,189,248,${r.a})`; ctx.lineWidth = 2; ctx.stroke();
      r.r += 1.5; r.a *= 0.95;
    });

    // 5. Popisky tonu
    state.nodes.forEach((n) => {
      const isAdded = state.addedSequence.some((x) => x.node.id === n.id);
      const isLast = lastAdded && lastAdded.id === n.id;
      const isAct = now - (state.active.get(n.id) || 0) < 420;

      if (isLast || isAct) {
        ctx.beginPath(); ctx.arc(n.screenX, n.screenY, hexR * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56,189,248,0.25)'; ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8; ctx.stroke();
      }

      ctx.fillStyle = isLast || isAct ? '#38bdf8' : isAdded ? '#fde68a' : '#e2e8f0';
      ctx.font = `600 ${Math.max(10, Math.round(hexR * 0.38))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n.name, n.screenX, n.screenY);
    });
  } else {
    // 3D Toroid s postupne pridavanymi harmonickymi uzly a vazbami
    const R = Math.min(canvas.width, canvas.height) * 0.28, r = R * 0.46;
    const proj = state.nodes.map((n) => {
      const u = (n.col / 7) * Math.PI * 2, v = (n.row / 5) * Math.PI * 2;
      const x = (R + r * Math.cos(v)) * Math.cos(u), y = (R + r * Math.cos(v)) * Math.sin(u), z = r * Math.sin(v);
      const y1 = y * Math.cos(state.rotX) - z * Math.sin(state.rotX), z1 = y * Math.sin(state.rotX) + z * Math.cos(state.rotX);
      const x2 = x * Math.cos(state.rotY) + z1 * Math.sin(state.rotY), z2 = -x * Math.sin(state.rotY) + z1 * Math.cos(state.rotY);
      const sc = 560 / (560 + z2 + R);
      n.screenX = cx + x2 * sc; n.screenY = cy + y1 * sc; n.z = z2;
      return { n, sc };
    });

    drawHarmonicConnections();

    proj.sort((a, b) => b.n.z - a.n.z).forEach(({ n, sc }) => {
      const isAdded = state.addedSequence.some((x) => x.node.id === n.id);
      const isLast = lastAdded && lastAdded.id === n.id;
      ctx.beginPath(); ctx.arc(n.screenX, n.screenY, 21 * sc, 0, Math.PI * 2);
      ctx.fillStyle = isLast ? '#0284c7' : isAdded ? '#78350f' : '#1e293b'; ctx.fill();
      ctx.lineWidth = isLast ? 2.4 : isAdded ? 1.9 : 1.2;
      ctx.strokeStyle = isLast ? '#7dd3fc' : isAdded ? '#fbbf24' : '#334155'; ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = `bold ${Math.max(10, Math.round(12 * sc))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n.name, n.screenX, n.screenY);
    });
  }
  requestAnimationFrame(render);
}

function closestNode(x, y) {
  const rect = canvas.getBoundingClientRect();
  let best = null, minD = 36;
  state.nodes.forEach((n) => {
    const d = Math.hypot(n.screenX - (x - rect.left), n.screenY - (y - rect.top));
    if (d < minD) { minD = d; best = n; }
  });
  return best;
}

canvas.onpointerdown = (e) => {
  state.isDown = true; state.dragMoved = false; state.lastMouse = { x: e.clientX, y: e.clientY };
};

window.onpointermove = (e) => {
  if (!state.isDown) return;
  const dx = e.clientX - state.lastMouse.x, dy = e.clientY - state.lastMouse.y;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) state.dragMoved = true;
  if (state.view === '3d') {
    state.rotY += dx * state.rotSens;
    state.rotX += dy * state.rotSens;
  }
  state.lastMouse = { x: e.clientX, y: e.clientY };
};

window.onpointerup = (e) => {
  if (state.isDown && !state.dragMoved) {
    const n = closestNode(e.clientX, e.clientY);
    if (n) addHarmonicNode(n, 0.65);
  }
  state.isDown = false;
};

window.onkeydown = (e) => {
  if (!e.repeat) {
    const n = state.nodes.find((x) => x.key === e.key.toLowerCase());
    if (n) addHarmonicNode(n, 0.65);
  }
};

$('btnViewGrid').onclick = () => { state.view = 'grid'; $('btnViewGrid').classList.add('active'); $('btnView3D').classList.remove('active'); };
$('btnView3D').onclick = () => { state.view = '3d'; $('btnView3D').classList.add('active'); $('btnViewGrid').classList.remove('active'); };
$('sustainStackToggle').onchange = (e) => state.sustainStack = e.target.checked;

$('btnUndoNote').onclick = () => {
  if (state.addedSequence.length > 0) {
    state.addedSequence.pop();
    updateStatus();
  }
};

$('btnClearStar').onclick = () => {
  state.addedSequence = [];
  updateStatus();
};

$('instrumentSelect').onchange = (e) => state.instrument = e.target.value;
$('reverbSlider').oninput = (e) => { state.reverb = e.target.value / 100; $('reverbVal').textContent = `${e.target.value} %`; if (reverbGain) reverbGain.gain.value = state.reverb; };
$('bpmSlider').oninput = (e) => { state.bpm = Number(e.target.value); $('bpmVal').textContent = `${state.bpm} BPM`; if (state.melodyTimer) startMel(); };
$('tuningSelect').onchange = (e) => { state.tuning = Number(e.target.value); if (droneOsc) droneOsc.frequency.value = midiToFreq(38); };

$('droneToggle').onchange = (e) => {
  initAudio();
  if (e.target.checked) {
    droneOsc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    droneOsc.frequency.value = midiToFreq(38); g.gain.value = 0.14;
    droneOsc.connect(g); g.connect(masterGain); droneOsc.start();
  } else if (droneOsc) { droneOsc.stop(); droneOsc = null; }
};

['rain', 'sea'].forEach((t) => {
  $(`${t}Slider`).oninput = (e) => { initAudio(); $(`${t}Val`).textContent = `${e.target.value} %`; if (ambient[t]) ambient[t].gain.value = (e.target.value / 100) * 0.25; };
});

// Postupne pridavani jednotlivych tonu, ktere slozi sesticípou hvezdu kolem stredu D (2-3)
const PATTERNS = {
  starBuild: ['2-3', '1-3', '1-4', '2-4', '3-3', '3-2', '2-2'],
  mirrorAxis: ['2-3', '2-4', '2-2', '1-4', '3-2', '0-5', '4-1'],
  evening: ['1-0', '0-1', '1-2', '0-4', '2-4', '2-5', '1-5', '1-1']
};

let melIdx = 0;
function startMel() {
  if (state.melodyTimer) clearInterval(state.melodyTimer);
  const p = PATTERNS[$('melodySelect').value];
  const step = () => {
    const n = state.nodes.find((x) => x.id === p[melIdx % p.length]);
    if (n) addHarmonicNode(n, 0.58);
    melIdx++;
  };
  step();
  state.melodyTimer = setInterval(step, Math.round(60000 / state.bpm));
}
$('btnPlayMelody').onclick = () => { if (!state.melodyTimer) { melIdx = 0; startMel(); } };
$('btnStopMelody').onclick = () => { clearInterval(state.melodyTimer); state.melodyTimer = null; };

$('btnRecWav').onclick = (e) => {
  initAudio();
  if (!state.isRecWav) {
    state.wavChunks = []; state.recorder = new MediaRecorder(destStream.stream);
    state.recorder.ondataavailable = (ev) => state.wavChunks.push(ev.data);
    state.recorder.onstop = () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(state.wavChunks, { type: 'audio/wav' }));
      a.download = 'torus-tonnetz-synth.wav'; a.click();
    };
    state.recorder.start(); state.isRecWav = true; e.target.textContent = I18N[state.lang].btnSaveWav; e.target.classList.add('recording');
  } else {
    state.recorder.stop(); state.isRecWav = false; e.target.textContent = I18N[state.lang].btnWav; e.target.classList.remove('recording');
  }
};

function encodeVlq(val) {
  let buf = val & 0x7f;
  const out = [];
  while ((val >>= 7)) {
    buf = (buf << 8) | ((val & 0x7f) | 0x80);
  }
  while (true) {
    out.push(buf & 0xff);
    if (buf & 0x80) buf >>= 8;
    else break;
  }
  return out;
}

$('btnExportMidi').onclick = () => {
  if (!state.addedSequence.length) return;
  const td = [];
  state.addedSequence.forEach((item, idx) => {
    const dt = idx === 0 ? 0 : 192;
    td.push(...encodeVlq(dt), 0x90, item.node.midi, 0x50, ...encodeVlq(160), 0x80, item.node.midi, 0x00);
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
  a.download = 'torus-tonnetz-harmony.mid';
  a.click();
};

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

buildGrid();
resize();
render();
