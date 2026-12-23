const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'];

const STAR_RING = [
  { index: 0,  pc: 2,  midi: 62, ring: 'inner', side: 'axis',  key: '1' },
  { index: 1,  pc: 9,  midi: 57, ring: 'outer', side: 'sharp', key: '2' },
  { index: 2,  pc: 4,  midi: 64, ring: 'inner', side: 'sharp', key: '3' },
  { index: 3,  pc: 11, midi: 59, ring: 'outer', side: 'sharp', key: '4' },
  { index: 4,  pc: 6,  midi: 66, ring: 'inner', side: 'sharp', key: '5' },
  { index: 5,  pc: 1,  midi: 61, ring: 'outer', side: 'sharp', key: '6' },
  { index: 6,  pc: 8,  midi: 56, ring: 'inner', side: 'axis',  key: '7' },
  { index: 7,  pc: 3,  midi: 63, ring: 'outer', side: 'flat',  key: '8' },
  { index: 8,  pc: 10, midi: 58, ring: 'inner', side: 'flat',  key: '9' },
  { index: 9,  pc: 5,  midi: 65, ring: 'outer', side: 'flat',  key: '0' },
  { index: 10, pc: 0,  midi: 60, ring: 'inner', side: 'flat',  key: 'q' },
  { index: 11, pc: 7,  midi: 67, ring: 'outer', side: 'flat',  key: 'w' }
];

const I18N = {
  cs: {
    subtitle: 'Šesticípá hvězda harmonií · Osa D–As · 3D Toroid',
    midiOff: 'MIDI: Nepřipojeno',
    midiOn: 'MIDI: Připojeno',
    viewStar: '✡ Hvězda (2D)',
    view3d: '◎ Toroid (3D)',
    legendFifths: 'Kvinty (♯)',
    legendFourths: 'Kvarty (♭)',
    legendAxis: 'Zrcadlová osa D–As',
    legendMirror: 'Zrcadlové dvojče',
    hint: 'Svislá osa D–As zrcadlí durové akordy (zlatá strana) na jejich mollová dvojčata (modrá strana).',
    secGeometry: 'Geometrie & Zrcadlení',
    lblPlayMode: 'Režim hry',
    modeSingle: 'Jednotlivé tóny',
    modeChord: 'Trojzvuk (Dur / Moll podle strany)',
    modeMirror: 'Zrcadlový dvojzvuk (Tón + protějšek)',
    lblLines: 'Zobrazit kvintové a kvartové linie',
    lblMirror: 'Zvýraznit zrcadlové dvojče přes osu D–As',
    secRelax: 'Relaxační melodie',
    lblMelody: 'Výběr sekvence',
    melStar: 'Putování po hvězdě (Kvinty & Kvarty)',
    melMirror: 'Zrcadlová symetrie D – As',
    melEvening: 'Večerní klid',
    lblBpm: 'Tempo přehrávání',
    btnPlay: '▶ Přehrát',
    btnStop: '■ Zastavit',
    secInstrument: 'Zvuk, Ladění 432 Hz & Kulisy',
    lblInstrument: 'Zvukový rejstřík',
    instPad: 'Jemný relaxační syntezátor',
    instHarp: 'Harfa',
    instBowl: 'Tibetská mísa',
    instPiano: 'Elektrické piano',
    lblReverb: 'Dozvuk (Ozvěna)',
    lblTuning: 'Ladění komorního A',
    tun432: '432 Hz (Relaxační)',
    tun440: '440 Hz (Standardní)',
    lblDrone: 'Podkladový meditační dron (D2 / Óm)',
    lblRain: 'Déšť',
    lblSea: 'Šumění moře',
    secLooper: 'Looper & Export',
    btnRecLoop: '● Nahrát',
    btnSaveLoop: '■ Uložit',
    btnPlayLoop: '▶ Přehrát',
    btnStopLoop: '■ Zastavit',
    btnClearLoops: 'Smazat',
    btnWav: '● Záznam WAV',
    btnSaveWav: '■ Uložit WAV',
    btnMidi: 'Stáhnout MIDI',
    ready: 'Klikněte na libovolný tón hvězdy nebo toroidu'
  },
  en: {
    subtitle: 'Six-Pointed Star of Harmonies · D–Ab Axis · 3D Toroid',
    midiOff: 'MIDI: Disconnected',
    midiOn: 'MIDI: Connected',
    viewStar: '✡ Star (2D)',
    view3d: '◎ Toroid (3D)',
    legendFifths: 'Fifths (♯)',
    legendFourths: 'Fourths (♭)',
    legendAxis: 'Mirror Axis D–Ab',
    legendMirror: 'Mirror Twin',
    hint: 'The vertical D–Ab axis mirrors Major chords (gold side) onto their Minor twins (blue side).',
    secGeometry: 'Geometry & Mirroring',
    lblPlayMode: 'Play Mode',
    modeSingle: 'Single Notes',
    modeChord: 'Triad (Major / Minor by side)',
    modeMirror: 'Mirror Dyad (Note + Twin)',
    lblLines: 'Show Fifths & Fourths lines',
    lblMirror: 'Highlight mirror twin across D–Ab axis',
    secRelax: 'Relaxing Melody',
    lblMelody: 'Select Sequence',
    melStar: 'Star Journey (Fifths & Fourths)',
    melMirror: 'D – Ab Mirror Symmetry',
    melEvening: 'Evening Calm',
    lblBpm: 'Playback Tempo',
    btnPlay: '▶ Play',
    btnStop: '■ Stop',
    secInstrument: 'Sound, 432 Hz Tuning & Ambience',
    lblInstrument: 'Sound Preset',
    instPad: 'Soft Ambient Pad Synth',
    instHarp: 'Harp',
    instBowl: 'Tibetan Singing Bowl',
    instPiano: 'Electric Piano',
    lblReverb: 'Reverb (Echo)',
    lblTuning: 'Concert A Tuning',
    tun432: '432 Hz (Relaxing)',
    tun440: '440 Hz (Standard)',
    lblDrone: 'Background Meditation Drone (D2 / Om)',
    lblRain: 'Rain',
    lblSea: 'Ocean Waves',
    secLooper: 'Looper & Export',
    btnRecLoop: '● Record',
    btnSaveLoop: '■ Save',
    btnPlayLoop: '▶ Play',
    btnStopLoop: '■ Stop',
    btnClearLoops: 'Clear',
    btnWav: '● Record WAV',
    btnSaveWav: '■ Save WAV',
    btnMidi: 'Download MIDI',
    ready: 'Click any note on the star or toroid'
  }
};

const state = {
  lang: 'cs',
  midiConnected: false,
  view: 'star',
  instrument: 'pad',
  playMode: 'chord',
  showLines: true,
  showMirror: true,
  tuning: 432,
  bpm: 64,
  reverb: 0.60,
  rotX: 0.55,
  rotY: 0.35,
  rotationSensitivity: 0.0084,
  isPointerDown: false,
  heldNodeIndex: null,
  lastMouse: { x: 0, y: 0 },
  selectedNode: null,
  mirrorNode: null,
  activeNodes: new Map(),
  heldVoices: new Map(),
  ripples: [],
  nodes: [],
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
  pulsePhase: 0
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

function getMirrorPitchClass(pc) {
  return (4 - pc + 12) % 12;
}

function buildNodes() {
  state.nodes = STAR_RING.map((item) => {
    const mirrorPc = getMirrorPitchClass(item.pc);
    return {
      ...item,
      name: item.pc === 8 ? 'As' : NOTE_NAMES[item.pc],
      mirrorPc,
      screenX: 0,
      screenY: 0,
      z: 0
    };
  });
}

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
  const n = state.selectedNode;
  const m = state.mirrorNode;
  const pc = n.pc;
  const mPc = m ? m.pc : pc;

  const isFlatSide = n.side === 'flat';
  const third = NOTE_NAMES[(pc + (isFlatSide ? 3 : 4)) % 12];
  const fifth = NOTE_NAMES[(pc + 7) % 12];

  const mThird = NOTE_NAMES[(mPc + (isFlatSide ? 4 : 3)) % 12];
  const mFifth = NOTE_NAMES[(mPc + 7) % 12];

  if (state.lang === 'cs') {
    const chordLabel = isFlatSide
      ? `${n.name.toLowerCase()} moll (${n.name}–${third}–${fifth})`
      : `${n.name} dur (${n.name}–${third}–${fifth})`;
    const mirrorLabel = m && m.pc !== n.pc
      ? ` ↔ Zrcadlo: ${isFlatSide ? `${m.name} dur (${m.name}–${mThird}–${mFifth})` : `${m.name.toLowerCase()} moll (${m.name}–${mThird}–${mFifth})`}`
      : ' (Na ose symetrie D–As)';
    statusEl.textContent = chordLabel + mirrorLabel;
  } else {
    const chordLabel = isFlatSide
      ? `${n.name} Minor (${n.name}–${third}–${fifth})`
      : `${n.name} Major (${n.name}–${third}–${fifth})`;
    const mirrorLabel = m && m.pc !== n.pc
      ? ` ↔ Mirror: ${isFlatSide ? `${m.name} Major` : `${m.name} Minor`}`
      : ' (On D–Ab Symmetry Axis)';
    statusEl.textContent = chordLabel + mirrorLabel;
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

    subGain.gain.value = 0.24;
    filter.frequency.setValueAtTime(freq * 3.2, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 2.5);

    osc1.connect(filter);
    osc2.connect(filter);
    subOsc.connect(subGain);
    subGain.connect(filter);
    oscs.push(osc1, osc2, subOsc);

    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(velocity * 0.35, now + 0.08);
    if (!sustain) voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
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
    voiceGain.gain.linearRampToValueAtTime(velocity * 0.46, now + 0.018);
    if (!sustain) voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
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
    if (!sustain) voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
  } else {
    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    filter.frequency.setValueAtTime(freq * 3.8, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 1.6);
    osc1.connect(filter);
    oscs.push(osc1);

    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(velocity * 0.45, now + 0.015);
    if (!sustain) voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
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
  const mirrorNode = state.nodes.find((n) => n.pc === node.mirrorPc);
  let notesToPlay = [node.midi];

  if (state.playMode === 'chord') {
    const thirdInterval = node.side === 'flat' ? 3 : 4;
    notesToPlay = [node.midi, node.midi + thirdInterval, node.midi + 7];
  } else if (state.playMode === 'mirror' && mirrorNode) {
    notesToPlay = mirrorNode.midi === node.midi ? [node.midi, node.midi + 7] : [node.midi, mirrorNode.midi];
  }

  const createdVoices = notesToPlay.map((m) => triggerSingleVoice(m, velocity, sustain));
  if (sustain) {
    releaseHeldVoices();
    state.heldVoices.set(node.index, createdVoices);
  }

  state.selectedNode = node;
  state.mirrorNode = mirrorNode || null;
  state.activeNodes.set(node.index, Date.now());
  if (mirrorNode && state.showMirror) {
    state.activeNodes.set(mirrorNode.index, Date.now());
  }

  updateChordStatus();
  state.ripples.push({
    x: node.screenX,
    y: node.screenY,
    r: 10,
    alpha: 0.9,
    color: node.side === 'flat' ? '56, 189, 248' : '251, 191, 36'
  });

  if (state.isRecordingLoop) {
    notesToPlay.forEach((m) => {
      state.currentEvents.push({
        midi: m,
        nodeIndex: node.index,
        time: performance.now() - state.loopStartTime
      });
    });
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
            const match = state.nodes.find((n) => n.pc === note % 12);
            if (match) playNodeSound(match, velocity / 127, false);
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

  ['rain', 'sea'].forEach((type) => {
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = audioCtx.createBiquadFilter();
    if (type === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.6;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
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

function drawHexagon(x, y, radius, fill, stroke, lineWidth = 1.4) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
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
  state.pulsePhase += 0.03;

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  if (state.view === 'star') {
    const baseR = Math.min(canvas.width, canvas.height) * 0.21;
    const innerR = baseR * 1.15;
    const outerR = baseR * 1.92;
    const nodeHexR = Math.max(16, baseR * 0.34);

    drawHexagon(cx, cy, baseR * 0.72, 'rgba(15, 23, 42, 0.6)', 'rgba(148, 163, 184, 0.35)', 1.5);

    state.nodes.forEach((node) => {
      const angle = -Math.PI / 2 + (node.index * Math.PI) / 6;
      const r = node.ring === 'inner' ? innerR : outerR;
      node.screenX = cx + r * Math.cos(angle);
      node.screenY = cy + r * Math.sin(angle);
      node.z = 0;
    });

    const drawTriangleByIndices = (indices, stroke) => {
      ctx.beginPath();
      indices.forEach((idx, i) => {
        const n = state.nodes[idx];
        if (i === 0) ctx.moveTo(n.screenX, n.screenY);
        else ctx.lineTo(n.screenX, n.screenY);
      });
      ctx.closePath();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    };
    drawTriangleByIndices([1, 5, 9], 'rgba(251, 191, 36, 0.22)');
    drawTriangleByIndices([3, 7, 11], 'rgba(56, 189, 248, 0.22)');

    if (state.showLines) {
      ctx.beginPath();
      [0, 1, 2, 3, 4, 5, 6].forEach((idx, i) => {
        const n = state.nodes[idx];
        if (i === 0) ctx.moveTo(n.screenX, n.screenY);
        else ctx.lineTo(n.screenX, n.screenY);
      });
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.beginPath();
      [0, 11, 10, 9, 8, 7, 6].forEach((idx, i) => {
        const n = state.nodes[idx];
        if (i === 0) ctx.moveTo(n.screenX, n.screenY);
        else ctx.lineTo(n.screenX, n.screenY);
      });
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }

    const topAxis = state.nodes[0];
    const botAxis = state.nodes[6];
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(topAxis.screenX, topAxis.screenY - nodeHexR * 1.25);
    ctx.lineTo(botAxis.screenX, botAxis.screenY + nodeHexR * 1.25);
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    if (state.showMirror && state.selectedNode && state.mirrorNode && state.selectedNode.index !== state.mirrorNode.index) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(state.selectedNode.screenX, state.selectedNode.screenY);
      ctx.lineTo(state.mirrorNode.screenX, state.mirrorNode.screenY);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    state.ripples = state.ripples.filter((rip) => rip.alpha > 0.02);
    state.ripples.forEach((rip) => {
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rip.color}, ${rip.alpha})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      rip.r += 1.6;
      rip.alpha *= 0.95;
    });

    state.nodes.forEach((node) => {
      const isHeld = state.heldVoices.has(node.index);
      const isSelected = state.selectedNode && state.selectedNode.index === node.index;
      const isMirror = state.showMirror && state.mirrorNode && state.mirrorNode.index === node.index && !isSelected;
      const isPlaying = isHeld || now - (state.activeNodes.get(node.index) || 0) < 480;

      let fill = '#111827';
      let stroke = node.side === 'axis' ? '#f43f5e' : node.side === 'sharp' ? '#fbbf24' : '#38bdf8';

      if (isSelected || isPlaying) {
        fill = node.side === 'flat' ? 'rgba(56, 189, 248, 0.35)' : 'rgba(251, 191, 36, 0.35)';
      } else if (isMirror) {
        fill = 'rgba(192, 132, 252, 0.28)';
        stroke = '#c084fc';
      }

      drawHexagon(node.screenX, node.screenY, nodeHexR, fill, stroke, isSelected || isMirror ? 2.4 : 1.5);

      ctx.fillStyle = '#f8fafc';
      ctx.font = `700 ${Math.max(12, Math.round(nodeHexR * 0.55))}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.name, node.screenX, node.screenY);
    });
  } else {
    const R = Math.min(canvas.width, canvas.height) * 0.28;
    const r = R * 0.48;

    const projected = state.nodes.map((node) => {
      const u = (node.index / 12) * Math.PI * 2;
      const v = (node.ring === 'inner' ? 0 : Math.PI) + u * 2;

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

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let ringIdx = 0; ringIdx < 12; ringIdx++) {
      ctx.beginPath();
      const u = (ringIdx / 12) * Math.PI * 2;
      for (let step = 0; step <= 16; step++) {
        const v = (step / 16) * Math.PI * 2;
        const x = (R + r * Math.cos(v)) * Math.cos(u);
        const y = (R + r * Math.cos(v)) * Math.sin(u);
        const z = r * Math.sin(v);
        const y1 = y * Math.cos(state.rotX) - z * Math.sin(state.rotX);
        const z1 = y * Math.sin(state.rotX) + z * Math.cos(state.rotX);
        const x2 = x * Math.cos(state.rotY) + z1 * Math.sin(state.rotY);
        const z2 = -x * Math.sin(state.rotY) + z1 * Math.cos(state.rotY);
        const sc = 560 / (560 + z2 + R);
        const sx = cx + x2 * sc;
        const sy = cy + y1 * sc;
        if (step === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    if (state.showLines) {
      ctx.beginPath();
      [0, 1, 2, 3, 4, 5, 6].forEach((idx, i) => {
        const n = state.nodes[idx];
        if (i === 0) ctx.moveTo(n.screenX, n.screenY);
        else ctx.lineTo(n.screenX, n.screenY);
      });
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      [0, 11, 10, 9, 8, 7, 6].forEach((idx, i) => {
        const n = state.nodes[idx];
        if (i === 0) ctx.moveTo(n.screenX, n.screenY);
        else ctx.lineTo(n.screenX, n.screenY);
      });
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    projected.sort((a, b) => b.node.z - a.node.z);

    projected.forEach(({ node, scale }) => {
      const radius = 22 * scale;
      const isSelected = state.selectedNode && state.selectedNode.index === node.index;
      const isMirror = state.showMirror && state.mirrorNode && state.mirrorNode.index === node.index && !isSelected;
      const isPlaying = now - (state.activeNodes.get(node.index) || 0) < 480;

      ctx.beginPath();
      ctx.arc(node.screenX, node.screenY, radius, 0, Math.PI * 2);
      ctx.fillStyle = isSelected || isPlaying ? '#0284c7' : isMirror ? '#7e22ce' : '#1e293b';
      ctx.fill();
      ctx.lineWidth = isSelected || isMirror ? 2.4 : 1.5;
      ctx.strokeStyle = node.side === 'axis' ? '#f43f5e' : node.side === 'sharp' ? '#fbbf24' : '#38bdf8';
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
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
  let bestDist = 38;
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
    state.heldNodeIndex = node.index;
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
    if (node && node.index !== state.heldNodeIndex) {
      state.heldNodeIndex = node.index;
      playNodeSound(node, 0.62, true);
    }
  }
  state.lastMouse = { x: e.clientX, y: e.clientY };
});

window.addEventListener('pointerup', () => {
  if (state.isPointerDown) {
    state.isPointerDown = false;
    state.heldNodeIndex = null;
    releaseHeldVoices();
  }
});

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  const node = state.nodes.find((n) => n.key === key);
  if (node) playNodeSound(node, 0.65, false);
});

document.getElementById('btnViewStar').addEventListener('click', (e) => {
  state.view = 'star';
  e.target.classList.add('active');
  document.getElementById('btnView3D').classList.remove('active');
});

document.getElementById('btnView3D').addEventListener('click', (e) => {
  state.view = '3d';
  e.target.classList.add('active');
  document.getElementById('btnViewStar').classList.remove('active');
});

document.getElementById('playModeSelect').addEventListener('change', (e) => {
  state.playMode = e.target.value;
});

document.getElementById('showLinesToggle').addEventListener('change', (e) => {
  state.showLines = e.target.checked;
});

document.getElementById('showMirrorToggle').addEventListener('change', (e) => {
  state.showMirror = e.target.checked;
});

document.getElementById('instrumentSelect').addEventListener('change', (e) => {
  state.instrument = e.target.value;
});

document.getElementById('reverbSlider').addEventListener('input', (e) => {
  state.reverb = e.target.value / 100;
  document.getElementById('reverbVal').textContent = `${e.target.value} %`;
  if (reverbGain) reverbGain.gain.value = state.reverb;
});

document.getElementById('bpmSlider').addEventListener('input', (e) => {
  state.bpm = Number(e.target.value);
  document.getElementById('bpmVal').textContent = `${state.bpm} BPM`;
  if (state.melodyTimer) restartMelodyTimer();
});

document.getElementById('tuningSelect').addEventListener('change', (e) => {
  state.tuning = Number(e.target.value);
  if (droneOsc) droneOsc.frequency.value = midiToFreq(38);
});

document.getElementById('droneToggle').addEventListener('change', (e) => {
  initAudio();
  if (e.target.checked) {
    droneOsc = audioCtx.createOscillator();
    droneGain = audioCtx.createGain();
    droneOsc.type = 'sine';
    droneOsc.frequency.value = midiToFreq(38);
    droneGain.gain.value = 0.14;
    droneOsc.connect(droneGain);
    droneGain.connect(masterGain);
    droneOsc.start();
  } else if (droneOsc) {
    droneOsc.stop();
    droneOsc = null;
  }
});

['rain', 'sea'].forEach((type) => {
  document.getElementById(`${type}Slider`).addEventListener('input', (e) => {
    initAudio();
    const val = e.target.value / 100;
    document.getElementById(`${type}Val`).textContent = `${e.target.value} %`;
    if (ambientNodes[type]) ambientNodes[type].gain.value = val * 0.25;
  });
});

const MELODY_PATHS = {
  star: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  mirror: [1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 0, 6],
  evening: [10, 11, 1, 2, 10, 9, 8, 0]
};

let melodyIndex = 0;
function playMelodyStep() {
  const path = MELODY_PATHS[document.getElementById('melodySelect').value];
  const nodeIdx = path[melodyIndex % path.length];
  const node = state.nodes[nodeIdx];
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
            const node = state.nodes[ev.nodeIndex];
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
  a.download = 'torus-tonnetz-star.mid';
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

buildNodes();
resizeCanvas();
render();
