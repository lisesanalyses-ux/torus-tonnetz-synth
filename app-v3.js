const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'];
const SCALES = {
  chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  majorPenta: [0, 2, 4, 7, 9],
  minorPenta: [0, 3, 5, 7, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11]
};

const I18N = {
  cs: {
    subtitle: 'Interaktivní tónová síť & 3D meditační syntezátor',
    midiOff: 'MIDI: Nepřipojeno',
    midiOn: 'MIDI: Připojeno',
    view2d: '2D Mřížka',
    view3d: '3D Toroid',
    hint: 'Kvinty (→) · Velké tercie (↘) · Malé tercie (↗) | Klikněte na tón pro zvuk i akordy.',
    legendActive: 'Aktivní tón',
    legendMajor: 'Durový trojzvuk',
    legendMinor: 'Mollový trojzvuk',
    secInstrument: 'Nástroj & Stupnice',
    lblInstrument: 'Zvukový rejstřík',
    instHarp: 'Harfa',
    instBowl: 'Tibetská mísa',
    instPiano: 'Elektrické piano',
    lblScale: 'Hudební stupnice',
    scaleChrom: 'Chromatická (všechny tóny)',
    scaleMajP: 'Durová pentatonika (C)',
    scaleMinP: 'Mollová pentatonika (A)',
    scaleLyd: 'Lydická (C)',
    lblReverb: 'Dozvuk (Reverb)',
    lblArp: 'Arpeggiator (rozklad tónů)',
    secRelax: 'Relaxace & 432 Hz',
    lblMelody: 'Relaxační melodie',
    melEvening: 'Večerní klid',
    melCalm: 'Klidné rozklady (Cmaj7 – Am7)',
    melMed: 'Meditativní kvinty',
    lblBpm: 'Tempo přehrávání',
    btnPlay: '▶ Přehrát melodii',
    btnStop: '■ Zastavit',
    lblTuning: 'Ladění komorního A',
    tun432: '432 Hz (Relaxační)',
    tun440: '440 Hz (Standardní)',
    lblDrone: 'Podkladový meditační dron (C2)',
    lblRain: 'Déšť',
    lblSea: 'Šumění moře',
    lblFire: 'Praskání ohně',
    lblSleep: 'Časovač spánku',
    sleepOff: 'Vypnuto',
    secLooper: 'Looper & Export',
    btnRecLoop: '● Nahrát smyčku',
    btnSaveLoop: '■ Uložit stopu',
    btnPlayLoop: '▶ Přehrát',
    btnStopLoop: '■ Zastavit',
    btnClearLoops: 'Smazat',
    btnWav: '● Záznam WAV',
    btnSaveWav: '■ Uložit WAV',
    btnMidi: 'Stáhnout MIDI',
    ready: 'Připraveno ke hře'
  },
  en: {
    subtitle: 'Interactive Tone Lattice & 3D Meditation Synthesizer',
    midiOff: 'MIDI: Disconnected',
    midiOn: 'MIDI: Connected',
    view2d: '2D Grid',
    view3d: '3D Toroid',
    hint: 'Fifths (→) · Major Thirds (↘) · Minor Thirds (↗) | Click a note to play & highlight triads.',
    legendActive: 'Active Note',
    legendMajor: 'Major Triad',
    legendMinor: 'Minor Triad',
    secInstrument: 'Instrument & Scale',
    lblInstrument: 'Sound Preset',
    instHarp: 'Harp',
    instBowl: 'Tibetan Singing Bowl',
    instPiano: 'Electric Piano',
    lblScale: 'Musical Scale',
    scaleChrom: 'Chromatic (All Notes)',
    scaleMajP: 'Major Pentatonic (C)',
    scaleMinP: 'Minor Pentatonic (A)',
    scaleLyd: 'Lydian (C)',
    lblReverb: 'Reverb',
    lblArp: 'Arpeggiator (Note Spread)',
    secRelax: 'Relaxation & 432 Hz',
    lblMelody: 'Relaxing Melody',
    melEvening: 'Evening Calm',
    melCalm: 'Calm Arpeggios (Cmaj7 – Am7)',
    melMed: 'Meditative Fifths',
    lblBpm: 'Playback Tempo',
    btnPlay: '▶ Play Melody',
    btnStop: '■ Stop',
    lblTuning: 'Concert A Tuning',
    tun432: '432 Hz (Relaxing)',
    tun440: '440 Hz (Standard)',
    lblDrone: 'Background Meditation Drone (C2)',
    lblRain: 'Rain',
    lblSea: 'Ocean Waves',
    lblFire: 'Crackling Fire',
    lblSleep: 'Sleep Timer',
    sleepOff: 'Off',
    secLooper: 'Looper & Export',
    btnRecLoop: '● Record Loop',
    btnSaveLoop: '■ Save Track',
    btnPlayLoop: '▶ Play',
    btnStopLoop: '■ Stop',
    btnClearLoops: 'Clear',
    btnWav: '● Record WAV',
    btnSaveWav: '■ Save WAV',
    btnMidi: 'Download MIDI',
    ready: 'Ready to play'
  }
};

// Presne rozlozeni klaves a tonu podle puvodniho prototypu (5 rad po 7 tonech)
const PROTOTYPE_LAYOUT = [
  { row: 0, startMidi: 57, keys: ['1', '2', '3', '4', '5', '6', '7'] }, // A, E, H, F#, C#, G#, D#
  { row: 1, startMidi: 49, keys: ['q', 'w', 'e', 'r', 't', 'y', 'u'] }, // C#, G#, D#, B, F, C, G
  { row: 2, startMidi: 53, keys: ['a', 's', 'd', 'f', 'g', 'h', 'j'] }, // F, C, G, D, A, E, H
  { row: 3, startMidi: 57, keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm'] }, // A, E, H, F#, C#, G#, D#
  { row: 4, startMidi: 49, keys: [',', '.', '/', '8', '9', '0', '-'] }  // C#, G#, D#, B, F, C, G
];

const state = {
  lang: 'cs',
  midiConnected: false,
  view: '2d',
  instrument: 'harp',
  scale: 'chromatic',
  tuning: 432,
  bpm: 68,
  reverb: 0.45,
  arpeggiator: false,
  rotX: 0.55,
  rotY: 0.35,
  rotationSensitivity: 0.0084,
  isDragging: false,
  dragMoved: false,
  lastMouse: { x: 0, y: 0 },
  selectedNode: null,
  activeNodes: new Map(),
  ripples: [],
  nodes: [],
  triangles: [],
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

let audioCtx = null;
let masterGain = null;
let reverbNode = null;
let reverbGain = null;
let destStream = null;
let droneOsc = null;
let droneGain = null;
const ambientNodes = {};

function applyLanguage(lang) {
  state.lang = lang;
  const dict = I18N[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.textContent = dict[key];
  });
  const midiBadge = document.getElementById('midiStatus');
  midiBadge.textContent = state.midiConnected ? dict.midiOn : dict.midiOff;
  updateChordStatus();
}

document.getElementById('btnLang').addEventListener('click', () => {
  applyLanguage(state.lang === 'cs' ? 'en' : 'cs');
});

function initAudio() {
  if (audioCtx) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContextClass();

  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.75;

  reverbNode = audioCtx.createConvolver();
  reverbNode.buffer = createImpulseBuffer(2.4, 2.2);

  reverbGain = audioCtx.createGain();
  reverbGain.gain.value = state.reverb;

  destStream = audioCtx.createMediaStreamDestination();

  masterGain.connect(audioCtx.destination);
  masterGain.connect(reverbNode);
  reverbNode.connect(reverbGain);
  reverbGain.connect(audioCtx.destination);

  masterGain.connect(destStream);
  reverbGain.connect(destStream);

  setupAmbientNoises();
}

function createImpulseBuffer(duration, decay) {
  const rate = audioCtx.sampleRate;
  const length = rate * duration;
  const impulse = audioCtx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
}

function midiToFreq(midi) {
  return state.tuning * Math.pow(2, (midi - 69) / 12);
}

function updateChordStatus() {
  const statusEl = document.getElementById('chordStatus');
  if (!statusEl) return;
  if (!state.selectedNode) {
    statusEl.textContent = I18N[state.lang].ready;
    return;
  }
  const pc = state.selectedNode.pitchClass;
  const rootName = NOTE_NAMES[pc];
  const minorThird = NOTE_NAMES[(pc + 3) % 12];
  const majorThird = NOTE_NAMES[(pc + 4) % 12];
  const fifth = NOTE_NAMES[(pc + 7) % 12];
  if (state.lang === 'cs') {
    statusEl.textContent = `${rootName.toLowerCase()} moll (${rootName}–${minorThird}–${fifth}) | ${rootName} dur (${rootName}–${majorThird}–${fifth})`;
  } else {
    statusEl.textContent = `${rootName} minor (${rootName}–${minorThird}–${fifth}) | ${rootName} major (${rootName}–${majorThird}–${fifth})`;
  }
}

function playTone(midi, velocity = 0.65, isSubNote = false, sourceNode = null) {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  if (state.arpeggiator && !isSubNote) {
    const intervals = [0, 3, 7, 12];
    intervals.forEach((step, idx) => {
      setTimeout(() => playTone(midi + step, velocity * 0.85, true), idx * 140);
    });
  }

  const now = audioCtx.currentTime;
  const freq = midiToFreq(midi);
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  if (state.instrument === 'harp') {
    osc.type = 'triangle';
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(velocity * 0.5, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.frequency.setValueAtTime(freq, now);
    osc.start(now);
    osc.stop(now + 2.3);
  } else if (state.instrument === 'bowl') {
    osc.type = 'sine';
    const overtone = audioCtx.createOscillator();
    const overGain = audioCtx.createGain();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2.756, now);
    overGain.gain.setValueAtTime(velocity * 0.14, now);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(velocity * 0.45, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);

    osc.frequency.setValueAtTime(freq, now);
    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 4.6);
    overtone.stop(now + 4.6);
  } else {
    osc.type = 'sine';
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.2, now + 1.5);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(velocity * 0.48, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc.frequency.setValueAtTime(freq, now);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 1.9);
  }

  state.activeNodes.set(midi, Date.now());
  const node = sourceNode || state.nodes.find((n) => n.midi === midi);
  if (node) {
    state.selectedNode = node;
    updateChordStatus();
    state.ripples.push({ x: node.screenX, y: node.screenY, r: 12, alpha: 0.9, midi });
  }

  if (state.isRecordingLoop) {
    state.currentEvents.push({
      midi,
      time: performance.now() - state.loopStartTime,
      instrument: state.instrument
    });
  }
}

// Web MIDI API
if (navigator.requestMIDIAccess) {
  navigator.requestMIDIAccess().then((midiAccess) => {
    const updateMidiInputs = () => {
      const inputs = Array.from(midiAccess.inputs.values());
      state.midiConnected = inputs.length > 0;
      const badge = document.getElementById('midiStatus');
      badge.classList.toggle('connected', state.midiConnected);
      badge.textContent = state.midiConnected ? I18N[state.lang].midiOn : I18N[state.lang].midiOff;
      inputs.forEach((input) => {
        input.onmidimessage = (msg) => {
          const [status, note, velocity] = msg.data;
          if ((status & 0xf0) === 0x90 && velocity > 0) {
            playTone(note, velocity / 127);
          }
        };
      });
    };
    updateMidiInputs();
    midiAccess.onstatechange = updateMidiInputs;
  }).catch(() => {});
}

function setupAmbientNoises() {
  const bufferSize = audioCtx.sampleRate * 3;
  const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  ['rain', 'sea', 'fire'].forEach((type) => {
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = audioCtx.createBiquadFilter();
    if (type === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.6;
    } else if (type === 'sea') {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
    } else {
      filter.type = 'highpass';
      filter.frequency.value = 1800;
    }

    const gain = audioCtx.createGain();
    gain.gain.value = 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start();
    ambientNodes[type] = gain;
  });
}

function buildGrid() {
  state.nodes = [];
  const gridMap = [];

  PROTOTYPE_LAYOUT.forEach((rowDef, r) => {
    const rowNodes = [];
    for (let c = 0; c < 7; c++) {
      // Po radku vzdy kvinta (+7 pultonu)
      const rawMidi = rowDef.startMidi + c * 7;
      const pitchClass = rawMidi % 12;
      const midi = 48 + pitchClass + (r < 2 ? 12 : 0);
      const node = {
        id: `${r}-${c}`,
        row: r,
        col: c,
        midi,
        pitchClass,
        name: NOTE_NAMES[pitchClass],
        keyLabel: rowDef.keys[c].toUpperCase(),
        screenX: 0,
        screenY: 0,
        z: 0
      };
      state.nodes.push(node);
      rowNodes.push(node);
    }
    gridMap.push(rowNodes);
  });

  // Sestaveni trojuhelniku (durove a mollove trojzvuky) mezi sousednimi radami
  state.triangles = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const a = gridMap[r][c];
      const b = gridMap[r][c + 1];
      const d = gridMap[r + 1][c];
      const e = gridMap[r + 1][c + 1];

      if (r % 2 === 0) {
        // Sudy radek posunuty vlevo oproti lichemu:
        // Dolu mirici trojuhelnik (a, b, d) -> Durovy trojzvuk (napr. A-E-C# = A dur)
        state.triangles.push({ type: 'major', nodes: [a, b, d] });
        // Nahoru mirici trojuhelnik (b, d, e) -> Mollovy trojzvuk (napr. E-C#-G# = c# moll)
        state.triangles.push({ type: 'minor', nodes: [b, d, e] });
      } else {
        // Lichy radek posunuty vpravo oproti sudemu:
        // Nahoru mirici trojuhelnik (a, d, e) -> Mollovy trojzvuk (napr. C#-F-C = f moll)
        state.triangles.push({ type: 'minor', nodes: [a, d, e] });
        // Dolu mirici trojuhelnik (a, b, e) -> Durovy trojzvuk (napr. C#-G#-C = C# dur)
        state.triangles.push({ type: 'major', nodes: [a, b, e] });
      }
    }
  }
}

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}

window.addEventListener('resize', resizeCanvas);

function drawHexagon(x, y, radius, fill, stroke, lineWidth = 1.5) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = x + radius * Math.cos(angle);
    const py = y + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const now = Date.now();
  const allowedPitches = SCALES[state.scale];

  state.ripples = state.ripples.filter((rip) => rip.alpha > 0.02);
  state.ripples.forEach((rip) => {
    ctx.beginPath();
    ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(56, 189, 248, ${rip.alpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    rip.r += 1.6;
    rip.alpha *= 0.96;
  });

  if (state.view === '2d') {
    const hexR = Math.min(canvas.width / 15.5, canvas.height / 9.2, 42);
    const hexW = Math.sqrt(3) * hexR;
    const hexH = 1.5 * hexR;
    const startX = canvas.width / 2 - (6.5 * hexW) / 2;
    const startY = canvas.height / 2 - (4 * hexH) / 2;

    state.nodes.forEach((node) => {
      const offsetX = node.row % 2 === 1 ? hexW / 2 : 0;
      node.screenX = startX + node.col * hexW + offsetX;
      node.screenY = startY + node.row * hexH;
      node.z = 0;
    });

    // Vykresleni sestiuhlenikove mrizky kolem kazdeho tonu (jako v prototypu)
    state.nodes.forEach((node) => {
      drawHexagon(node.screenX, node.screenY, hexR, 'rgba(15, 23, 42, 0.45)', 'rgba(51, 65, 85, 0.7)', 1.2);
    });

    // Vykresleni trojzvukovych krouzku (Zlaty = Durovy trojzvuk, Fialovy = Mollovy trojzvuk)
    state.triangles.forEach((tri) => {
      const cx = (tri.nodes[0].screenX + tri.nodes[1].screenX + tri.nodes[2].screenX) / 3;
      const cy = (tri.nodes[0].screenY + tri.nodes[1].screenY + tri.nodes[2].screenY) / 3;

      const isHighlighted = state.selectedNode && tri.nodes.some((n) => n.id === state.selectedNode.id);
      const radius = hexR * 0.25;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);

      if (tri.type === 'major') {
        ctx.strokeStyle = isHighlighted ? '#fbbf24' : 'rgba(217, 155, 38, 0.55)';
        ctx.fillStyle = isHighlighted ? 'rgba(251, 191, 36, 0.25)' : 'transparent';
      } else {
        ctx.strokeStyle = isHighlighted ? '#a78bfa' : 'rgba(139, 92, 246, 0.55)';
        ctx.fillStyle = isHighlighted ? 'rgba(167, 139, 250, 0.25)' : 'transparent';
      }
      ctx.lineWidth = isHighlighted ? 2.2 : 1.3;
      ctx.fill();
      ctx.stroke();
    });

    // Vykresleni nazvu tonu a klavesovych zkratek
    state.nodes.forEach((node) => {
      const isPlaying = now - (state.activeNodes.get(node.midi) || 0) < 420;
      const isSelected = state.selectedNode && state.selectedNode.id === node.id;
      const inScale = allowedPitches.includes(node.pitchClass);

      if (isPlaying || isSelected) {
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, hexR * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      ctx.fillStyle = isPlaying || isSelected ? '#38bdf8' : inScale ? '#e2e8f0' : '#475569';
      ctx.font = `bold ${Math.round(hexR * 0.36)}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText(node.name, node.screenX, node.screenY + 4);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.font = `${Math.round(hexR * 0.21)}px system-ui`;
      ctx.fillText(node.keyLabel, node.screenX, node.screenY + hexR * 0.58);
    });
  } else {
    // 3D Toroid projekce
    const R = Math.min(canvas.width, canvas.height) * 0.27;
    const r = R * 0.46;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const projected = state.nodes.map((node) => {
      const u = (node.col / 7) * Math.PI * 2;
      const v = (node.row / 5) * Math.PI * 2;

      let x = (R + r * Math.cos(v)) * Math.cos(u);
      let y = (R + r * Math.cos(v)) * Math.sin(u);
      let z = r * Math.sin(v);

      const cosX = Math.cos(state.rotX);
      const sinX = Math.sin(state.rotX);
      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;

      const cosY = Math.cos(state.rotY);
      const sinY = Math.sin(state.rotY);
      const x2 = x * cosY + z1 * sinY;
      const z2 = -x * sinY + z1 * cosY;

      const fov = 560;
      const scale = fov / (fov + z2 + R);
      node.screenX = cx + x2 * scale;
      node.screenY = cy + y1 * scale;
      node.z = z2;
      return { node, scale };
    });

    // Geometricke spojnice trojzvuku na 3D toroidu
    state.triangles.forEach((tri) => {
      const isHighlighted = state.selectedNode && tri.nodes.some((n) => n.id === state.selectedNode.id);
      ctx.beginPath();
      ctx.moveTo(tri.nodes[0].screenX, tri.nodes[0].screenY);
      ctx.lineTo(tri.nodes[1].screenX, tri.nodes[1].screenY);
      ctx.lineTo(tri.nodes[2].screenX, tri.nodes[2].screenY);
      ctx.closePath();
      ctx.strokeStyle = isHighlighted
        ? tri.type === 'major' ? 'rgba(251, 191, 36, 0.7)' : 'rgba(167, 139, 250, 0.7)'
        : 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = isHighlighted ? 1.8 : 0.9;
      ctx.stroke();
    });

    projected.sort((a, b) => b.node.z - a.node.z);

    projected.forEach(({ node, scale }) => {
      const radius = 22 * scale;
      const isActive = now - (state.activeNodes.get(node.midi) || 0) < 420;
      const inScale = allowedPitches.includes(node.pitchClass);

      ctx.beginPath();
      ctx.arc(node.screenX, node.screenY, radius, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? '#0284c7' : inScale ? '#1e293b' : '#0f172a';
      ctx.fill();
      ctx.lineWidth = isActive ? 2.4 : 1.3;
      ctx.strokeStyle = isActive ? '#7dd3fc' : inScale ? '#38bdf8' : '#334155';
      ctx.stroke();

      ctx.fillStyle = inScale ? '#f8fafc' : '#64748b';
      ctx.font = `bold ${Math.max(10, Math.round(12 * scale))}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText(node.name, node.screenX, node.screenY + 4);
    });
  }

  requestAnimationFrame(render);
}

canvas.addEventListener('pointerdown', (e) => {
  state.isDragging = true;
  state.dragMoved = false;
  state.lastMouse = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointermove', (e) => {
  if (!state.isDragging) return;
  const dx = e.clientX - state.lastMouse.x;
  const dy = e.clientY - state.lastMouse.y;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
    state.dragMoved = true;
  }
  if (state.view === '3d') {
    state.rotY += dx * state.rotationSensitivity;
    state.rotX += dy * state.rotationSensitivity;
  }
  state.lastMouse = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointerup', (e) => {
  if (state.isDragging && !state.dragMoved) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    let closest = null;
    let bestDist = 38;
    state.nodes.forEach((node) => {
      const d = Math.hypot(node.screenX - mx, node.screenY - my);
      if (d < bestDist) {
        bestDist = d;
        closest = node;
      }
    });
    if (closest) playTone(closest.midi, 0.65, false, closest);
  }
  state.isDragging = false;
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  const node = state.nodes.find((n) => n.keyLabel.toLowerCase() === key);
  if (node) playTone(node.midi, 0.65, false, node);
});

document.getElementById('btnView2D').addEventListener('click', (e) => {
  state.view = '2d';
  e.target.classList.add('active');
  document.getElementById('btnView3D').classList.remove('active');
});

document.getElementById('btnView3D').addEventListener('click', (e) => {
  state.view = '3d';
  e.target.classList.add('active');
  document.getElementById('btnView2D').classList.remove('active');
});

document.getElementById('instrumentSelect').addEventListener('change', (e) => {
  state.instrument = e.target.value;
});

document.getElementById('scaleSelect').addEventListener('change', (e) => {
  state.scale = e.target.value;
});

document.getElementById('reverbSlider').addEventListener('input', (e) => {
  state.reverb = e.target.value / 100;
  document.getElementById('reverbVal').textContent = `${e.target.value} %`;
  if (reverbGain) reverbGain.gain.value = state.reverb;
});

document.getElementById('bpmSlider').addEventListener('input', (e) => {
  state.bpm = Number(e.target.value);
  document.getElementById('bpmVal').textContent = `${state.bpm} BPM`;
  if (state.melodyTimer) {
    restartMelodyTimer();
  }
});

document.getElementById('arpToggle').addEventListener('change', (e) => {
  state.arpeggiator = e.target.checked;
});

document.getElementById('tuningSelect').addEventListener('change', (e) => {
  state.tuning = Number(e.target.value);
  if (droneOsc) droneOsc.frequency.value = midiToFreq(36);
});

document.getElementById('droneToggle').addEventListener('change', (e) => {
  initAudio();
  if (e.target.checked) {
    droneOsc = audioCtx.createOscillator();
    droneGain = audioCtx.createGain();
    droneOsc.type = 'sine';
    droneOsc.frequency.value = midiToFreq(36);
    droneGain.gain.value = 0.14;
    droneOsc.connect(droneGain);
    droneGain.connect(masterGain);
    droneOsc.start();
  } else if (droneOsc) {
    droneOsc.stop();
    droneOsc = null;
  }
});

['rain', 'sea', 'fire'].forEach((type) => {
  document.getElementById(`${type}Slider`).addEventListener('input', (e) => {
    initAudio();
    const val = e.target.value / 100;
    document.getElementById(`${type}Val`).textContent = `${e.target.value} %`;
    if (ambientNodes[type]) ambientNodes[type].gain.value = val * 0.25;
  });
});

const MELODIES = {
  evening: [49, 52, 56, 61, 57, 61, 64, 56], // c# moll -> A dur -> E dur (Večerní klid)
  calm: [60, 64, 67, 71, 57, 60, 64, 67],
  meditation: [48, 55, 62, 55, 53, 60, 67, 60]
};

let melodyIndex = 0;
function restartMelodyTimer() {
  if (state.melodyTimer) clearInterval(state.melodyTimer);
  const seq = MELODIES[document.getElementById('melodySelect').value];
  const intervalMs = Math.round(60000 / state.bpm);
  state.melodyTimer = setInterval(() => {
    playTone(seq[melodyIndex % seq.length]);
    melodyIndex++;
  }, intervalMs);
}

document.getElementById('btnPlayMelody').addEventListener('click', () => {
  if (state.melodyTimer) return;
  const seq = MELODIES[document.getElementById('melodySelect').value];
  melodyIndex = 0;
  playTone(seq[0]);
  melodyIndex++;
  restartMelodyTimer();
});

document.getElementById('btnStopMelody').addEventListener('click', () => {
  if (state.melodyTimer) {
    clearInterval(state.melodyTimer);
    state.melodyTimer = null;
  }
});

document.getElementById('sleepSelect').addEventListener('change', (e) => {
  if (state.sleepTimer) clearTimeout(state.sleepTimer);
  const mins = Number(e.target.value);
  if (mins > 0 && masterGain) {
    state.sleepTimer = setTimeout(() => {
      masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 15);
    }, mins * 60 * 1000);
  }
});

const btnRecLoop = document.getElementById('btnRecLoop');
const btnPlayLoop = document.getElementById('btnPlayLoop');
const btnClearLoops = document.getElementById('btnClearLoops');

btnRecLoop.addEventListener('click', () => {
  initAudio();
  if (!state.isRecordingLoop) {
    state.isRecordingLoop = true;
    state.loopStartTime = performance.now();
    state.currentEvents = [];
    btnRecLoop.textContent = I18N[state.lang].btnSaveLoop;
    btnRecLoop.classList.add('recording');
  } else {
    state.isRecordingLoop = false;
    btnRecLoop.textContent = I18N[state.lang].btnRecLoop;
    btnRecLoop.classList.remove('recording');
    const duration = Math.max(1500, performance.now() - state.loopStartTime);
    if (state.currentEvents.length > 0) {
      state.tracks.push({
        id: state.tracks.length + 1,
        events: [...state.currentEvents],
        duration,
        muted: false
      });
      renderTracks();
      btnPlayLoop.disabled = false;
      btnClearLoops.disabled = false;
      document.getElementById('btnExportMidi').disabled = false;
    }
  }
});

function renderTracks() {
  const list = document.getElementById('tracksList');
  list.innerHTML = '';
  state.tracks.forEach((tr) => {
    const div = document.createElement('div');
    div.className = 'track-item';
    div.innerHTML = `<span>#${tr.id} (${tr.events.length} notes)</span>`;
    const muteBtn = document.createElement('button');
    muteBtn.className = 'btn';
    muteBtn.textContent = tr.muted ? 'Mute' : 'On';
    muteBtn.onclick = () => {
      tr.muted = !tr.muted;
      renderTracks();
    };
    div.appendChild(muteBtn);
    list.appendChild(div);
  });
}

btnPlayLoop.addEventListener('click', () => {
  if (state.isPlayingLoops) {
    state.loopTimers.forEach(clearInterval);
    state.loopTimers = [];
    state.isPlayingLoops = false;
    btnPlayLoop.textContent = I18N[state.lang].btnPlayLoop;
    return;
  }
  state.isPlayingLoops = true;
  btnPlayLoop.textContent = I18N[state.lang].btnStopLoop;
  state.tracks.forEach((tr) => {
    const schedule = () => {
      if (tr.muted) return;
      tr.events.forEach((ev) => {
        setTimeout(() => {
          if (!tr.muted && state.isPlayingLoops) playTone(ev.midi, 0.55);
        }, ev.time);
      });
    };
    schedule();
    state.loopTimers.push(setInterval(schedule, tr.duration));
  });
});

btnClearLoops.addEventListener('click', () => {
  state.loopTimers.forEach(clearInterval);
  state.loopTimers = [];
  state.tracks = [];
  state.isPlayingLoops = false;
  renderTracks();
  btnPlayLoop.disabled = true;
  btnClearLoops.disabled = true;
  document.getElementById('btnExportMidi').disabled = true;
});

document.getElementById('btnRecWav').addEventListener('click', (e) => {
  initAudio();
  if (!state.isRecordingWav) {
    state.wavChunks = [];
    state.mediaRecorder = new MediaRecorder(destStream.stream);
    state.mediaRecorder.ondataavailable = (ev) => state.wavChunks.push(ev.data);
    state.mediaRecorder.onstop = () => {
      const blob = new Blob(state.wavChunks, { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'torus-tonnetz-synth.wav';
      a.click();
    };
    state.mediaRecorder.start();
    state.isRecordingWav = true;
    e.target.textContent = I18N[state.lang].btnSaveWav;
    e.target.classList.add('recording');
  } else {
    state.mediaRecorder.stop();
    state.isRecordingWav = false;
    e.target.textContent = I18N[state.lang].btnWav;
    e.target.classList.remove('recording');
  }
});

document.getElementById('btnExportMidi').addEventListener('click', () => {
  const allEvents = state.tracks.flatMap((t) => t.events).sort((a, b) => a.time - b.time);
  if (!allEvents.length) return;

  const bytes = [
    0x4d, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x60
  ];
  const trackData = [];
  let lastTick = 0;

  allEvents.forEach((ev) => {
    const tick = Math.round((ev.time / 1000) * 192);
    const delta = Math.max(0, tick - lastTick);
    lastTick = tick;
    trackData.push(...encodeVarLen(delta), 0x90, ev.midi, 0x50);
    trackData.push(...encodeVarLen(96), 0x80, ev.midi, 0x00);
  });
  trackData.push(0x00, 0xff, 0x2f, 0x00);

  const len = trackData.length;
  bytes.push(
    0x4d, 0x54, 0x72, 0x6b,
    (len >> 24) & 0xff, (len >> 16) & 0xff, (len >> 8) & 0xff, len & 0xff,
    ...trackData
  );

  const blob = new Blob([new Uint8Array(bytes)], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'torus-tonnetz-melody.mid';
  a.click();
});

function encodeVarLen(value) {
  let buffer = value & 0x7f;
  const out = [];
  while ((value >>= 7)) {
    buffer <<= 8;
    buffer |= (value & 0x7f) | 0x80;
  }
  while (true) {
    out.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return out;
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

buildGrid();
resizeCanvas();
render();
