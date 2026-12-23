const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'B', 'H'];
const STAR_RING = [
  { index: 0, pc: 2, midi: 62, ring: 'inner', side: 'axis', key: '1' },
  { index: 1, pc: 9, midi: 57, ring: 'outer', side: 'sharp', key: '2' },
  { index: 2, pc: 4, midi: 64, ring: 'inner', side: 'sharp', key: '3' },
  { index: 3, pc: 11, midi: 59, ring: 'outer', side: 'sharp', key: '4' },
  { index: 4, pc: 6, midi: 66, ring: 'inner', side: 'sharp', key: '5' },
  { index: 5, pc: 1, midi: 61, ring: 'outer', side: 'sharp', key: '6' },
  { index: 6, pc: 8, midi: 56, ring: 'inner', side: 'axis', key: '7' },
  { index: 7, pc: 3, midi: 63, ring: 'outer', side: 'flat', key: '8' },
  { index: 8, pc: 10, midi: 58, ring: 'inner', side: 'flat', key: '9' },
  { index: 9, pc: 5, midi: 65, ring: 'outer', side: 'flat', key: '0' },
  { index: 10, pc: 0, midi: 60, ring: 'inner', side: 'flat', key: 'q' },
  { index: 11, pc: 7, midi: 67, ring: 'outer', side: 'flat', key: 'w' }
];

const I18N = {
  cs: {
    subtitle: 'Šesticípá hvězda harmonií · Osa D–As · 3D Toroid',
    midiOff: 'MIDI: Nepřipojeno', midiOn: 'MIDI: Připojeno',
    viewStar: '✡ Hvězda (2D)', view3d: '◎ Toroid (3D)',
    legendFifths: 'Kvinty (♯)', legendFourths: 'Kvarty (♭)',
    legendAxis: 'Zrcadlová osa D–As', legendMirror: 'Zrcadlové dvojče',
    hint: 'Svislá osa D–As zrcadlí durové akordy (zlatá strana) na jejich mollová dvojčata (modrá strana).',
    secGeometry: 'Geometrie & Zrcadlení', lblPlayMode: 'Režim hry',
    modeSingle: 'Jednotlivé tóny', modeChord: 'Trojzvuk (Dur / Moll podle strany)',
    modeMirror: 'Zrcadlový dvojzvuk (Tón + protějšek)',
    lblLines: 'Zobrazit kvintové a kvartové linie',
    lblMirror: 'Zvýraznit zrcadlové dvojče přes osu D–As',
    secRelax: 'Relaxační melodie', lblMelody: 'Výběr sekvence',
    melStar: 'Putování po hvězdě', melMirror: 'Zrcadlová symetrie D – As',
    melEvening: 'Večerní klid', lblBpm: 'Tempo přehrávání',
    btnPlay: '▶ Přehrát', btnStop: '■ Zastavit',
    secInstrument: 'Zvuk, Ladění 432 Hz & Kulisy', lblInstrument: 'Zvukový rejstřík',
    instPad: 'Jemný relaxační syntezátor', instHarp: 'Harfa',
    instBowl: 'Tibetská mísa', instPiano: 'Elektrické piano',
    lblReverb: 'Dozvuk (Ozvěna)', lblTuning: 'Ladění komorního A',
    tun432: '432 Hz (Relaxační)', tun440: '440 Hz (Standardní)',
    lblDrone: 'Podkladový meditační dron (D2 / Óm)',
    lblRain: 'Déšť', lblSea: 'Šumění moře',
    secLooper: 'Looper & Export', btnRecLoop: '● Nahrát', btnSaveLoop: '■ Uložit',
    btnPlayLoop: '▶ Přehrát', btnStopLoop: '■ Zastavit', btnClearLoops: 'Smazat',
    btnWav: '● Záznam WAV', btnSaveWav: '■ Uložit WAV', btnMidi: 'Stáhnout MIDI',
    ready: 'Klikněte na libovolný tón hvězdy nebo toroidu'
  },
  en: {
    subtitle: 'Six-Pointed Star of Harmonies · D–Ab Axis · 3D Toroid',
    midiOff: 'MIDI: Disconnected', midiOn: 'MIDI: Connected',
    viewStar: '✡ Star (2D)', view3d: '◎ Toroid (3D)',
    legendFifths: 'Fifths (♯)', legendFourths: 'Fourths (♭)',
    legendAxis: 'Mirror Axis D–Ab', legendMirror: 'Mirror Twin',
    hint: 'The vertical D–Ab axis mirrors Major chords (gold side) onto their Minor twins (blue side).',
    secGeometry: 'Geometry & Mirroring', lblPlayMode: 'Play Mode',
    modeSingle: 'Single Notes', modeChord: 'Triad (Major / Minor by side)',
    modeMirror: 'Mirror Dyad (Note + Twin)',
    lblLines: 'Show Fifths & Fourths lines',
    lblMirror: 'Highlight mirror twin across D–Ab axis',
    secRelax: 'Relaxing Melody', lblMelody: 'Select Sequence',
    melStar: 'Star Journey', melMirror: 'D – Ab Mirror Symmetry',
    melEvening: 'Evening Calm', lblBpm: 'Playback Tempo',
    btnPlay: '▶ Play', btnStop: '■ Stop',
    secInstrument: 'Sound, 432 Hz Tuning & Ambience', lblInstrument: 'Sound Preset',
    instPad: 'Soft Ambient Pad Synth', instHarp: 'Harp',
    instBowl: 'Tibetan Singing Bowl', instPiano: 'Electric Piano',
    lblReverb: 'Reverb (Echo)', lblTuning: 'Concert A Tuning',
    tun432: '432 Hz (Relaxing)', tun440: '440 Hz (Standard)',
    lblDrone: 'Background Meditation Drone (D2 / Om)',
    lblRain: 'Rain', lblSea: 'Ocean Waves',
    secLooper: 'Looper & Export', btnRecLoop: '● Record', btnSaveLoop: '■ Save',
    btnPlayLoop: '▶ Play', btnStopLoop: '■ Stop', btnClearLoops: 'Clear',
    btnWav: '● Record WAV', btnSaveWav: '■ Save WAV', btnMidi: 'Download MIDI',
    ready: 'Click any note on the star or toroid'
  }
};

const state = {
  lang: 'cs', midiConnected: false, view: 'star', instrument: 'pad', playMode: 'chord',
  showLines: true, showMirror: true, tuning: 432, bpm: 64, reverb: 0.6,
  rotX: 0.55, rotY: 0.35, rotSens: 0.0084, isDown: false, heldIdx: null,
  lastMouse: { x: 0, y: 0 }, selNode: null, mirNode: null,
  active: new Map(), heldVoices: new Map(), ripples: [], nodes: [],
  melodyTimer: null, isRecLoop: false, loopStart: 0, curEvents: [],
  tracks: [], loopTimers: [], isPlayingLoops: false, isRecWav: false,
  recorder: null, wavChunks: []
};

let audioCtx, masterGain, compressor, reverbNode, reverbGain, destStream, droneOsc;
const ambient = {};
const $ = (id) => document.getElementById(id);

function buildNodes() {
  state.nodes = STAR_RING.map((item) => ({
    ...item,
    name: item.pc === 8 ? 'As' : NOTE_NAMES[item.pc],
    mirrorPc: (4 - item.pc + 12) % 12,
    screenX: 0, screenY: 0, z: 0
  }));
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
  const n = state.selNode, m = state.mirNode, isFlat = n.side === 'flat';
  const t1 = NOTE_NAMES[(n.pc + (isFlat ? 3 : 4)) % 12], f1 = NOTE_NAMES[(n.pc + 7) % 12];
  if (state.lang === 'cs') {
    const c1 = isFlat ? `${n.name.toLowerCase()} moll (${n.name}–${t1}–${f1})` : `${n.name} dur (${n.name}–${t1}–${f1})`;
    const c2 = m && m.pc !== n.pc ? ` ↔ Zrcadlo: ${isFlat ? `${m.name} dur` : `${m.name.toLowerCase()} moll`}` : ' (Osa symetrie D–As)';
    el.textContent = c1 + c2;
  } else {
    const c1 = isFlat ? `${n.name} Minor (${n.name}–${t1}–${f1})` : `${n.name} Major (${n.name}–${t1}–${f1})`;
    const c2 = m && m.pc !== n.pc ? ` ↔ Mirror: ${isFlat ? `${m.name} Major` : `${m.name} Minor`}` : ' (D–Ab Axis)';
    el.textContent = c1 + c2;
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
  vGain.gain.linearRampToValueAtTime(vel * 0.4, now + (state.instrument === 'bowl' ? 0.16 : 0.04));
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
  const mir = state.nodes.find((n) => n.pc === node.mirrorPc);
  let notes = [node.midi];
  if (state.playMode === 'chord') notes = [node.midi, node.midi + (node.side === 'flat' ? 3 : 4), node.midi + 7];
  else if (state.playMode === 'mirror' && mir) notes = mir.midi === node.midi ? [node.midi, node.midi + 7] : [node.midi, mir.midi];

  const voices = notes.map((m) => triggerVoice(m, vel, sustain));
  if (sustain) { releaseHeld(); state.heldVoices.set(node.index, voices); }

  state.selNode = node; state.mirNode = mir || null;
  state.active.set(node.index, Date.now());
  if (mir && state.showMirror) state.active.set(mir.index, Date.now());
  updateStatus();
  state.ripples.push({ x: node.screenX, y: node.screenY, r: 10, a: 0.9, c: node.side === 'flat' ? '56,189,248' : '251,191,36' });

  if (state.isRecLoop) {
    notes.forEach((m) => state.curEvents.push({ midi: m, idx: node.index, time: performance.now() - state.loopStart }));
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

function drawHex(x, y, rad, fill, stroke, lw = 1.4) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    i === 0 ? ctx.moveTo(x + rad * Math.cos(a), y + rad * Math.sin(a)) : ctx.lineTo(x + rad * Math.cos(a), y + rad * Math.sin(a));
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
}

function drawPath(indices, color, lw = 2.2) {
  ctx.beginPath();
  indices.forEach((idx, i) => {
    const n = state.nodes[idx];
    i === 0 ? ctx.moveTo(n.screenX, n.screenY) : ctx.lineTo(n.screenX, n.screenY);
  });
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke();
}

function render() {
  const w = canvas.parentElement;
  if (canvas.width !== w.clientWidth || canvas.height !== w.clientHeight) resize();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const now = Date.now(), cx = canvas.width / 2, cy = canvas.height / 2;

  if (state.view === 'star') {
    const baseR = Math.min(canvas.width, canvas.height) * 0.21;
    const hexR = Math.max(16, baseR * 0.34);
    drawHex(cx, cy, baseR * 0.72, 'rgba(15,23,42,0.6)', 'rgba(148,163,184,0.35)', 1.5);

    state.nodes.forEach((n) => {
      const a = -Math.PI / 2 + (n.index * Math.PI) / 6;
      const r = n.ring === 'inner' ? baseR * 1.15 : baseR * 1.92;
      n.screenX = cx + r * Math.cos(a); n.screenY = cy + r * Math.sin(a); n.z = 0;
    });

    drawPath([1, 5, 9, 1], 'rgba(251,191,36,0.22)', 1.3);
    drawPath([3, 7, 11, 3], 'rgba(56,189,248,0.22)', 1.3);

    if (state.showLines) {
      drawPath([0, 1, 2, 3, 4, 5, 6], 'rgba(251,191,36,0.68)', 2.2);
      drawPath([0, 11, 10, 9, 8, 7, 6], 'rgba(56,189,248,0.68)', 2.2);
    }

    ctx.save(); ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(state.nodes[0].screenX, state.nodes[0].screenY - hexR * 1.2);
    ctx.lineTo(state.nodes[6].screenX, state.nodes[6].screenY + hexR * 1.2);
    ctx.strokeStyle = 'rgba(244,63,94,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();

    if (state.showMirror && state.selNode && state.mirNode && state.selNode.index !== state.mirNode.index) {
      ctx.beginPath();
      ctx.moveTo(state.selNode.screenX, state.selNode.screenY);
      ctx.lineTo(state.mirNode.screenX, state.mirNode.screenY);
      ctx.strokeStyle = 'rgba(192,132,252,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();

    state.ripples = state.ripples.filter((r) => r.a > 0.02);
    state.ripples.forEach((r) => {
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${r.c},${r.a})`; ctx.lineWidth = 2; ctx.stroke();
      r.r += 1.6; r.a *= 0.95;
    });

    state.nodes.forEach((n) => {
      const isSel = state.selNode && state.selNode.index === n.index;
      const isMir = state.showMirror && state.mirNode && state.mirNode.index === n.index && !isSel;
      const isAct = state.heldVoices.has(n.index) || now - (state.active.get(n.index) || 0) < 480;
      let fill = '#111827', stroke = n.side === 'axis' ? '#f43f5e' : n.side === 'sharp' ? '#fbbf24' : '#38bdf8';
      if (isSel || isAct) fill = n.side === 'flat' ? 'rgba(56,189,248,0.35)' : 'rgba(251,191,36,0.35)';
      else if (isMir) { fill = 'rgba(192,132,252,0.28)'; stroke = '#c084fc'; }

      drawHex(n.screenX, n.screenY, hexR, fill, stroke, isSel || isMir ? 2.4 : 1.5);
      ctx.fillStyle = '#f8fafc'; ctx.font = `700 ${Math.max(12, Math.round(hexR * 0.55))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n.name, n.screenX, n.screenY);
    });
  } else {
    const R = Math.min(canvas.width, canvas.height) * 0.28, r = R * 0.48;
    const proj = state.nodes.map((n) => {
      const u = (n.index / 12) * Math.PI * 2, v = (n.ring === 'inner' ? 0 : Math.PI) + u * 2;
      const x = (R + r * Math.cos(v)) * Math.cos(u), y = (R + r * Math.cos(v)) * Math.sin(u), z = r * Math.sin(v);
      const y1 = y * Math.cos(state.rotX) - z * Math.sin(state.rotX), z1 = y * Math.sin(state.rotX) + z * Math.cos(state.rotX);
      const x2 = x * Math.cos(state.rotY) + z1 * Math.sin(state.rotY), z2 = -x * Math.sin(state.rotY) + z1 * Math.cos(state.rotY);
      const sc = 560 / (560 + z2 + R);
      n.screenX = cx + x2 * sc; n.screenY = cy + y1 * sc; n.z = z2;
      return { n, sc };
    });

    if (state.showLines) {
      drawPath([0, 1, 2, 3, 4, 5, 6], 'rgba(251,191,36,0.68)', 2);
      drawPath([0, 11, 10, 9, 8, 7, 6], 'rgba(56,189,248,0.68)', 2);
    }

    proj.sort((a, b) => b.n.z - a.n.z).forEach(({ n, sc }) => {
      const isSel = state.selNode && state.selNode.index === n.index;
      const isMir = state.showMirror && state.mirNode && state.mirNode.index === n.index && !isSel;
      const isAct = now - (state.active.get(n.index) || 0) < 480;
      ctx.beginPath(); ctx.arc(n.screenX, n.screenY, 22 * sc, 0, Math.PI * 2);
      ctx.fillStyle = isSel || isAct ? '#0284c7' : isMir ? '#7e22ce' : '#1e293b'; ctx.fill();
      ctx.lineWidth = isSel || isMir ? 2.4 : 1.5;
      ctx.strokeStyle = n.side === 'axis' ? '#f43f5e' : n.side === 'sharp' ? '#fbbf24' : '#38bdf8'; ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.font = `bold ${Math.max(10, Math.round(12 * sc))}px system-ui`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n.name, n.screenX, n.screenY);
    });
  }
  requestAnimationFrame(render);
}

function closestNode(x, y) {
  const rect = canvas.getBoundingClientRect();
  let best = null, minD = 38;
  state.nodes.forEach((n) => {
    const d = Math.hypot(n.screenX - (x - rect.left), n.screenY - (y - rect.top));
    if (d < minD) { minD = d; best = n; }
  });
  return best;
}

canvas.onpointerdown = (e) => {
  state.isDown = true; state.lastMouse = { x: e.clientX, y: e.clientY };
  const n = closestNode(e.clientX, e.clientY);
  if (n) { state.heldIdx = n.index; playNode(n, 0.65, true); }
};

window.onpointermove = (e) => {
  if (!state.isDown) return;
  if (state.view === '3d') {
    state.rotY += (e.clientX - state.lastMouse.x) * state.rotSens;
    state.rotX += (e.clientY - state.lastMouse.y) * state.rotSens;
  } else {
    const n = closestNode(e.clientX, e.clientY);
    if (n && n.index !== state.heldIdx) { state.heldIdx = n.index; playNode(n, 0.62, true); }
  }
  state.lastMouse = { x: e.clientX, y: e.clientY };
};

window.onpointerup = () => { if (state.isDown) { state.isDown = false; state.heldIdx = null; releaseHeld(); } };
window.onkeydown = (e) => { if (!e.repeat) { const n = state.nodes.find((x) => x.key === e.key.toLowerCase()); if (n) playNode(n, 0.65, false); } };

$('btnViewStar').onclick = (e) => { state.view = 'star'; e.target.classList.add('active'); $('btnView3D').classList.remove('active'); };
$('btnView3D').onclick = (e) => { state.view = '3d'; e.target.classList.add('active'); $('btnViewStar').classList.remove('active'); };
$('playModeSelect').onchange = (e) => state.playMode = e.target.value;
$('showLinesToggle').onchange = (e) => state.showLines = e.target.checked;
$('showMirrorToggle').onchange = (e) => state.showMirror = e.target.checked;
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

const PATHS = { star: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], mirror: [1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 0, 6], evening: [10, 11, 1, 2, 10, 9, 8, 0] };
let melIdx = 0;
function startMel() {
  if (state.melodyTimer) clearInterval(state.melodyTimer);
  const p = PATHS[$('melodySelect').value];
  const step = () => { playNode(state.nodes[p[melIdx % p.length]], 0.58, false); melIdx++; };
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
    const run = () => !tr.muted && tr.events.forEach((ev) => setTimeout(() => state.isPlayingLoops && !tr.muted && playNode(state.nodes[ev.idx], 0.55, false), ev.time));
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

$('btnExportMidi').onclick = () => {
  const evs = state.tracks.flatMap((t) => t.events).sort((a, b) => a.time - b.time);
  if (!evs.length) return;
  const vlq = (v) => { let b = v & 0x7f, o = []; while ((v >>= 7)) { b <<= 8; b |= (v & 0x7f) | 0x80; } while (true) { o.push(b & 0xff); if (b & 0x80) b >>= 8; else break; } return o; };
  const td = []; let last = 0;
  evs.forEach((ev) => { const t = Math.round((ev.time / 1000) * 192); td.push(...vlq(Math.max(0, t - last)), 0x90, ev.midi, 0x50, ...vlq(96), 0x80, ev.midi, 0x00); last = t; });
  td.push(0x00, 0xff, 0x2f, 0x00);
  const bytes = [0x4d,0x54,0x68,0x64,0,0,0,6,0,0,0,1,0,0x60,0x4d,0x54,0x72,0x6b,(td.length>>24)&255,(td.length>>16)&255,(td.length>>8)&255,td.length&255,...td];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'audio/midi' }));
  a.download = 'torus-tonnetz-star.mid'; a.click();
};

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
buildNodes();
resize();
render();
