/* ==========================================================================
   PulseDeck — Music Player Application Logic
   Vanilla JS · Native HTML5 <audio> · Offline Stereo WAV Synth · Visualizer
   ========================================================================== */

(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // Feature Detection Fallbacks (Modern Web Guidance)
  // ------------------------------------------------------------------------
  if (!("switch" in HTMLInputElement.prototype)) {
    document.documentElement.classList.add("no-native-switch");
  }

  // ------------------------------------------------------------------------
  // Storage Keys & Built-in Track Definitions
  // ------------------------------------------------------------------------
  const STORAGE_KEYS = {
    theme: "pulsedeck-theme",
    volume: "pulsedeck-volume",
    autoplay: "pulsedeck-autoplay",
    favorites: "pulsedeck-favorites",
    youtube: "pulsedeck-youtube",
  };

  const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

  // MIDI note number to frequency (Hz)
  const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const BUILTIN_TRACKS = [
    {
      id: "midnight-velvet",
      title: "Midnight Velvet",
      artist: "Nayan Rao",
      genre: "Lo-Fi Chill",
      duration: 40,
      bpm: 80,
      cover: "assets/cover-midnight-velvet.svg",
      accent: "#f59e0b",
      accentRgb: "245, 158, 11",
      accentInk: "#111318",
      style: "lofi",
      chords: [
        [48, 55, 60, 63, 67, 70], // Cm9-ish
        [44, 51, 56, 60, 63, 67], // Abmaj7
        [41, 48, 53, 56, 60, 63], // Fm7
        [43, 50, 55, 59, 62, 65], // G7
      ],
      melody: [75, null, 72, 70, 67, null, 70, 72, 75, null, 77, 75, 72, null, 70, 67],
    },
    {
      id: "monsoon-rooftop",
      title: "Monsoon Rooftop",
      artist: "Aarav & Tara",
      genre: "Ambient Acoustic",
      duration: 38,
      bpm: 76,
      cover: "assets/cover-monsoon-rooftop.svg",
      accent: "#10b981",
      accentRgb: "16, 185, 129",
      accentInk: "#071410",
      style: "ambient",
      chords: [
        [50, 57, 62, 66, 69], // Dmaj
        [47, 54, 59, 62, 66], // Bm7
        [43, 50, 55, 59, 62], // Gmaj7
        [45, 52, 57, 61, 64], // A
      ],
      melody: [74, 78, 81, null, 78, 74, 71, null, 74, 76, 78, null, 76, 73, 69, null],
    },
    {
      id: "neon-highway",
      title: "Neon Highway",
      artist: "Kabir Sen",
      genre: "Synthwave",
      duration: 36,
      bpm: 108,
      cover: "assets/cover-neon-highway.svg",
      accent: "#fb7185",
      accentRgb: "251, 113, 133",
      accentInk: "#17060b",
      style: "synthwave",
      chords: [
        [45, 52, 57, 60, 64], // Am
        [41, 48, 53, 57, 60], // F
        [48, 55, 60, 64, 67], // C
        [43, 50, 55, 59, 62], // G
      ],
      melody: [69, 72, 76, 72, 74, 72, 69, null, 72, 76, 79, 76, 74, 71, 67, null],
    },
    {
      id: "golden-hour",
      title: "Golden Hour Drift",
      artist: "Meera Joshi",
      genre: "Sunset Jazz",
      duration: 42,
      bpm: 88,
      cover: "assets/cover-golden-hour.svg",
      accent: "#fb923c",
      accentRgb: "251, 146, 60",
      accentInk: "#180c04",
      style: "jazz",
      chords: [
        [41, 48, 53, 57, 60, 64], // Fmaj7
        [38, 45, 50, 53, 57, 60], // Dm7
        [43, 50, 55, 58, 62, 65], // Gm7
        [48, 52, 55, 58, 62, 64], // C9
      ],
      melody: [72, null, 74, 76, 77, null, 76, 72, 69, null, 72, 74, 76, null, 74, 70],
    },
    {
      id: "coastal-breeze",
      title: "Coastal Breeze",
      artist: "Dev Malhotra",
      genre: "Tropical Chill",
      duration: 36,
      bpm: 100,
      cover: "assets/cover-coastal-breeze.svg",
      accent: "#38bdf8",
      accentRgb: "56, 189, 248",
      accentInk: "#04141d",
      style: "tropical",
      chords: [
        [43, 50, 55, 59, 62], // G
        [40, 47, 52, 55, 59], // Em7
        [48, 55, 60, 64, 67], // C
        [50, 57, 62, 66, 69], // D
      ],
      melody: [79, 76, 74, 71, 74, null, 76, 79, 81, 79, 76, 74, 72, null, 74, 71],
    },
    {
      id: "starlit-piano",
      title: "Starlit Piano",
      artist: "Ananya Verma",
      genre: "Neoclassical",
      duration: 44,
      bpm: 68,
      cover: "assets/cover-starlit-piano.svg",
      accent: "#a78bfa",
      accentRgb: "167, 139, 250",
      accentInk: "#0e081f",
      style: "piano",
      chords: [
        [40, 47, 52, 55, 59], // Em
        [48, 55, 60, 64, 67], // C
        [43, 50, 55, 59, 62], // G
        [38, 45, 50, 54, 57], // D
      ],
      melody: [76, null, 74, 71, 67, null, 71, 74, 76, null, 79, 78, 74, null, 71, 69],
    },
    {
      id: "raag-horizon",
      title: "Raag Horizon",
      artist: "Rohan Kulkarni",
      genre: "Indo-Ambient",
      duration: 42,
      bpm: 82,
      cover: "assets/cover-raag-horizon.svg",
      accent: "#f97316",
      accentRgb: "249, 115, 22",
      accentInk: "#180a02",
      style: "indo",
      chords: [
        [50, 57, 62, 66, 69], // D major / Bhupali-Yaman color
        [45, 52, 57, 61, 64], // A
        [47, 54, 59, 62, 66], // Bm
        [50, 57, 62, 66, 71], // D6
      ],
      melody: [74, 76, 78, null, 81, 78, 76, 74, 78, null, 81, 83, 81, 78, 76, 74],
    },
    {
      id: "chai-and-vinyl",
      title: "Chai & Vinyl",
      artist: "Kavya Nair",
      genre: "Desi Lo-Fi",
      duration: 40,
      bpm: 74,
      cover: "assets/cover-chai-vinyl.svg",
      accent: "#f43f5e",
      accentRgb: "244, 63, 94",
      accentInk: "#18050b",
      style: "lofi",
      chords: [
        [45, 52, 57, 60, 64, 67], // Am9
        [41, 48, 53, 57, 60, 64], // Fmaj7
        [43, 50, 55, 59, 62, 67], // G6
        [40, 47, 52, 55, 59, 62], // Em7
      ],
      melody: [72, null, 76, 74, 72, null, 69, 72, 74, null, 76, 74, 71, null, 69, 67],
    },
    {
      id: "banaras-dusk",
      title: "Banaras Dusk",
      artist: "Siddharth Bose",
      genre: "Classical Chill",
      duration: 44,
      bpm: 70,
      cover: "assets/cover-banaras-dusk.svg",
      accent: "#c084fc",
      accentRgb: "192, 132, 252",
      accentInk: "#12061e",
      style: "indo",
      chords: [
        [48, 55, 60, 64, 67], // C
        [45, 52, 57, 60, 64], // Am
        [41, 48, 53, 57, 60], // F
        [43, 50, 55, 59, 62], // G
      ],
      melody: [76, 74, 72, null, 74, 76, 79, null, 81, 79, 76, null, 74, 72, 67, null],
    },
    {
      id: "jaipur-sunset",
      title: "Jaipur Sunset",
      artist: "Isha Rathore",
      genre: "Acoustic Folk",
      duration: 38,
      bpm: 92,
      cover: "assets/cover-jaipur-sunset.svg",
      accent: "#eab308",
      accentRgb: "234, 179, 8",
      accentInk: "#171202",
      style: "tropical",
      chords: [
        [45, 52, 57, 61, 64], // A
        [42, 49, 54, 57, 61], // F#m
        [38, 45, 50, 54, 57], // D
        [40, 47, 52, 56, 59], // E
      ],
      melody: [73, 76, 78, 81, 78, null, 76, 73, 74, 76, 78, 74, 73, null, 71, 69],
    },
    {
      id: "midnight-mumbai",
      title: "Midnight Mumbai",
      artist: "Vikram Desai",
      genre: "Electro Synth",
      duration: 36,
      bpm: 116,
      cover: "assets/cover-midnight-mumbai.svg",
      accent: "#06b6d4",
      accentRgb: "6, 182, 212",
      accentInk: "#021418",
      style: "synthwave",
      chords: [
        [40, 47, 52, 55, 59], // Em
        [48, 55, 60, 64, 67], // C
        [50, 57, 62, 66, 69], // D
        [47, 54, 59, 62, 66], // Bm
      ],
      melody: [76, 79, 83, 79, 78, 76, 74, null, 76, 79, 81, 79, 78, 74, 71, null],
    },
  ];

  // Verified official Bollywood YouTube embeds (streamed via youtube-nocookie.com)
  const BUILTIN_YOUTUBE_TRACKS = [
    {
      id: "yt-kesariya",
      videoId: "BddP6PYo2gs",
      title: "Kesariya",
      artist: "Arijit Singh · Brahmāstra",
      label: "Sony Music India",
      isCustom: false,
    },
    {
      id: "yt-tum-hi-ho",
      videoId: "IJq0yyWug1k",
      title: "Tum Hi Ho",
      artist: "Arijit Singh · Aashiqui 2",
      label: "T-Series",
      isCustom: false,
    },
    {
      id: "yt-apna-bana-le",
      videoId: "ElZfdgxSmz0",
      title: "Apna Bana Le",
      artist: "Arijit Singh · Bhediya",
      label: "Zee Music Company",
      isCustom: false,
    },
    {
      id: "yt-chaleya",
      videoId: "VAdGW7QDJiU",
      title: "Chaleya",
      artist: "Arijit Singh, Shilpa Rao · Jawan",
      label: "T-Series",
      isCustom: false,
    },
    {
      id: "yt-raataan-lambiyan",
      videoId: "gvyUuxdRdR4",
      title: "Raataan Lambiyan",
      artist: "Jubin Nautiyal, Asees Kaur · Shershaah",
      label: "Sony Music India",
      isCustom: false,
    },
    {
      id: "yt-ghungroo",
      videoId: "q76bMs-Kehg",
      title: "Ghungroo",
      artist: "Arijit Singh, Shilpa Rao · War",
      label: "YRF",
      isCustom: false,
    },
    {
      id: "yt-channa-mereya",
      videoId: "284Ov7ysmfA",
      title: "Channa Mereya",
      artist: "Arijit Singh · Ae Dil Hai Mushkil",
      label: "Sony Music India",
      isCustom: false,
    },
  ];

  // ------------------------------------------------------------------------
  // Offline Stereo WAV Synthesizer (Produces Real <audio> Blob URLs)
  // ------------------------------------------------------------------------
  const synthCache = new Map();

  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function encodeWavStereo(left, right, sampleRate) {
    const numFrames = left.length;
    const buffer = new ArrayBuffer(44 + numFrames * 4);
    const view = new DataView(buffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numFrames * 4, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 2, true); // Stereo
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 4, true);
    view.setUint16(32, 4, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numFrames * 4, true);

    let offset = 44;
    for (let i = 0; i < numFrames; i++) {
      const l = Math.max(-1, Math.min(1, left[i]));
      const r = Math.max(-1, Math.min(1, right[i]));
      view.setInt16(offset, l < 0 ? l * 0x8000 : l * 0x7fff, true);
      view.setInt16(offset + 2, r < 0 ? r * 0x8000 : r * 0x7fff, true);
      offset += 4;
    }

    return new Blob([buffer], { type: "audio/wav" });
  }

  function synthesizeTrack(track) {
    if (synthCache.has(track.id)) {
      return synthCache.get(track.id);
    }

    const sr = 22050;
    const totalSamples = Math.floor(track.duration * sr);
    const left = new Float32Array(totalSamples);
    const right = new Float32Array(totalSamples);

    const beatSec = 60 / track.bpm;
    const barSec = beatSec * 4;
    const stepSec = beatSec / 2;
    const totalBars = Math.ceil(track.duration / barSec);
    const rand = seededRandom(
      track.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
    );

    const addTone = (startSec, durSec, freq, amp, pan, wave = "epiano", attack = 0.02, release = 0.4) => {
      const start = Math.floor(startSec * sr);
      const len = Math.floor(durSec * sr);
      if (start >= totalSamples) return;
      const end = Math.min(totalSamples, start + len);
      const lGain = Math.cos((pan + 1) * Math.PI * 0.25) * amp;
      const rGain = Math.sin((pan + 1) * Math.PI * 0.25) * amp;
      const attSamples = Math.max(1, Math.floor(attack * sr));
      const relSamples = Math.max(1, Math.floor(release * sr));
      const w1 = (2 * Math.PI * freq) / sr;
      const cos1 = Math.cos(w1), sin1 = Math.sin(w1);
      const cos2 = Math.cos(w1 * 2), sin2 = Math.sin(w1 * 2);
      const cos3 = Math.cos(w1 * (wave === "bell" ? 2.756 : 3)), sin3 = Math.sin(w1 * (wave === "bell" ? 2.756 : 3));
      const cosD = Math.cos(w1 * 1.003), sinD = Math.sin(w1 * 1.003);

      let s1 = 0, c1 = 1;
      let s2 = 0, c2 = 1;
      let s3 = 0, c3 = 1;
      let sd = 0, cd = 1;
      let envDecay = 1;
      const decayRate =
        wave === "epiano" ? Math.exp(-1.15 / sr) :
        wave === "bass" ? Math.exp(-1.8 / sr) :
        wave === "pluck" ? Math.exp(-4.2 / sr) :
        wave === "synth" ? Math.exp(-2.1 / sr) :
        wave === "bell" ? Math.exp(-3.1 / sr) : 1;
      const h2DecayRate = Math.exp(-(wave === "pluck" ? 6.5 : wave === "bass" ? 4.5 : wave === "bell" ? 5.2 : 3.0) / sr);
      const h3DecayRate = Math.exp(-(wave === "pluck" ? 9.0 : 5.0) / sr);
      let h2Env = 1, h3Env = 1;
      let triPhase = 0;
      const triInc = freq / sr;

      for (let i = start; i < end; i++) {
        const idx = i - start;
        let env = envDecay;
        if (idx < attSamples) env *= idx / attSamples;
        const rem = end - i;
        if (rem < relSamples) env *= rem / relSamples;

        let s = 0;
        if (wave === "epiano") {
          s = s1 * 0.68 + s2 * 0.2 * h2Env + s3 * 0.08 * h3Env;
        } else if (wave === "pad") {
          s = 0.52 * s1 + 0.36 * sd + 0.12 * s2;
          const nd = sd * cosD + cd * sinD;
          cd = cd * cosD - sd * sinD;
          sd = nd;
        } else if (wave === "bass") {
          s = s1 * 0.78 + s2 * 0.22 * h2Env;
        } else if (wave === "pluck") {
          s = s1 * 0.65 + s2 * 0.25 * h2Env + s3 * 0.1 * h3Env;
        } else if (wave === "synth") {
          triPhase += triInc;
          if (triPhase >= 1) triPhase -= 1;
          const tri = 4 * Math.abs(triPhase - 0.5) - 1;
          s = 0.55 * tri + 0.45 * s1;
        } else if (wave === "bell") {
          s = s1 * 0.7 + s3 * 0.2 * h2Env;
        }

        const n1 = s1 * cos1 + c1 * sin1;
        c1 = c1 * cos1 - s1 * sin1;
        s1 = n1;
        const n2 = s2 * cos2 + c2 * sin2;
        c2 = c2 * cos2 - s2 * sin2;
        s2 = n2;
        if (wave === "epiano" || wave === "pluck" || wave === "bell") {
          const n3 = s3 * cos3 + c3 * sin3;
          c3 = c3 * cos3 - s3 * sin3;
          s3 = n3;
        }
        envDecay *= decayRate;
        h2Env *= h2DecayRate;
        h3Env *= h3DecayRate;

        const val = s * env;
        left[i] += val * lGain;
        right[i] += val * rGain;
      }
    };

    const addKick = (startSec, amp) => {
      const start = Math.floor(startSec * sr);
      const len = Math.floor(0.22 * sr);
      const end = Math.min(totalSamples, start + len);
      let phase = 0;
      for (let i = start; i < end; i++) {
        const t = (i - start) / sr;
        const freq = 46 + 98 * Math.exp(-t * 28);
        phase += (2 * Math.PI * freq) / sr;
        const v = Math.sin(phase) * Math.exp(-t * 14) * amp;
        left[i] += v;
        right[i] += v;
      }
    };

    const addSnare = (startSec, amp) => {
      const start = Math.floor(startSec * sr);
      const len = Math.floor(0.14 * sr);
      const end = Math.min(totalSamples, start + len);
      let lp = 0;
      for (let i = start; i < end; i++) {
        const t = (i - start) / sr;
        const n = (rand() * 2 - 1);
        lp += 0.35 * (n - lp);
        const body = Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 24) * 0.35;
        const v = ((n - lp) * 0.8 + body) * Math.exp(-t * 20) * amp;
        left[i] += v * 0.95;
        right[i] += v * 1.05;
      }
    };

    const addHat = (startSec, amp, pan = 0.2) => {
      const start = Math.floor(startSec * sr);
      const len = Math.floor(0.055 * sr);
      const end = Math.min(totalSamples, start + len);
      let prev = 0;
      for (let i = start; i < end; i++) {
        const t = (i - start) / sr;
        const n = rand() * 2 - 1;
        const hp = n - prev;
        prev = n;
        const v = hp * Math.exp(-t * 48) * amp;
        left[i] += v * (1 - pan * 0.3);
        right[i] += v * (1 + pan * 0.3);
      }
    };

    // Soft ambient rain bed for Monsoon Rooftop, vinyl hiss for Lo-Fi, or subtle tanpura shimmer for Indo-Ambient
    if (track.style === "ambient" || track.style === "lofi") {
      let rainLp = 0;
      const bedAmp = track.style === "ambient" ? 0.036 : 0.012;
      for (let i = 0; i < totalSamples; i++) {
        const n = rand() * 2 - 1;
        rainLp += (track.style === "ambient" ? 0.14 : 0.08) * (n - rainLp);
        left[i] += rainLp * bedAmp;
        right[i] += (rainLp * 0.85 + n * 0.05) * bedAmp;
      }
    } else if (track.style === "indo") {
      const rootHz = midiToHz(track.chords[0][0]);
      const fifthHz = midiToHz(track.chords[0][0] + 7);
      const octHz = midiToHz(track.chords[0][0] + 12);
      for (let b = 0; b < totalBars; b++) {
        const bs = b * barSec;
        addTone(bs, barSec * 1.08, rootHz, 0.045, -0.25, "pad", 0.55, 0.9);
        addTone(bs + beatSec * 0.5, barSec * 0.95, fifthHz, 0.032, 0.25, "pad", 0.55, 0.85);
        if (b % 2 === 0) {
          addTone(bs, barSec * 0.85, octHz, 0.025, 0, "bell", 0.04, 1.2);
        }
      }
    }

    // Musical Arrangement Loop
    for (let bar = 0; bar < totalBars; bar++) {
      const barStart = bar * barSec;
      const chord = track.chords[bar % track.chords.length];
      const bassNote = chord[0];

      // Pad/Chord Layer
      chord.slice(1).forEach((note, idx) => {
        const pan = (idx - 1.8) * 0.26;
        if (track.style === "synthwave") {
          addTone(barStart, barSec, midiToHz(note), 0.055, pan, "pad", 0.25, 0.35);
        } else if (track.style === "ambient" || track.style === "piano") {
          addTone(barStart, barSec * 1.05, midiToHz(note), 0.06, pan, "pad", 0.45, 0.8);
          addTone(barStart + idx * 0.16, barSec * 0.88, midiToHz(note + 12), 0.05, pan, "epiano", 0.018, 0.6);
        } else if (track.style === "jazz") {
          addTone(barStart, beatSec * 2.2, midiToHz(note), 0.08, pan, "epiano", 0.015, 0.4);
          addTone(barStart + beatSec * 2.5, beatSec * 1.6, midiToHz(note), 0.058, -pan, "epiano", 0.015, 0.35);
        } else {
          addTone(barStart, barSec * 0.96, midiToHz(note), 0.075, pan, "epiano", 0.025, 0.55);
          if (bar % 2 === 1) {
            addTone(barStart + beatSec * 2, beatSec * 1.9, midiToHz(note), 0.045, -pan, "epiano", 0.02, 0.4);
          }
        }
      });

      // Bassline
      if (track.style === "synthwave") {
        for (let s = 0; s < 8; s++) {
          addTone(barStart + s * stepSec, stepSec * 0.92, midiToHz(bassNote), 0.14, 0, "synth", 0.008, 0.08);
        }
      } else if (track.style === "jazz") {
        const walk = [bassNote, bassNote + 2, bassNote + 4, bassNote + 5];
        walk.forEach((n, b) => {
          addTone(barStart + b * beatSec, beatSec * 0.95, midiToHz(n), 0.15, 0, "bass", 0.012, 0.18);
        });
      } else {
        addTone(barStart, beatSec * 2.8, midiToHz(bassNote), 0.16, 0, "bass", 0.02, 0.35);
        addTone(barStart + beatSec * 2.5, beatSec * 1.4, midiToHz(bassNote + 7), 0.09, 0, "bass", 0.02, 0.25);
      }

      // Melody / Arpeggio
      const melStartIdx = (bar % 2) * 8;
      for (let s = 0; s < 8; s++) {
        const note = track.melody[(melStartIdx + s) % track.melody.length];
        if (note === null || (bar === 0 && s % 2 === 1 && track.style === "piano")) continue;
        const mTime = barStart + s * stepSec;
        const pan = Math.sin(s * 1.1) * 0.35;
        if (track.style === "tropical") {
          addTone(mTime, beatSec * 0.9, midiToHz(note), 0.11, pan, "bell", 0.006, 0.3);
        } else if (track.style === "synthwave") {
          addTone(mTime, stepSec * 1.4, midiToHz(note), 0.09, pan, "synth", 0.008, 0.2);
        } else if (track.style === "ambient") {
          addTone(mTime, beatSec * 1.8, midiToHz(note), 0.09, pan, "pluck", 0.01, 0.45);
        } else if (track.style === "indo") {
          addTone(mTime, beatSec * 1.5, midiToHz(note), 0.1, pan, "pluck", 0.008, 0.42);
          if (s % 4 === 0) {
            addTone(mTime + 0.04, beatSec * 1.6, midiToHz(note + 12), 0.045, -pan, "bell", 0.02, 0.5);
          }
        } else {
          addTone(mTime, beatSec * 1.4, midiToHz(note), 0.095, pan, "epiano", 0.014, 0.45);
        }
      }

      // Rhythm / Drums
      if (track.style === "lofi") {
        addKick(barStart, 0.22);
        addKick(barStart + beatSec * 2.5, 0.16);
        addSnare(barStart + beatSec, 0.11);
        addSnare(barStart + beatSec * 3, 0.11);
        for (let h = 0; h < 8; h++) {
          const swing = h % 2 === 1 ? 0.028 : 0;
          addHat(barStart + h * stepSec + swing, h % 2 === 0 ? 0.036 : 0.022, h % 2 === 0 ? -0.2 : 0.25);
        }
      } else if (track.style === "synthwave") {
        for (let b = 0; b < 4; b++) {
          addKick(barStart + b * beatSec, 0.24);
          if (b === 1 || b === 3) addSnare(barStart + b * beatSec, 0.14);
          addHat(barStart + b * beatSec + stepSec, 0.045, 0.3);
        }
      } else if (track.style === "tropical") {
        addKick(barStart, 0.18);
        addKick(barStart + beatSec * 2, 0.18);
        addSnare(barStart + beatSec, 0.07);
        addSnare(barStart + beatSec * 3, 0.07);
        for (let h = 0; h < 8; h++) {
          addHat(barStart + h * stepSec, 0.03, (h % 2 === 0 ? -1 : 1) * 0.25);
        }
      } else if (track.style === "jazz") {
        addKick(barStart, 0.12);
        for (let b = 0; b < 4; b++) {
          addHat(barStart + b * beatSec, 0.034, 0.35);
          if (b === 1 || b === 3) {
            addHat(barStart + b * beatSec + beatSec * 0.66, 0.024, 0.3);
          }
        }
      } else if (track.style === "indo") {
        // Gentle tabla-inspired pulse (dha / tin feel)
        addKick(barStart, 0.16);
        addKick(barStart + beatSec * 1.5, 0.1);
        addKick(barStart + beatSec * 2.5, 0.13);
        addSnare(barStart + beatSec, 0.06);
        addSnare(barStart + beatSec * 3, 0.055);
        for (let h = 0; h < 8; h++) {
          if (h % 2 === 1) addHat(barStart + h * stepSec, 0.022, (h % 4 === 1 ? -0.3 : 0.3));
        }
      }
    }

    // Gentle 1-pole low-pass warmth + Soft saturation + Fade-in / Fade-out
    const alpha = track.style === "lofi" ? 0.38 : track.style === "piano" ? 0.56 : 0.62;
    let lpL = 0;
    let lpR = 0;
    let peak = 0.001;
    const fadeInSamples = Math.floor(0.35 * sr);
    const fadeOutSamples = Math.floor(1.8 * sr);

    for (let i = 0; i < totalSamples; i++) {
      lpL += alpha * (left[i] - lpL);
      lpR += alpha * (right[i] - lpR);
      let gain = 1;
      if (i < fadeInSamples) gain = i / fadeInSamples;
      else if (i > totalSamples - fadeOutSamples) gain = (totalSamples - i) / fadeOutSamples;

      const sL = Math.tanh(lpL * 1.15) * gain;
      const sR = Math.tanh(lpR * 1.15) * gain;
      left[i] = sL;
      right[i] = sR;
      const ap = Math.max(Math.abs(sL), Math.abs(sR));
      if (ap > peak) peak = ap;
    }

    const norm = Math.min(1.8, 0.78 / peak);
    for (let i = 0; i < totalSamples; i++) {
      left[i] *= norm;
      right[i] *= norm;
    }

    const url = URL.createObjectURL(encodeWavStereo(left, right, sr));
    synthCache.set(track.id, url);
    return url;
  }

  // ------------------------------------------------------------------------
  // Application State
  // ------------------------------------------------------------------------
  const loadSavedJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const state = {
    tracks: BUILTIN_TRACKS.map((t) => ({ ...t, isLocal: false })),
    currentIndex: 0,
    isPlaying: false,
    isSeeking: false,
    shuffle: false,
    repeat: "off", // "off" | "all" | "one"
    autoplay: loadSavedJSON(STORAGE_KEYS.autoplay, true),
    volume: (() => {
      const v = Number(localStorage.getItem(STORAGE_KEYS.volume));
      return Number.isFinite(v) && v >= 0 && v <= 100 ? v : 80;
    })(),
    previousVolume: 80,
    speedIndex: 1, // 1x
    filter: "all", // "all" | "favorites" | "youtube"
    searchQuery: "",
    favorites: new Set(loadSavedJSON(STORAGE_KEYS.favorites, ["midnight-velvet"])),
    shuffleHistory: [],
    mode: "studio", // "studio" | "youtube"
    currentYoutubeId: null,
    youtubeTracks: [
      ...BUILTIN_YOUTUBE_TRACKS,
      ...loadSavedJSON(STORAGE_KEYS.youtube, []),
    ],
  };

  // ------------------------------------------------------------------------
  // DOM References
  // ------------------------------------------------------------------------
  const els = {
    audio: document.getElementById("audioPlayer"),
    themeToggle: document.getElementById("themeToggle"),
    shortcutsBtn: document.getElementById("shortcutsBtn"),
    shortcutsDialog: document.getElementById("shortcutsDialog"),
    closeShortcutsBtn: document.getElementById("closeShortcutsBtn"),

    trackGenre: document.getElementById("trackGenre"),
    trackCounter: document.getElementById("trackCounter"),
    coverImage: document.getElementById("coverImage"),
    vinylLabelImg: document.getElementById("vinylLabelImg"),
    playbackBadgeText: document.getElementById("playbackBadgeText"),
    trackTitle: document.getElementById("trackTitle"),
    trackArtist: document.getElementById("trackArtist"),
    favoriteBtn: document.getElementById("favoriteBtn"),

    visualizer: document.getElementById("visualizer"),
    seekBar: document.getElementById("seekBar"),
    currentTime: document.getElementById("currentTime"),
    totalDuration: document.getElementById("totalDuration"),

    toolbar: document.querySelector('[role="toolbar"]'),
    shuffleBtn: document.getElementById("shuffleBtn"),
    prevBtn: document.getElementById("prevBtn"),
    playPauseBtn: document.getElementById("playPauseBtn"),
    nextBtn: document.getElementById("nextBtn"),
    repeatBtn: document.getElementById("repeatBtn"),

    muteBtn: document.getElementById("muteBtn"),
    volumeBar: document.getElementById("volumeBar"),
    volumeValue: document.getElementById("volumeValue"),
    speedBtn: document.getElementById("speedBtn"),
    autoplayToggle: document.getElementById("autoplayToggle"),

    playlistCard: document.querySelector(".playlist-card"),
    playerCard: document.querySelector(".player-card"),
    playlistSummary: document.getElementById("playlistSummary"),
    playlistList: document.getElementById("playlistList"),
    emptyState: document.getElementById("emptyState"),
    searchInput: document.getElementById("searchInput"),
    filterTabs: Array.from(document.querySelectorAll(".filter-tab")),
    addSongsBtn: document.getElementById("addSongsBtn"),
    fileInput: document.getElementById("fileInput"),

    youtubeStage: document.getElementById("youtubeStage"),
    youtubeIframe: document.getElementById("youtubeIframe"),
    youtubeOpenLink: document.getElementById("youtubeOpenLink"),
    backToStudioBtn: document.getElementById("backToStudioBtn"),
    youtubeAddPanel: document.getElementById("youtubeAddPanel"),
    youtubeUrlInput: document.getElementById("youtubeUrlInput"),
    youtubeTitleInput: document.getElementById("youtubeTitleInput"),

    liveRegion: document.getElementById("liveRegion"),
    toast: document.getElementById("toast"),
  };

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2200);
  }

  function announce(msg) {
    els.liveRegion.textContent = "";
    requestAnimationFrame(() => {
      els.liveRegion.textContent = msg;
    });
  }

  function setSliderProgress(input, percent) {
    const clamped = Math.max(0, Math.min(100, percent));
    input.style.setProperty("--progress", `${clamped}%`);
  }

  function applyTrackAccent(track) {
    const root = document.documentElement;
    root.style.setProperty("--accent", track.accent);
    root.style.setProperty("--accent-rgb", track.accentRgb);
    root.style.setProperty("--accent-ink", track.accentInk || "#111318");
  }

  function updateMediaSession(track) {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: track.genre,
        artwork: [{ src: track.cover, sizes: "600x600", type: "image/svg+xml" }],
      });
      navigator.mediaSession.setActionHandler("play", () => playAudio());
      navigator.mediaSession.setActionHandler("pause", () => pauseAudio());
      navigator.mediaSession.setActionHandler("previoustrack", () => prevTrack());
      navigator.mediaSession.setActionHandler("nexttrack", () => nextTrack(true));
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (Number.isFinite(details.seekTime)) {
          els.audio.currentTime = details.seekTime;
        }
      });
    } catch {
      // Ignore if MediaMetadata isn't supported in the current context
    }
  }

  // ------------------------------------------------------------------------
  // Live Audio Visualizer (Web Audio AnalyserNode + Graceful Idle Bars)
  // ------------------------------------------------------------------------
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let rafId = null;
  const BAR_COUNT = 42;
  const smoothHeights = new Float32Array(BAR_COUNT);

  function ensureAudioContext() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      audioCtx = new Ctx();
      const source = audioCtx.createMediaElementSource(els.audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      analyser = null;
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = els.visualizer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    els.visualizer.width = Math.round(rect.width * dpr);
    els.visualizer.height = Math.round(rect.height * dpr);
    const ctx = els.visualizer.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawVisualizer(timestamp = 0) {
    const ctx = els.visualizer.getContext("2d");
    const rect = els.visualizer.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (!w || !h) return;

    ctx.clearRect(0, 0, w, h);

    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#f59e0b";
    const rgb = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || "245, 158, 11";
    const gap = 4;
    const barW = Math.max(2, (w - gap * (BAR_COUNT - 1)) / BAR_COUNT);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (analyser && state.isPlaying && !els.audio.paused) {
      analyser.getByteFrequencyData(freqData);
    }

    for (let i = 0; i < BAR_COUNT; i++) {
      let target = 0.1;
      if (state.isPlaying && !els.audio.paused && !reducedMotion) {
        if (analyser && freqData) {
          const bin = Math.min(freqData.length - 1, Math.floor((i / BAR_COUNT) * (freqData.length * 0.8)));
          const val = freqData[bin] / 255;
          target = Math.max(0.12, val * 0.94);
        } else {
          // Graceful fallback animation
          const wave = Math.sin(timestamp * 0.006 + i * 0.48) * 0.5 + 0.5;
          target = 0.18 + wave * 0.56;
        }
      } else {
        target = 0.12 + 0.06 * Math.sin(i * 0.55);
      }

      smoothHeights[i] += (target - smoothHeights[i]) * 0.24;
      const bh = Math.max(4, smoothHeights[i] * (h - 6));
      const x = i * (barW + gap);
      const y = (h - bh) / 2;

      const alpha = state.isPlaying ? 0.45 + smoothHeights[i] * 0.55 : 0.28;
      ctx.fillStyle = state.isPlaying ? `rgba(${rgb}, ${alpha.toFixed(2)})` : `rgba(${rgb}, 0.30)`;
      if (i === Math.floor(BAR_COUNT / 2) && state.isPlaying) {
        ctx.fillStyle = accent;
      }

      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, barW, bh, 3);
      } else {
        ctx.rect(x, y, barW, bh);
      }
      ctx.fill();
    }

    if (state.isPlaying && !reducedMotion) {
      rafId = requestAnimationFrame(drawVisualizer);
    } else {
      rafId = null;
    }
  }

  function startVisualizerLoop() {
    if (!rafId) {
      rafId = requestAnimationFrame(drawVisualizer);
    }
  }

  // ------------------------------------------------------------------------
  // Core Playback Logic
  // ------------------------------------------------------------------------
  function updatePlayUI(playing) {
    state.isPlaying = playing;
    document.body.classList.toggle("is-playing", playing);
    els.playPauseBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    els.playbackBadgeText.textContent = playing ? "Playing" : els.audio.currentTime > 0 ? "Paused" : "Ready";
    document.title = playing
      ? `▶ ${state.tracks[state.currentIndex].title} — PulseDeck`
      : "PulseDeck — Music Player";

    if (playing) {
      startVisualizerLoop();
    } else {
      drawVisualizer();
    }
  }

  function loadTrack(index, shouldPlay = false) {
    if (state.tracks.length === 0) return;
    exitYoutubeMode();
    state.currentIndex = ((index % state.tracks.length) + state.tracks.length) % state.tracks.length;
    const track = state.tracks[state.currentIndex];

    // Lazily synthesize built-in audio on demand
    if (!track.isLocal && !track.src) {
      track.src = synthesizeTrack(track);
    }

    els.audio.src = track.src;
    els.audio.playbackRate = SPEED_OPTIONS[state.speedIndex];

    // Update UI text & artwork
    els.trackTitle.textContent = track.title;
    els.trackArtist.textContent = track.artist;
    els.trackGenre.textContent = track.genre;
    els.trackCounter.textContent = `${String(state.currentIndex + 1).padStart(2, "0")} / ${String(
      state.tracks.length
    ).padStart(2, "0")}`;
    els.coverImage.src = track.cover;
    els.coverImage.alt = `Album artwork for ${track.title}`;
    els.vinylLabelImg.src = track.cover;

    els.currentTime.textContent = "0:00";
    els.totalDuration.textContent = formatTime(track.duration);
    els.seekBar.value = 0;
    els.seekBar.setAttribute("aria-valuetext", `0:00 of ${formatTime(track.duration)}`);
    setSliderProgress(els.seekBar, 0);

    applyTrackAccent(track);
    updateFavoriteButton();
    updateMediaSession(track);
    renderPlaylist();

    if (shouldPlay) {
      playAudio();
    } else {
      updatePlayUI(false);
    }

    announce(`Loaded ${track.title} by ${track.artist}`);
  }

  async function playAudio() {
    if (!els.audio.src) {
      loadTrack(state.currentIndex, true);
      return;
    }
    ensureAudioContext();
    try {
      await els.audio.play();
      updatePlayUI(true);
    } catch (err) {
      updatePlayUI(false);
      showToast("Press play to start audio playback");
    }
  }

  function pauseAudio() {
    els.audio.pause();
    updatePlayUI(false);
  }

  function togglePlayPause() {
    if (els.audio.paused) {
      playAudio();
    } else {
      pauseAudio();
    }
  }

  function pickNextIndex(fromUser = true) {
    const count = state.tracks.length;
    if (count <= 1) return 0;

    if (state.repeat === "one" && !fromUser) {
      return state.currentIndex;
    }

    if (state.shuffle) {
      let nextIdx = state.currentIndex;
      while (nextIdx === state.currentIndex) {
        nextIdx = Math.floor(Math.random() * count);
      }
      state.shuffleHistory.push(state.currentIndex);
      if (state.shuffleHistory.length > 30) state.shuffleHistory.shift();
      return nextIdx;
    }

    const next = state.currentIndex + 1;
    if (next >= count) {
      if (state.repeat === "all" || fromUser) return 0;
      return -1; // End of queue
    }
    return next;
  }

  function nextTrack(forcePlay = false) {
    const nextIdx = pickNextIndex(true);
    if (nextIdx === -1) return;
    loadTrack(nextIdx, forcePlay || state.isPlaying);
  }

  function prevTrack() {
    // Restart current track if more than 3 seconds in
    if (els.audio.currentTime > 3) {
      els.audio.currentTime = 0;
      setSliderProgress(els.seekBar, 0);
      els.currentTime.textContent = "0:00";
      return;
    }

    let prevIdx;
    if (state.shuffle && state.shuffleHistory.length > 0) {
      prevIdx = state.shuffleHistory.pop();
    } else {
      prevIdx = (state.currentIndex - 1 + state.tracks.length) % state.tracks.length;
    }
    loadTrack(prevIdx, state.isPlaying);
  }

  // ------------------------------------------------------------------------
  // Controls: Volume, Mute, Speed, Shuffle, Repeat, Favorite, Autoplay
  // ------------------------------------------------------------------------
  function applyVolume(value, save = true) {
    const v = Math.max(0, Math.min(100, Math.round(value)));
    state.volume = v;
    els.audio.volume = v / 100;
    els.audio.muted = v === 0;
    els.volumeBar.value = v;
    els.volumeValue.textContent = `${v}%`;
    setSliderProgress(els.volumeBar, v);

    let level = "high";
    if (v === 0) level = "muted";
    else if (v < 50) level = "low";

    els.muteBtn.dataset.level = level;
    els.muteBtn.setAttribute("aria-pressed", String(v === 0));
    els.muteBtn.setAttribute("aria-label", v === 0 ? "Unmute audio" : "Mute audio");

    if (save) {
      try {
        localStorage.setItem(STORAGE_KEYS.volume, String(v));
      } catch {}
    }
  }

  function toggleMute() {
    if (state.volume > 0) {
      state.previousVolume = state.volume;
      applyVolume(0);
      showToast("Muted");
    } else {
      applyVolume(state.previousVolume || 80);
      showToast(`Volume ${state.volume}%`);
    }
  }

  function cycleSpeed() {
    state.speedIndex = (state.speedIndex + 1) % SPEED_OPTIONS.length;
    const rate = SPEED_OPTIONS[state.speedIndex];
    els.audio.playbackRate = rate;
    els.speedBtn.textContent = `${rate}×`;
    els.speedBtn.setAttribute("aria-label", `Playback speed: ${rate}x`);
    showToast(`Speed: ${rate}×`);
    announce(`Playback speed ${rate}x`);
  }

  function toggleShuffle() {
    state.shuffle = !state.shuffle;
    els.shuffleBtn.setAttribute("aria-pressed", String(state.shuffle));
    showToast(state.shuffle ? "Shuffle on" : "Shuffle off");
    announce(state.shuffle ? "Shuffle enabled" : "Shuffle disabled");
  }

  function cycleRepeat() {
    const order = ["off", "all", "one"];
    const next = order[(order.indexOf(state.repeat) + 1) % order.length];
    state.repeat = next;
    els.repeatBtn.dataset.mode = next;
    els.repeatBtn.setAttribute("aria-pressed", String(next !== "off"));
    els.repeatBtn.setAttribute("aria-label", `Repeat mode: ${next}`);
    const labels = { off: "Repeat off", all: "Repeat all", one: "Repeat one" };
    showToast(labels[next]);
    announce(labels[next]);
  }

  function updateFavoriteButton() {
    const track = state.tracks[state.currentIndex];
    const isFav = track ? state.favorites.has(track.id) : false;
    els.favoriteBtn.setAttribute("aria-pressed", String(isFav));
    els.favoriteBtn.setAttribute(
      "aria-label",
      isFav ? "Remove from favorites" : "Add to favorites"
    );
  }

  function toggleFavorite() {
    const track = state.tracks[state.currentIndex];
    if (!track) return;
    if (state.favorites.has(track.id)) {
      state.favorites.delete(track.id);
      showToast("Removed from favorites");
      announce(`${track.title} removed from favorites`);
    } else {
      state.favorites.add(track.id);
      showToast("Added to favorites");
      announce(`${track.title} added to favorites`);
    }
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...state.favorites]));
    } catch {}
    updateFavoriteButton();
    if (state.filter === "favorites") renderPlaylist();
  }

  // ------------------------------------------------------------------------
  // Official YouTube Embed Mode
  // ------------------------------------------------------------------------
  function extractYouTubeId(raw) {
    const input = (raw || "").trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;
    try {
      const url = new URL(input.startsWith("http") ? input : `https://${input}`);
      if (url.hostname.includes("youtu.be")) {
        const seg = url.pathname.replace(/^\//, "").split("/")[0];
        if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg;
      }
      const v = url.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const m = url.pathname.match(/\/(?:embed|shorts|v)\/([a-zA-Z0-9_-]{11})/);
      if (m) return m[1];
    } catch {
      return null;
    }
    return null;
  }

  function saveCustomYoutubeTracks() {
    const custom = state.youtubeTracks.filter((t) => t.isCustom);
    try {
      localStorage.setItem(STORAGE_KEYS.youtube, JSON.stringify(custom));
    } catch {}
  }

  function playYoutubeTrack(ytTrack) {
    pauseAudio();
    state.mode = "youtube";
    state.currentYoutubeId = ytTrack.id;
    els.playerCard.classList.add("is-youtube-mode");
    els.youtubeStage.hidden = false;

    const ytIdx = state.youtubeTracks.findIndex((t) => t.id === ytTrack.id);
    els.trackGenre.textContent = `YouTube · ${ytTrack.label || "Official"}`;
    els.trackCounter.textContent = `${String(ytIdx + 1).padStart(2, "0")} / ${String(
      state.youtubeTracks.length
    ).padStart(2, "0")}`;
    els.trackTitle.textContent = ytTrack.title;
    els.trackArtist.textContent = ytTrack.artist || "Official YouTube Stream";
    els.youtubeOpenLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(ytTrack.videoId)}`;
    els.youtubeIframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
      ytTrack.videoId
    )}?autoplay=1&rel=0`;

    document.documentElement.style.setProperty("--accent", "#ef4444");
    document.documentElement.style.setProperty("--accent-rgb", "239, 68, 68");
    document.documentElement.style.setProperty("--accent-ink", "#ffffff");
    document.title = `▶ ${ytTrack.title} — PulseDeck YouTube`;

    renderPlaylist();
    announce(`Playing YouTube track ${ytTrack.title}`);
  }

  function exitYoutubeMode() {
    if (state.mode !== "youtube") return;
    state.mode = "studio";
    state.currentYoutubeId = null;
    els.youtubeIframe.src = "about:blank";
    els.youtubeStage.hidden = true;
    els.playerCard.classList.remove("is-youtube-mode");

    const track = state.tracks[state.currentIndex];
    if (track) {
      els.trackGenre.textContent = track.genre;
      els.trackCounter.textContent = `${String(state.currentIndex + 1).padStart(2, "0")} / ${String(
        state.tracks.length
      ).padStart(2, "0")}`;
      els.trackTitle.textContent = track.title;
      els.trackArtist.textContent = track.artist;
      applyTrackAccent(track);
      updateFavoriteButton();
      document.title = "PulseDeck — Music Player";
    }
    renderPlaylist();
  }

  function removeYoutubeTrack(id) {
    const idx = state.youtubeTracks.findIndex((t) => t.id === id);
    if (idx === -1 || !state.youtubeTracks[idx].isCustom) return;
    const removed = state.youtubeTracks[idx];
    state.youtubeTracks.splice(idx, 1);
    saveCustomYoutubeTracks();
    if (state.currentYoutubeId === id) {
      exitYoutubeMode();
    }
    renderPlaylist();
    showToast(`Removed "${removed.title}"`);
  }

  function handleAddYoutube(e) {
    e.preventDefault();
    const videoId = extractYouTubeId(els.youtubeUrlInput.value);
    if (!videoId) {
      showToast("Enter a valid YouTube URL or 11-character video ID");
      return;
    }
    const title = els.youtubeTitleInput.value.trim() || `YouTube Track (${videoId})`;
    const item = {
      id: `yt-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      videoId,
      title,
      artist: "Added YouTube Link",
      label: "Custom",
      isCustom: true,
    };
    state.youtubeTracks.push(item);
    saveCustomYoutubeTracks();
    els.youtubeUrlInput.value = "";
    els.youtubeTitleInput.value = "";
    renderPlaylist();
    showToast(`Added "${title}" to YouTube tab`);
    playYoutubeTrack(item);
  }

  // ------------------------------------------------------------------------
  // Playlist Rendering, Search, Filter & Local File Import
  // ------------------------------------------------------------------------
  function updatePlaylistSummary() {
    if (state.filter === "youtube") {
      els.playlistSummary.textContent = `${state.youtubeTracks.length} official YouTube ${
        state.youtubeTracks.length === 1 ? "track" : "tracks"
      }`;
      return;
    }
    const totalSec = state.tracks.reduce((sum, t) => sum + (Number.isFinite(t.duration) ? t.duration : 0), 0);
    els.playlistSummary.textContent = `${state.tracks.length} ${
      state.tracks.length === 1 ? "track" : "tracks"
    } · ${formatTime(totalSec)} total`;
  }

  function getVisibleTracks() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.tracks
      .map((track, idx) => ({ track, idx }))
      .filter(({ track }) => {
        if (state.filter === "favorites" && !state.favorites.has(track.id)) {
          return false;
        }
        if (!q) return true;
        return (
          track.title.toLowerCase().includes(q) ||
          track.artist.toLowerCase().includes(q) ||
          track.genre.toLowerCase().includes(q)
        );
      });
  }

  function renderYoutubePlaylist() {
    const q = state.searchQuery.trim().toLowerCase();
    const items = state.youtubeTracks.filter((t) => {
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        (t.artist || "").toLowerCase().includes(q) ||
        (t.label || "").toLowerCase().includes(q)
      );
    });

    els.playlistList.innerHTML = "";
    els.emptyState.hidden = items.length > 0;

    const frag = document.createDocumentFragment();
    items.forEach((yt) => {
      const li = document.createElement("li");
      li.className = `playlist-item${
        state.mode === "youtube" && state.currentYoutubeId === yt.id ? " is-active" : ""
      }`;

      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "track-select-area";
      selectBtn.setAttribute("aria-label", `Play ${yt.title} on YouTube`);

      const thumb = document.createElement("span");
      thumb.className = "item-thumb yt-thumb";
      thumb.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42A2.51 2.51 0 0 0 2.42 7.19 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .42 4.81 2.51 2.51 0 0 0 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42a2.51 2.51 0 0 0 1.77-1.77A26.2 26.2 0 0 0 22 12a26.2 26.2 0 0 0-.42-4.81ZM10 15V9l5.2 3L10 15Z"/></svg>';

      const meta = document.createElement("span");
      meta.className = "item-meta";
      const title = document.createElement("span");
      title.className = "item-title";
      title.textContent = yt.title;
      const artist = document.createElement("span");
      artist.className = "item-artist";
      artist.textContent = `${yt.artist} · ${yt.label}`;
      meta.append(title, artist);

      selectBtn.append(thumb, meta);
      selectBtn.addEventListener("click", () => playYoutubeTrack(yt));

      const right = document.createElement("div");
      right.className = "item-right";
      const badge = document.createElement("span");
      badge.className = "item-duration";
      badge.textContent = "YT";
      right.appendChild(badge);

      if (yt.isCustom) {
        const rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "item-remove-btn";
        rmBtn.setAttribute("aria-label", `Remove ${yt.title}`);
        rmBtn.title = "Remove YouTube link";
        rmBtn.innerHTML =
          '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
        rmBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          removeYoutubeTrack(yt.id);
        });
        right.appendChild(rmBtn);
      }

      li.append(selectBtn, right);
      frag.appendChild(li);
    });

    els.playlistList.appendChild(frag);
  }

  function renderPlaylist() {
    updatePlaylistSummary();
    els.youtubeAddPanel.hidden = state.filter !== "youtube";
    if (state.filter === "youtube") {
      renderYoutubePlaylist();
      return;
    }
    const items = getVisibleTracks();
    els.playlistList.innerHTML = "";
    els.emptyState.hidden = items.length > 0;

    const frag = document.createDocumentFragment();
    items.forEach(({ track, idx }) => {
      const li = document.createElement("li");
      li.className = `playlist-item${idx === state.currentIndex ? " is-active" : ""}`;

      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "track-select-area";
      selectBtn.setAttribute("aria-label", `Play ${track.title} by ${track.artist}`);
      if (idx === state.currentIndex) {
        selectBtn.setAttribute("aria-current", "true");
      }

      const thumb = document.createElement("span");
      thumb.className = "item-thumb";
      const img = document.createElement("img");
      img.src = track.cover;
      img.alt = "";
      thumb.appendChild(img);

      const eq = document.createElement("span");
      eq.className = "mini-eq";
      eq.setAttribute("aria-hidden", "true");
      eq.innerHTML = "<span></span><span></span><span></span>";
      thumb.appendChild(eq);

      const meta = document.createElement("span");
      meta.className = "item-meta";
      const title = document.createElement("span");
      title.className = "item-title";
      title.textContent = track.title;
      const artist = document.createElement("span");
      artist.className = "item-artist";
      artist.textContent = `${track.artist} · ${track.genre}`;
      meta.append(title, artist);

      selectBtn.append(thumb, meta);
      selectBtn.addEventListener("click", () => {
        if (idx === state.currentIndex) {
          togglePlayPause();
        } else {
          loadTrack(idx, true);
        }
      });

      const right = document.createElement("div");
      right.className = "item-right";
      const dur = document.createElement("span");
      dur.className = "item-duration";
      dur.textContent = track.duration > 0 ? formatTime(track.duration) : "--:--";
      right.appendChild(dur);

      if (track.isLocal) {
        const rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "item-remove-btn";
        rmBtn.setAttribute("aria-label", `Remove ${track.title}`);
        rmBtn.title = "Remove track";
        rmBtn.innerHTML =
          '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
        rmBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          removeLocalTrack(idx);
        });
        right.appendChild(rmBtn);
      }

      li.append(selectBtn, right);
      frag.appendChild(li);
    });

    els.playlistList.appendChild(frag);
  }

  function removeLocalTrack(idx) {
    const track = state.tracks[idx];
    if (!track || !track.isLocal) return;
    if (track.src) URL.revokeObjectURL(track.src);
    state.favorites.delete(track.id);
    state.tracks.splice(idx, 1);

    if (idx === state.currentIndex) {
      loadTrack(Math.min(idx, state.tracks.length - 1), state.isPlaying);
    } else if (idx < state.currentIndex) {
      state.currentIndex -= 1;
      els.trackCounter.textContent = `${String(state.currentIndex + 1).padStart(2, "0")} / ${String(
        state.tracks.length
      ).padStart(2, "0")}`;
    }
    renderPlaylist();
    showToast(`Removed "${track.title}"`);
  }

  function parseFileTitle(filename) {
    const base = filename.replace(/\.[^/.]+$/, "").replace(/[_]+/g, " ").trim();
    const parts = base.split(" - ");
    if (parts.length >= 2) {
      return { artist: parts[0].trim(), title: parts.slice(1).join(" - ").trim() };
    }
    return { artist: "Local Audio", title: base || "Untitled Track" };
  }

  function importAudioFiles(fileList) {
    const files = Array.from(fileList).filter(
      (f) => f.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|aac|webm)$/i.test(f.name)
    );
    if (files.length === 0) {
      showToast("Please select valid audio files");
      return;
    }

    let firstAddedIndex = -1;
    files.forEach((file) => {
      const { artist, title } = parseFileTitle(file.name);
      const url = URL.createObjectURL(file);
      const newTrack = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        artist,
        genre: "Local File",
        duration: 0,
        cover: "assets/cover-local.svg",
        accent: "#38bdf8",
        accentRgb: "56, 189, 248",
        accentInk: "#04141d",
        src: url,
        isLocal: true,
      };

      const addedIdx = state.tracks.push(newTrack) - 1;
      if (firstAddedIndex === -1) firstAddedIndex = addedIdx;

      // Read metadata duration quietly
      const probe = new Audio();
      probe.preload = "metadata";
      probe.src = url;
      probe.addEventListener(
        "loadedmetadata",
        () => {
          newTrack.duration = probe.duration;
          if (state.tracks[state.currentIndex] === newTrack) {
            els.totalDuration.textContent = formatTime(newTrack.duration);
          }
          renderPlaylist();
        },
        { once: true }
      );
    });

    renderPlaylist();
    const label = files.length === 1 ? `Added "${state.tracks[firstAddedIndex].title}"` : `Added ${files.length} audio files`;
    showToast(label);
    announce(label);

    if (firstAddedIndex !== -1 && !state.isPlaying) {
      loadTrack(firstAddedIndex, true);
    }
  }

  // ------------------------------------------------------------------------
  // Theme Toggle
  // ------------------------------------------------------------------------
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {}
    showToast(next === "light" ? "Light theme" : "Dark theme");
    drawVisualizer();
  }

  // ------------------------------------------------------------------------
  // Toolbar Roving Tabindex Fallback (when focusgroup is unsupported)
  // ------------------------------------------------------------------------
  function initToolbarFocusFallback() {
    if ("focusGroup" in HTMLElement.prototype || !els.toolbar) return;
    const buttons = Array.from(els.toolbar.querySelectorAll("button"));
    buttons.forEach((btn, i) => {
      btn.tabIndex = i === 0 ? 0 : -1;
    });
    els.toolbar.addEventListener("focusin", ({ target }) => {
      if (buttons.includes(target)) {
        buttons.forEach((btn) => {
          btn.tabIndex = btn === target ? 0 : -1;
        });
      }
    });
    els.toolbar.addEventListener("keydown", (e) => {
      const idx = buttons.indexOf(document.activeElement);
      if (idx === -1) return;
      const rtl = getComputedStyle(els.toolbar).direction === "rtl";
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (idx + (rtl ? -1 : 1) + buttons.length) % buttons.length;
      else if (e.key === "ArrowLeft") nextIdx = (idx + (rtl ? 1 : -1) + buttons.length) % buttons.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = buttons.length - 1;
      if (nextIdx !== -1) {
        e.preventDefault();
        buttons[nextIdx].focus();
      }
    });
  }

  // ------------------------------------------------------------------------
  // Event Listeners
  // ------------------------------------------------------------------------
  function bindEvents() {
    // Transport buttons
    els.playPauseBtn.addEventListener("click", togglePlayPause);
    els.nextBtn.addEventListener("click", () => nextTrack(false));
    els.prevBtn.addEventListener("click", prevTrack);
    els.shuffleBtn.addEventListener("click", toggleShuffle);
    els.repeatBtn.addEventListener("click", cycleRepeat);
    els.favoriteBtn.addEventListener("click", toggleFavorite);
    els.muteBtn.addEventListener("click", toggleMute);
    els.speedBtn.addEventListener("click", cycleSpeed);
    els.themeToggle.addEventListener("click", toggleTheme);

    // Autoplay switch
    els.autoplayToggle.checked = Boolean(state.autoplay);
    els.autoplayToggle.addEventListener("change", () => {
      state.autoplay = els.autoplayToggle.checked;
      try {
        localStorage.setItem(STORAGE_KEYS.autoplay, JSON.stringify(state.autoplay));
      } catch {}
      showToast(state.autoplay ? "Autoplay on" : "Autoplay off");
      announce(state.autoplay ? "Autoplay enabled" : "Autoplay disabled");
    });

    // Seek bar
    els.seekBar.addEventListener("input", () => {
      state.isSeeking = true;
      const pct = Number(els.seekBar.value);
      setSliderProgress(els.seekBar, pct);
      const dur = els.audio.duration || state.tracks[state.currentIndex]?.duration || 0;
      const targetTime = (pct / 100) * dur;
      els.currentTime.textContent = formatTime(targetTime);
      els.seekBar.setAttribute("aria-valuetext", `${formatTime(targetTime)} of ${formatTime(dur)}`);
    });

    els.seekBar.addEventListener("change", () => {
      const dur = els.audio.duration || 0;
      if (dur > 0) {
        els.audio.currentTime = (Number(els.seekBar.value) / 100) * dur;
      }
      state.isSeeking = false;
    });

    // Volume bar
    els.volumeBar.addEventListener("input", () => {
      applyVolume(Number(els.volumeBar.value));
    });

    // Audio element lifecycle
    els.audio.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(els.audio.duration) && els.audio.duration > 0) {
        els.totalDuration.textContent = formatTime(els.audio.duration);
        state.tracks[state.currentIndex].duration = els.audio.duration;
      }
    });

    els.audio.addEventListener("timeupdate", () => {
      if (state.isSeeking) return;
      const dur = els.audio.duration || state.tracks[state.currentIndex]?.duration || 0;
      const cur = els.audio.currentTime || 0;
      if (dur > 0) {
        const pct = (cur / dur) * 100;
        els.seekBar.value = pct;
        setSliderProgress(els.seekBar, pct);
        els.seekBar.setAttribute("aria-valuetext", `${formatTime(cur)} of ${formatTime(dur)}`);
      }
      els.currentTime.textContent = formatTime(cur);
    });

    els.audio.addEventListener("play", () => updatePlayUI(true));
    els.audio.addEventListener("pause", () => updatePlayUI(false));

    els.audio.addEventListener("ended", () => {
      if (state.repeat === "one") {
        els.audio.currentTime = 0;
        playAudio();
        return;
      }
      if (state.autoplay) {
        const nextIdx = pickNextIndex(false);
        if (nextIdx !== -1) {
          loadTrack(nextIdx, true);
        } else {
          updatePlayUI(false);
          showToast("End of playlist");
        }
      } else {
        updatePlayUI(false);
        els.audio.currentTime = 0;
        setSliderProgress(els.seekBar, 0);
        els.seekBar.value = 0;
        els.currentTime.textContent = "0:00";
        els.playbackBadgeText.textContent = "Finished";
      }
    });

    // Playlist Search & Filter
    els.searchInput.addEventListener("input", () => {
      state.searchQuery = els.searchInput.value;
      renderPlaylist();
    });

    els.filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        state.filter = tab.dataset.filter;
        els.filterTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-pressed", String(active));
        });
        renderPlaylist();
      });
    });

    // YouTube Mode Controls
    els.backToStudioBtn.addEventListener("click", exitYoutubeMode);
    els.youtubeAddPanel.addEventListener("submit", handleAddYoutube);

    // Local Audio Import
    els.addSongsBtn.addEventListener("click", () => els.fileInput.click());
    els.fileInput.addEventListener("change", (e) => {
      importAudioFiles(e.target.files);
      els.fileInput.value = "";
    });

    // Drag & Drop on Playlist Card
    let dragCounter = 0;
    els.playlistCard.addEventListener("dragenter", (e) => {
      e.preventDefault();
      dragCounter += 1;
      els.playlistCard.classList.add("is-dragging");
    });
    els.playlistCard.addEventListener("dragover", (e) => {
      e.preventDefault();
    });
    els.playlistCard.addEventListener("dragleave", () => {
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) els.playlistCard.classList.remove("is-dragging");
    });
    els.playlistCard.addEventListener("drop", (e) => {
      e.preventDefault();
      dragCounter = 0;
      els.playlistCard.classList.remove("is-dragging");
      if (e.dataTransfer?.files?.length) {
        importAudioFiles(e.dataTransfer.files);
      }
    });

    // Shortcuts Dialog
    els.shortcutsBtn.addEventListener("click", () => {
      if (typeof els.shortcutsDialog.showModal === "function") {
        els.shortcutsDialog.showModal();
      }
    });
    els.closeShortcutsBtn.addEventListener("click", () => els.shortcutsDialog.close());
    els.shortcutsDialog.addEventListener("click", (e) => {
      if (e.target === els.shortcutsDialog) els.shortcutsDialog.close();
    });

    // Global Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      const isFormField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (isFormField || els.shortcutsDialog.open || state.mode === "youtube") return;

      if (e.key === " ") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (e.shiftKey) nextTrack(false);
        else els.audio.currentTime = Math.min(els.audio.duration || 0, els.audio.currentTime + 5);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (e.shiftKey) prevTrack();
        else els.audio.currentTime = Math.max(0, els.audio.currentTime - 5);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        applyVolume(state.volume + 5);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        applyVolume(state.volume - 5);
      } else if (e.key.toLowerCase() === "n") {
        nextTrack(false);
      } else if (e.key.toLowerCase() === "p") {
        prevTrack();
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      } else if (e.key.toLowerCase() === "s") {
        toggleShuffle();
      } else if (e.key.toLowerCase() === "r") {
        cycleRepeat();
      } else if (e.key.toLowerCase() === "f") {
        toggleFavorite();
      }
    });

    window.addEventListener("resize", () => {
      resizeCanvas();
      drawVisualizer();
    });
  }

  // ------------------------------------------------------------------------
  // Initialize
  // ------------------------------------------------------------------------
  function init() {
    initToolbarFocusFallback();
    applyVolume(state.volume, false);
    bindEvents();
    resizeCanvas();
    loadTrack(0, false);
    drawVisualizer();
  }

  init();
})();
