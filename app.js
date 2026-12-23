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
    subtitle: 'Harmonická tónová síť · Hvězdné patterny · 3D Toroid',
    midiOff: 'MIDI: Nepřipojeno', midiOn: 'MIDI: Připojeno',
    viewGrid: '🎹 Tonnetz Síť', view3d: '◎ 3D Toroid',
    legendActive: 'Aktivní tón', legendMajor: 'Durový trojzvuk',
    legendMinor: 'Mollový trojzvuk', legendStar: 'Harmonická hvězda',
    hint: 'Kvinty (→) · Velké tercie (↘) · Malé tercie (↗) | Každý tón a pattern postupně skládá 6-cípou hvězdu harmonií.',
    secPatterns: 'Harmonizační patterny', lblMelody: 'Výběr patternu',
    patStar: 'Harmonizace do šesticípé hvězdy',
    patMirror: 'Zrcadlový pattern (Osa D–As)',
    patEvening: 'Večerní klid (Relaxační rozklad)',
    lblBpm: 'Tempo přehrávání', btnPlay: '▶ Spustit pattern', btnStop: '■ Zastavit',
    lblPlayMode: 'Režim harmonizace při hře',
    modeStar: 'Hvězdná harmonie (Tón + 6-cípý obrazec)',
    modeChord: 'Harmonický trojzvuk (Dur / Moll)',
    modeSingle: 'Jednotlivé tóny (s vykreslením stopy)',
    lblTrail: 'Uchovávat vykreslenou hvězdu v síti',
    btnClearStar: 'Vymazat vykreslený obrazec',
    secInstrument: 'Zvuk, Ladění 432 Hz & Kulisy', lblInstrument: 'Zvukový rejstřík',
    instPad: 'Jemný relaxační syntezátor', instHarp: 'Harfa',
    instBowl: 'Tibetská mísa', instPiano: 'Elektrické piano',
    lblReverb: 'Dozvuk (Ozvěna)', lblTuning: 'Ladění komorního A',
    tun432: '432 Hz (Relaxační)', tun440: '440 Hz (Standardní)',
    lblDrone: 'Podkladový meditační dron (D2)',
    lblRain: 'Déšť', lblSea: 'Šumění moře',
    secLooper: 'Looper & Export', btnRecLoop: '● Nahrát', btnSaveLoop: '■ Uložit',
    btnPlayLoop: '▶ Přehrát', btnStopLoop: '■ Zastavit', btnClearLoops: 'Smazat',
    btnWav: '● Záznam WAV', btnSaveWav: '■ Uložit WAV', btnMidi: 'Stáhnout MIDI',
    ready: 'Hrajte na síť nebo spusťte pattern pro harmonizaci do hvězdy'
  },
  en: {
    subtitle: 'Harmonic Tone Lattice · Star Patterns · 3D Toroid',
    midiOff: 'MIDI: Disconnected', midiOn: 'MIDI: Connected',
    viewGrid: '🎹 Tonnetz Grid', view3d: '◎ 3D Toroid',
    legendActive: 'Active Note', legendMajor: 'Major Triad',
    legendMinor: 'Minor Triad', legendStar: 'Harmonic Star',
    hint: 'Fifths (→) · Major Thirds (↘) · Minor Thirds (↗) | Every note & pattern weaves a 6-pointed star of harmonies.',
    secPatterns: 'Harmonizing Patterns', lblMelody: 'Select Pattern',
    patStar: 'Harmonize into Six-Pointed Star',
    patMirror: 'Mirror Pattern (D–Ab Axis)',
    patEvening: 'Evening Calm (Relaxing Arpeggio)',
    lblBpm: 'Playback Tempo', btnPlay: '▶ Start Pattern', btnStop: '■ Stop',
    lblPlayMode: 'Harmonization Mode',
    modeStar: 'Star Harmony (Note + 6-Pointed Pattern)',
    modeChord: 'Harmonic Triad (Major / Minor)',
    modeSingle: 'Single Notes (with Pattern Trail)',
    lblTrail: 'Keep woven star pattern on grid',
    btnClearStar: 'Clear Woven Pattern',
    secInstrument: 'Sound, 432 Hz Tuning & Ambience', lblInstrument: 'Sound Preset',
    instPad: 'Soft Ambient Pad Synth', instHarp: 'Harp',
    instBowl: 'Tibetan Singing Bowl', instPiano: 'Electric Piano',
    lblReverb: 'Reverb (Echo)', lblTuning: 'Concert A Tuning',
    tun432: '432 Hz (Relaxing)', tun440: '440 Hz (Standard)',
    lblDrone: 'Background Meditation Drone (D2)',
    lblRain: 'Rain', lblSea: 'Ocean Waves',
    secLooper: 'Looper & Export', btnRecLoop: '● Record', btnSaveLoop: '■ Save',
    btnPlayLoop: '▶ Play', btnStopLoop: '■ Stop', btnClearLoops: 'Clear',
    btnWav: '● Record WAV', btnSaveWav: '■ Save WAV', btnMidi: 'Download MIDI',
    ready: 'Play the lattice or run a pattern to harmonize into a star'
  }
};

const state = {
  lang: 'cs', midiConnected: false, view: 'grid', instrument: 'pad', playMode: 'star',
  keepTrail: true, tuning: 432, bpm: 64, reverb: 0.6,
  rotX: 0.55, rotY: 0.35, rotSens: 0.0084, isDown: false, heldId: null,
  lastMouse: { x: 0, y: 0 }, selNode: null, starNeighbors: [],
  wovenNodes: new Set(), wovenEdges: [],
  active: new Map(), heldVoices: new Map(), ripples: [], nodes: [], triangles: [],
  melodyTimer: null, isRecLoop: false, loopStart: 0, curEvents: [],
  tracks: [], loopTimers: [], isPlayingLoops: false, isRecWav: false,
  recorder: null, wavChunks: []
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

function getSixStarNeighbors(node) {
  // 6 sousednich uzlu v sestiuhlenikove Tonnetz siti tvori kolem stredu pravidelnou sesticípou hvezdu
  const offsets = [
    [-1, 0], [-1, 1],
    [0, -1], [0, 1],
    [1, -1], [1, 0]
  ];
  const found = [];
  offsets.forEach(([dr, dc]) => {
    const nb = state.nodes.find((x) => x.row === node.row + dr && x.col === node.col + dc);
    if (nb) found.push(nb);
  });
  return found;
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
  if (!state.selNode) { el.textContent = I18N[state.lang].ready; return; }
  const n = state.selNode;
  const m3 = NOTE_NAMES[(n.pc + 3) % 12], p5 = NOTE_NAMES[(n.pc + 7) % 12];
  const starCount = state.wovenNodes.size;
  if (state.lang === 'cs') {
    el.textContent = `${n.name.toLowerCase()} moll (${n.name}–${m3}–${p5}) · Harmonizováno uzlů: ${starCount}`;
  } else {
    el.textContent = `${n.name} minor (${n.name}–${m3}–${p5}) · Harmonized nodes: ${starCount}`;
  }
}

function triggerVoice(midi, vel = 0.65, sustain = false) {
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
    flt.frequency.setValueAtTime(freq * 3.2, now);
    flt.frequency.exponentialRampToValueAtTime(freq * 1.1, now + 2.5);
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
    flt.frequency.exponentialRampToValueAtTime(freq * 1.2, now + 1.6);
    o1.connect(flt); oscs.push(o1);
  }

  vGain.gain.setValueAtTime(0.0001, now);
  vGain.gain.linearRampToValueAtTime(vel * 0.38, now + (state.instrument === 'bowl' ? 0.16 : 0.04));
  const dur = state.instrument === 'bowl' ? 4.2 : 2.6;
  if (!sustain) vGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  flt.connect(vGain); vGain.connect(masterGain);
  oscs.forEach((o) => { o.start(now); if (!sustain) o.stop(now + dur + 0.1); });
  return { oscs, vGain };
}

function releaseHeld() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  state.heldVoices.forEach((vs) => vs.forEach(({ oscs, vGain }) => {
    try {
      vGain.gain.cancelScheduledValues(now);
      vGain.gain.setValueAtTime(Math.max(0.001, vGain.gain.value), now);
      vGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      oscs.forEach((o) => o.stop(now + 1.3));
    } catch (e) {}
  }));
  state.heldVoices.clear();
}

function playNode(node, vel = 0.65, sustain = false) {
  if (!node) return;
  const neighbors = getSixStarNeighbors(node);
  state.starNeighbors = neighbors;

  if (!state.keepTrail) {
    state.wovenNodes.clear();
    state.wovenEdges = [];
  }

  if (state.selNode && state.selNode.id !== node.id) {
    state.wovenEdges.push({ from: state.selNode.id, to: node.id, color: 'rgba(244,63,94,0.75)' });
  }
  state.wovenNodes.add(node.id);

  let notes = [node.midi];
  if (state.playMode === 'chord') {
    notes = [node.midi, node.midi + 3, node.midi + 7];
  } else if (state.playMode === 'star') {
    notes = [node.midi, node.midi + 4, node.midi + 7];
    neighbors.forEach((nb) => {
      state.wovenNodes.add(nb.id);
      state.wovenEdges.push({ from: node.id, to: nb.id, color: 'rgba(56,189,248,0.42)' });
    });
  }

  if (state.wovenEdges.length > 90) {
    state.wovenEdges = state.wovenEdges.slice(-90);
  }

  const voices = notes.map((m) => triggerVoice(m, vel, sustain));
  if (sustain) { releaseHeld(); state.heldVoices.set(node.id, voices); }

  state.selNode = node;
  state.active.set(node.id, Date.now());
  updateStatus();
  state.ripples.push({ x: node.screenX, y: node.screenY, r: 8, a: 0.9 });

  if (state.isRecLoop) {
    notes.forEach((m) => state.curEvents.push({ midi: m, id: node.id, time: performance.now() - state.loopStart }));
  }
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
          if (n) playNode(n, m.data[2] / 127, false);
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

function render() {
  const w = canvas.parentElement;
  if (canvas.width !== w.clientWidth || canvas.height !== w.clientHeight) resize();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const now = Date.now(), cx = canvas.width / 2, cy = canvas.height / 2;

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
      const isWoven = state.wovenNodes.has(n.id);
      drawHex(
        n.screenX, n.screenY, hexR,
        isWoven ? 'rgba(56,189,248,0.12)' : 'rgba(15,23,42,0.45)',
        isWoven ? 'rgba(56,189,248,0.65)' : 'rgba(51,65,85,0.75)',
        isWoven ? 1.5 : 1.15
      );
    });

    // 2. Zlate a fialove trojzvukove krouzky
    state.triangles.forEach((tri) => {
      const tx = (tri.nodes[0].screenX + tri.nodes[1].screenX + tri.nodes[2].screenX) / 3;
      const ty = (tri.nodes[0].screenY + tri.nodes[1].screenY + tri.nodes[2].screenY) / 3;
      const isHi = state.selNode && tri.nodes.some((n) => n.id === state.selNode.id);
      ctx.beginPath(); ctx.arc(tx, ty, hexR * 0.24, 0, Math.PI * 2);
      ctx.strokeStyle = tri.type === 'major'
        ? (isHi ? '#fbbf24' : 'rgba(217,155,38,0.55)')
        : (isHi ? '#a78bfa' : 'rgba(139,92,246,0.55)');
      ctx.fillStyle = isHi ? (tri.type === 'major' ? 'rgba(251,191,36,0.25)' : 'rgba(167,139,250,0.25)') : 'transparent';
      ctx.lineWidth = isHi ? 2.1 : 1.2;
      ctx.fill(); ctx.stroke();
    });

    // 3. Vykresleni harmonizovanych linii (sesticipe hvezdy v siti)
    state.wovenEdges.forEach((edge) => {
      const a = state.nodes.find((x) => x.id === edge.from);
      const b = state.nodes.find((x) => x.id === edge.to);
      if (a && b) {
        ctx.beginPath();
        ctx.moveTo(a.screenX, a.screenY);
        ctx.lineTo(b.screenX, b.screenY);
        ctx.strokeStyle = edge.color;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    });

    // 4. Aktualni 6-cipa hvezda kolem aktivniho tonu
    if (state.selNode && state.starNeighbors.length >= 6) {
      const s = state.starNeighbors;
      // Dva prekryte trojuhelniky tvori sesticípou hvezdu kolem aktivniho tonu
      const tri1 = [s[0], s[3], s[4]];
      const tri2 = [s[1], s[2], s[5]];
      [tri1, tri2].forEach((pts, idx) => {
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.screenX, p.screenY) : ctx.lineTo(p.screenX, p.screenY));
        ctx.closePath();
        ctx.strokeStyle = idx === 0 ? 'rgba(251,191,36,0.85)' : 'rgba(56,189,248,0.85)';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }

    // 5. Zvukove vlny
    state.ripples = state.ripples.filter((r) => r.a > 0.02);
    state.ripples.forEach((r) => {
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(56,189,248,${r.a})`; ctx.lineWidth = 2; ctx.stroke();
      r.r += 1.5; r.a *= 0.95;
    });

    // 6. Popisky tonu
    state.nodes.forEach((n) => {
      const isSel = state.selNode && state.selNode.id === n.id;
      const isAct = state.heldVoices.has(n.id) || now - (state.active.get(n.id) || 0) < 480;
      const isNb = state.starNeighbors.some((x) => x.id === n.id);

      if (isSel || isAct) {
        ctx.beginPath(); ctx.arc(n.screenX, n.screenY, hexR * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56,189,248,0.25)'; ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8; ctx.stroke();
      } else if (isNb) {
        ctx.beginPath(); ctx.arc(n.screenX, n.screenY, hexR * 0.36, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(244,63,94,0.75)'; ctx.lineWidth = 1.3; ctx.stroke();
      }

      ctx.fillStyle = isSel || isAct ? '#38bdf8' : isNb ? '#fda4af' : '#e2e8f0';
      ctx.font = `600 ${Math.max(10, Math.round(hexR * 0.38))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n.name, n.screenX, n.screenY);
    });
  } else {
    // 3D Toroid s harmonizovanymi liniemi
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

    state.wovenEdges.forEach((edge) => {
      const a = state.nodes.find((x) => x.id === edge.from);
      const b = state.nodes.find((x) => x.id === edge.to);
      if (a && b) {
        ctx.beginPath(); ctx.moveTo(a.screenX, a.screenY); ctx.lineTo(b.screenX, b.screenY);
        ctx.strokeStyle = edge.color; ctx.lineWidth = 1.8; ctx.stroke();
      }
    });

    proj.sort((a, b) => b.n.z - a.n.z).forEach(({ n, sc }) => {
      const isSel = state.selNode && state.selNode.id === n.id;
      const isWoven = state.wovenNodes.has(n.id);
      ctx.beginPath(); ctx.arc(n.screenX, n.screenY, 21 * sc, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? '#0284c7' : isWoven ? '#1e3a8a' : '#1e293b'; ctx.fill();
      ctx.lineWidth = isSel ? 2.4 : 1.4;
      ctx.strokeStyle = isSel ? '#7dd3fc' : isWoven ? '#f43f5e' : '#38bdf8'; ctx.stroke();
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
  state.isDown = true; state.lastMouse = { x: e.clientX, y: e.clientY };
  const n = closestNode(e.clientX, e.clientY);
  if (n) { state.heldId = n.id; playNode(n, 0.65, true); }
};

window.onpointermove = (e) => {
  if (!state.isDown) return;
  if (state.view === '3d') {
    state.rotY += (e.clientX - state.lastMouse.x) * state.rotSens;
    state.rotX += (e.clientY - state.lastMouse.y) * state.rotSens;
  } else {
    const n = closestNode(e.clientX, e.clientY);
    if (n && n.id !== state.heldId) { state.heldId = n.id; playNode(n, 0.62, true); }
  }
  state.lastMouse = { x: e.clientX, y: e.clientY };
};

window.onpointerup = () => { if (state.isDown) { state.isDown = false; state.heldId = null; releaseHeld(); } };
window.onkeydown = (e) => {
  if (!e.repeat) {
    const n = state.nodes.find((x) => x.key === e.key.toLowerCase());
    if (n) playNode(n, 0.65, false);
  }
};

$('btnViewGrid').onclick = () => { state.view = 'grid'; $('btnViewGrid').classList.add('active'); $('btnView3D').classList.remove('active'); };
$('btnView3D').onclick = () => { state.view = '3d'; $('btnView3D').classList.add('active'); $('btnViewGrid').classList.remove('active'); };
$('playModeSelect').onchange = (e) => state.playMode = e.target.value;
$('keepTrailToggle').onchange = (e) => state.keepTrail = e.target.checked;
$('btnClearStar').onclick = () => { state.wovenNodes.clear(); state.wovenEdges = []; state.selNode = null; state.starNeighbors = []; updateStatus(); };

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

// Harmonizacni patterny, ktere postupne skládaji 6-cipou hvezdu kolem stredu site
const PATTERNS = {
  starBuild: ['2-3', '1-3', '1-4', '2-4', '3-3', '3-2', '2-2', '2-3'], // Sesticipe obejiti stredu D (2-3)
  mirrorAxis: ['2-3', '2-4', '2-2', '1-4', '3-2', '0-5', '4-1', '2-3'], // Zrcadleni pres osu D-As
  evening: ['1-0', '0-1', '1-2', '0-4', '2-4', '2-5', '1-5', '1-1']
};

let melIdx = 0;
function startMel() {
  if (state.melodyTimer) clearInterval(state.melodyTimer);
  const p = PATTERNS[$('melodySelect').value];
  const step = () => {
    const n = state.nodes.find((x) => x.id === p[melIdx % p.length]);
    if (n) playNode(n, 0.58, false);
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
    state.isRecLoop = true; state.loopStart = performance.now(); state.curEvents = [];
    $('btnRecLoop').textContent = I18N[state.lang].btnSaveLoop; $('btnRecLoop').classList.add('recording');
  } else {
    state.isRecLoop = false; $('btnRecLoop').textContent = I18N[state.lang].btnRecLoop; $('btnRecLoop').classList.remove('recording');
    if (state.curEvents.length) {
      state.tracks.push({ id: state.tracks.length + 1, events: [...state.curEvents], dur: Math.max(1500, performance.now() - state.loopStart), muted: false });
      renderTracks(); $('btnPlayLoop').disabled = false; $('btnClearLoops').disabled = false; $('btnExportMidi').disabled = false;
    }
  }
};

function renderTracks() {
  $('tracksList').innerHTML = '';
  state.tracks.forEach((tr) => {
    const d = document.createElement('div'); d.className = 'track-item';
    d.innerHTML = `<span>#${tr.id} (${tr.events.length} notes)</span>`;
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = tr.muted ? 'Mute' : 'On';
    b.onclick = () => { tr.muted = !tr.muted; renderTracks(); };
    d.appendChild(b); $('tracksList').appendChild(d);
  });
}

$('btnPlayLoop').onclick = () => {
  if (state.isPlayingLoops) {
    state.loopTimers.forEach(clearInterval); state.loopTimers = []; state.isPlayingLoops = false;
    $('btnPlayLoop').textContent = I18N[state.lang].btnPlayLoop; return;
  }
  state.isPlayingLoops = true; $('btnPlayLoop').textContent = I18N[state.lang].btnStopLoop;
  state.tracks.forEach((tr) => {
    const run = () => !tr.muted && tr.events.forEach((ev) => setTimeout(() => {
      if (state.isPlayingLoops && !tr.muted) {
        const n = state.nodes.find((x) => x.id === ev.id);
        if (n) playNode(n, 0.55, false);
      }
    }, ev.time));
    run(); state.loopTimers.push(setInterval(run, tr.dur));
  });
};

$('btnClearLoops').onclick = () => {
  state.loopTimers.forEach(clearInterval); state.loopTimers = []; state.tracks = []; state.isPlayingLoops = false;
  renderTracks(); $('btnPlayLoop').disabled = true; $('btnClearLoops').disabled = true; $('btnExportMidi').disabled = true;
};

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
  const evs = state.tracks.flatMap((t) => t.events).sort((a, b) => a.time - b.time);
  if (!evs.length) return;
  const td = [];
  let last = 0;
  evs.forEach((ev) => {
    const t = Math.round((ev.time / 1000) * 192);
    const dt = Math.max(0, t - last);
    td.push(...encodeVlq(dt), 0x90, ev.midi, 0x50, ...encodeVlq(96), 0x80, ev.midi, 0x00);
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
  a.download = 'torus-tonnetz-pattern.mid';
  a.click();
};

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

buildGrid();
resize();
render();
