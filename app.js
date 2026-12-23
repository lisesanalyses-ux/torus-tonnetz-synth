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
    hint: 'Kvinty (→) · Velké tercie (↘) · Malé tercie (↗) | Klikněte a držte tón nebo přepněte do režimu akordů.',
    legendActive: 'Aktivní tón',
    legendMajor: 'Durový trojzvuk',
    legendMinor: 'Mollový trojzvuk',
    secInstrument: 'Nástroj, Stupnice & 432 Hz',
    lblInstrument: 'Zvukový rejstřík',
    instPad: 'Jemný relaxační syntezátor',
    instHarp: 'Harfa',
    instBowl: 'Tibetská mísa',
    instPiano: 'Elektrické piano',
    lblScale: 'Hudební stupnice',
    scaleChrom: 'Chromatická (všechny tóny)',
    scaleMajP: 'Durová pentatonika (C)',
    scaleMinP: 'Mollová pentatonika (A)',
    scaleLyd: 'Lydická (C)',
    lblReverb: 'Délka dozvuku (ozvěna)',
    lblArp: 'Arpeggiator (rozklad tónů)',
    secRelax: 'Relaxační melodie',
    lblMelody: 'Výběr melodie',
    melEvening: 'Večerní klid',
    melCalm: 'Klidné rozklady (Cmaj7 – Am7)',
    melMed: 'Meditativní kvinty',
    lblBpm: 'Tempo přehrávání',
    lblPlayMode: 'Režim hry',
    modeSingle: 'Jednotlivé tóny',
    modeChord: 'Celé harmonické akordy',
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
    btnRecLoop: '● Nahrát',
    btnSaveLoop: '■ Uložit',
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
    hint: 'Fifths (→) · Major Thirds (↘) · Minor Thirds (↗) | Click & hold a note or switch to Chord mode.',
    legendActive: 'Active Note',
    legendMajor: 'Major Triad',
    legendMinor: 'Minor Triad',
    secInstrument: 'Instrument, Scale & 432 Hz',
    lblInstrument: 'Sound Preset',
    instPad: 'Soft Ambient Pad Synth',
    instHarp: 'Harp',
    instBowl: 'Tibetan Singing Bowl',
    instPiano: 'Electric Piano',
    lblScale: 'Musical Scale',
    scaleChrom: 'Chromatic (All Notes)',
    scaleMajP: 'Major Pentatonic (C)',
    scaleMinP: 'Minor Pentatonic (A)',
    scaleLyd: 'Lydian (C)',
    lblReverb: 'Reverb Length (Echo)',
    lblArp: 'Arpeggiator (Note Spread)',
    secRelax: 'Relaxing Melody',
    lblMelody: 'Select Melody',
    melEvening: 'Evening Calm',
    melCalm: 'Calm Arpeggios (Cmaj7 – Am7)',
    melMed: 'Meditative Fifths',
    lblBpm: 'Playback Tempo',
    lblPlayMode: 'Play Mode',
    modeSingle: 'Single Notes',
    modeChord: 'Full Harmonic Chords',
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
    btnRecLoop: '● Record',
    btnSaveLoop: '■ Save',
    btnPlayLoop: '▶ Play',
    btnStopLoop: '■ Stop',
    btnClearLoops: 'Clear',
    btnWav: '● Record WAV',
    btnSaveWav: '■ Save WAV',
    btnMidi: 'Download MIDI',
    ready: 'Ready to play'
  }
};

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
  instrument: 'pad',
  playMode: 'single',
  scale: 'chromatic',
  tuning: 432,
  bpm: 68,
  reverb: 0.60,
  arpeggiator: false,
  rotX: 0.55,
  rotY: 0.35,
  rotationSensitivity: 0.0084,
  isPointerDown: false,
  heldNodeId: null,
  lastMouse: { x: 0, y: 0 },
  selectedNode: null,
  activeNodes: new Map(),
  heldVoices: new Map(),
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
let compressor = null;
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

  compressor = audioCtx.createDynamicsCompressor();
  compressor.threshold.value = -16;
  compressor.knee.value = 18;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.01;
  compressor.release.value = 0.25;

  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.8;

  reverbNode = audioCtx.createConvolver();
  reverbNode.buffer = createImpulseBuffer(3.2, 2.0);

  reverbGain = audioCtx.createGain();
  reverbGain.gain.value = state.reverb;

  destStream = audioCtx.createMediaStreamDestination();

  masterGain.connect(compressor);
  masterGain.connect(reverbNode);
  reverbNode.connect(reverbGain);
  reverbGain.connect(compressor);

  compressor.connect(audioCtx.destination);
  compressor.connect(destStream);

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
  const fifth = NOTE_NAMES[(pc + 7) % 12];
  if (state.lang === 'cs') {
    statusEl.textContent = `${rootName.toLowerCase()} moll (${rootName}–${minorThird}–${fifth})`;
  } else {
    statusEl.textContent = `${rootName} minor (${rootName}–${minorThird}–${fifth})`;
  }
}

function triggerSingleVoice(midi, velocity = 0.65, sustain = false) {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const now = audioCtx.currentTime;
  const freq = midiToFreq(midi);
  const voiceGain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';

  const oscs = [];

  if (state.instrument === 'pad') {
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const subOsc = audioCtx.createOscillator();
    const subGain = audioCtx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    subOsc.type = 'sine';

    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 1.0025, now);
    subOsc.frequency.setValueAtTime(freq * 0.5, now);

    subGain.gain.value = 0.25;
    filter.frequency.setValueAtTime(freq * 3.2, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 2.5);

    osc1.connect(filter);
    osc2.connect(filter);
    subOsc.connect(subGain);
    subGain.connect(filter);

    oscs.push(osc1, osc2, subOsc);

    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(velocity * 0.36, now + 0.08);
    if (!sustain) {
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    }
  } else if (state.instrument === 'harp') {
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    const octGain = audioCtx.createGain();
    octGain.gain.value = 0.22;

    filter.frequency.setValueAtTime(freq * 5, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.3, now + 1.8);

    osc1.connect(filter);
    osc2.connect(octGain);
    octGain.connect(filter);
    oscs.push(osc1, osc2);

    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(velocity * 0.48, now + 0.018);
    if (!sustain) {
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    }
  } else if (state.instrument === 'bowl') {
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const overGain = audioCtx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2.756, now);
    overGain.gain.value = 0.16;

    filter.frequency.value = 4000;
    osc1.connect(filter);
    osc2.connect(overGain);
    overGain.connect(filter);
    oscs.push(osc1, osc2);

    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(velocity * 0.42, now + 0.18);
    if (!sustain) {
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
    }
  } else {
    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    filter.frequency.setValueAtTime(freq * 3.8, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 1.6);

    osc1.connect(filter);
    oscs.push(osc1);

    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(velocity * 0.46, now + 0.015);
    if (!sustain) {
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
    }
  }

  filter.connect(voiceGain);
  voiceGain.connect(masterGain);

  oscs.forEach((o) => {
    o.start(now);
    if (!sustain) o.stop(now + 4.6);
  });

  return { oscs, voiceGain };
}

function releaseHeldVoices() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  state.heldVoices.forEach((voices) => {
    voices.forEach(({ oscs, voiceGain }) => {
      try {
        voiceGain.gain.cancelScheduledValues(now);
        voiceGain.gain.setValueAtTime(Math.max(0.001, voiceGain.gain.value), now);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
        oscs.forEach((o) => o.stop(now + 1.5));
      } catch (e) {}
    });
  });
  state.heldVoices.clear();
}

function playNodeSound(node, velocity = 0.65, sustain = false) {
  if (!node) return;
  const notesToPlay = state.playMode === 'chord'
    ? [node.midi, node.midi + 3, node.midi + 7]
    : [node.midi];

  if (state.arpeggiator) {
    const arpSteps = state.playMode === 'chord' ? [0, 3, 7, 12] : [0, 7, 12];
    arpSteps.forEach((step, idx) => {
      setTimeout(() => {
        triggerSingleVoice(node.midi + step, velocity * 0.85, false);
        state.activeNodes.set(node.id, Date.now());
      }, idx * 150);
    });
  } else {
    const createdVoices = notesToPlay.map((m) => triggerSingleVoice(m, velocity, sustain));
    if (sustain) {
      releaseHeldVoices();
      state.heldVoices.set(node.id, createdVoices);
    }
  }

  state.selectedNode = node;
  state.activeNodes.set(node.id, Date.now());
  updateChordStatus();
  state.ripples.push({ x: node.screenX, y: node.screenY, r: 8, alpha: 0.9 });

  if (state.isRecordingLoop) {
    notesToPlay.forEach((m) => {
      state.currentEvents.push({
        midi: m,
        nodeId: node.id,
        time: performance.now() - state.loopStartTime
      });
    });
  }
}

function playMidiNote(midi, velocity = 0.65) {
  const matchingNode = state.nodes.find((n) => n.midi === midi) || state.nodes.find((n) => n.pitchClass === midi % 12);
  if (matchingNode) {
    playNodeSound(matchingNode, velocity, false);
  } else {
    triggerSingleVoice(midi, velocity, false);
  }
}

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
            playMidiNote(note, velocity / 127);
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

  state.triangles = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const a = gridMap[r][c];
      const b = gridMap[r][c + 1];
      const d = gridMap[r + 1][c];
      const e = gridMap[r + 1][c + 1];

      state.triangles.push({ type: 'major', nodes: [a, b, d] });
      state.triangles.push({ type: 'minor', nodes: [b, d, e] });
    }
  }
}

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    canvas.width = rect.width;
    canvas.height = rect.height;
  }
}

window.addEventListener('resize', resizeCanvas);

function drawHexagon(x, y, radius, fill, stroke, lineWidth = 1.2) {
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
  const wrapper = canvas.parentElement;
  if (canvas.width !== wrapper.clientWidth || canvas.height !== wrapper.clientHeight) {
    resizeCanvas();
  }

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
    rip.r += 1.5;
    rip.alpha *= 0.95;
  });

  if (state.view === '2d') {
    const maxHexByWidth = (canvas.width - 16) / (9.2 * Math.sqrt(3));
    const maxHexByHeight = (canvas.height - 16) / 7.8;
    const hexR = Math.max(16, Math.min(maxHexByWidth, maxHexByHeight, 42));
    const hexW = Math.sqrt(3) * hexR;
    const hexH = 1.5 * hexR;

    const totalGridW = 8 * hexW;
    const totalGridH = 4 * hexH;
    const startX = (canvas.width - totalGridW) / 2;
    const startY = (canvas.height - totalGridH) / 2;

    state.nodes.forEach((node) => {
      node.screenX = startX + (node.col + node.row * 0.5) * hexW;
      node.screenY = startY + node.row * hexH;
      node.z = 0;
    });

    state.nodes.forEach((node) => {
      drawHexagon(node.screenX, node.screenY, hexR, 'rgba(15, 23, 42, 0.45)', 'rgba(51, 65, 85, 0.75)', 1.15);
    });

    state.triangles.forEach((tri) => {
      const cx = (tri.nodes[0].screenX + tri.nodes[1].screenX + tri.nodes[2].screenX) / 3;
      const cy = (tri.nodes[0].screenY + tri.nodes[1].screenY + tri.nodes[2].screenY) / 3;

      const isHighlighted = state.selectedNode && tri.nodes.some((n) => n.id === state.selectedNode.id);
      const radius = hexR * 0.25;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);

      if (tri.type === 'major') {
        ctx.strokeStyle = isHighlighted ? '#fbbf24' : 'rgba(217, 155, 38, 0.6)';
        ctx.fillStyle = isHighlighted ? 'rgba(251, 191, 36, 0.25)' : 'transparent';
      } else {
        ctx.strokeStyle = isHighlighted ? '#a78bfa' : 'rgba(139, 92, 246, 0.6)';
        ctx.fillStyle = isHighlighted ? 'rgba(167, 139, 250, 0.25)' : 'transparent';
      }
      ctx.lineWidth = isHighlighted ? 2.2 : 1.3;
      ctx.fill();
      ctx.stroke();
    });

    state.nodes.forEach((node) => {
      const isHeld = state.heldVoices.has(node.id);
      const isPlaying = isHeld || now - (state.activeNodes.get(node.id) || 0) < 480;
      const isSelected = state.selectedNode && state.selectedNode.id === node.id;
      const inScale = allowedPitches.includes(node.pitchClass);

      if (isPlaying || isSelected) {
        ctx.beginPath();
        ctx.arc(node.screenX, node.screenY, hexR * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      ctx.fillStyle = isPlaying || isSelected ? '#38bdf8' : inScale ? '#e2e8f0' : '#475569';
      ctx.font = `600 ${Math.max(10, Math.round(hexR * 0.38))}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.name, node.screenX, node.screenY);
    });
  } else {
    const R = Math.min(canvas.width, canvas.height) * 0.28;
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

    state.triangles.forEach((tri) => {
      const isHighlighted = state.selectedNode && tri.nodes.some((n) => n.id === state.selectedNode.id);
      ctx.beginPath();
      ctx.moveTo(tri.nodes[0].screenX, tri.nodes[0].screenY);
      ctx.lineTo(tri.nodes[1].screenX, tri.nodes[1].screenY);
      ctx.lineTo(tri.nodes[2].screenX, tri.nodes[2].screenY);
      ctx.closePath();
      ctx.strokeStyle = isHighlighted
        ? tri.type === 'major' ? 'rgba(251, 191, 36, 0.75)' : 'rgba(167, 139, 250, 0.75)'
        : 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = isHighlighted ? 1.8 : 0.9;
      ctx.stroke();
    });

    projected.sort((a, b) => b.node.z - a.node.z);

    projected.forEach(({ node, scale }) => {
      const radius = 21 * scale;
      const isHeld = state.heldVoices.has(node.id);
      const isActive = isHeld || now - (state.activeNodes.get(node.id) || 0) < 480;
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
      ctx.textBaseline = 'middle';
      ctx.fillText(node.name, node.screenX, node.screenY);
    });
  }

  requestAnimationFrame(render);
}

function findClosestNode(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const mx = clientX - rect.left;
  const my = clientY - rect.top;
  let closest = null;
  let bestDist = 36;
  state.nodes.forEach((node) => {
    const d = Math.hypot(node.screenX - mx, node.screenY - my);
    if (d < bestDist) {
      bestDist = d;
      closest = node;
    }
  });
  return closest;
}

canvas.addEventListener('pointerdown', (e) => {
  state.isPointerDown = true;
  state.lastMouse = { x: e.clientX, y: e.clientY };

  const node = findClosestNode(e.clientX, e.clientY);
  if (node) {
    state.heldNodeId = node.id;
    playNodeSound(node, 0.65, true);
  }
});

window.addEventListener('pointermove', (e) => {
  if (!state.isPointerDown) return;
  const dx = e.clientX - state.lastMouse.x;
  const dy = e.clientY - state.lastMouse.y;

  if (state.view === '3d') {
    state.rotY += dx * state.rotationSensitivity;
    state.rotX += dy * state.rotationSensitivity;
  } else {
    const node = findClosestNode(e.clientX, e.clientY);
    if (node && node.id !== state.heldNodeId) {
      state.heldNodeId = node.id;
      playNodeSound(node, 0.62, true);
    }
  }
  state.lastMouse = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointerup', () => {
  if (state.isPointerDown) {
    state.isPointerDown = false;
    state.heldNodeId = null;
    releaseHeldVoices();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  const node = state.nodes.find((n) => n.keyLabel.toLowerCase() === key);
  if (node) playNodeSound(node, 0.65, false);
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

document.getElementById('playModeSelect').addEventListener('change', (e) => {
  state.playMode = e.target.value;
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

const MELODY_PATHS = {
  evening: ['1-0', '0-1', '1-2', '0-4', '2-4', '2-5', '1-5', '1-1'],
  calm: ['2-1', '2-5', '2-2', '2-6', '3-0', '3-1', '2-1', '2-3'],
  meditation: ['2-1', '2-2', '2-3', '2-4', '2-5', '2-4', '2-3', '2-2']
};

let melodyIndex = 0;
function playMelodyStep() {
  const path = MELODY_PATHS[document.getElementById('melodySelect').value];
  const nodeId = path[melodyIndex % path.length];
  const node = state.nodes.find((n) => n.id === nodeId);
  if (node) playNodeSound(node, 0.58, false);
  melodyIndex++;
}

function restartMelodyTimer() {
  if (state.melodyTimer) clearInterval(state.melodyTimer);
  const intervalMs = Math.round(60000 / state.bpm);
  state.melodyTimer = setInterval(playMelodyStep, intervalMs);
}

document.getElementById('btnPlayMelody').addEventListener('click', () => {
  if (state.melodyTimer) return;
  melodyIndex = 0;
  playMelodyStep();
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
          if (!tr.muted && state.isPlayingLoops) {
            const node = state.nodes.find((n) => n.id === ev.nodeId);
            if (node) playNodeSound(node, 0.55, false);
            else triggerSingleVoice(ev.midi, 0.55, false);
          }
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
