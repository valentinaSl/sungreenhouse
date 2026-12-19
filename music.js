(() => {
  'use strict';

  /**
   * Living 5-Room Conservatory Audio Engine (WebAudio) — ZERO continuous static noise!
   * - Row 1 (Звук места + коты): bespoke room Foley/soundscape + cozy cats on clean silence:
   *   * 🌿 Оранжерея: garden songbirds, ceramic wind-chimes, dewdrop + cats
   *   * 💐 Букеты: tiny brass shop bell, flower snip & kraft paper rustle, cozy sunlit bumblebee + cats
   *   * 🍲 Кухня: simmering pot bubbles, warm butter-pan crackle, wooden chopping & spoon clink, ceramic pot lid settle + cats
   *   * ☕ Кафешка: soft distant warm bistro murmur (zero synthetic voices!), menu page turn & wooden table settle, porcelain cup/saucer clinks, dining & tea pour + cats
   *   * 🏡 Домик: evening street/window cricket & distant breeze, warm lamp sparkle & switch, moth flutter near lamp, soft cottage clock + cats
   * - Row 2 (Мелодия комнаты): 5 distinct cozy room melodies (100% untouched!), independently adjustable
   */
  class ConservatoryAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.gardenGain = null;
      this.pianoGain = null;
      this.gardenSend = null;
      this.pianoFilter = null;
      this.pianoSend = null;
      this.softNoiseBuf = null;

      this.enabled = true;
      this.gardenVol = 0.78;
      this.pianoVol = 0.36;
      this.sunBoost = false;
      this.activeCatsCount = 1;
      this.roomCatsCount = 1;
      this.totalActiveCats = 1;

      this.isRunning = false;
      this.pianoTimer = null;
      this.ambientTimers = [];
      this.suspendTimer = null;

      this.stepIndex = 0;
      this.barIndex = 0;
      this.phraseIndex = 0;
      this.currentRoom = 'greenhouse';

      this.midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

      // 5 Unmistakably Distinct Room Soundtracks (All melodies 100% preserved!)
      this.roomThemes = {
        // 🌿 Оранжерея — original warm felt-piano in F major (100% untouched!)
        greenhouse: {
          label: '🌿 Оранжерея · Тёплое пианино',
          popoverTitle: '🌿 Атмосфера оранжереи',
          masterLabel: 'Звук оранжереи',
          ambientLabel: '🌿 Сад, птички и коты',
          melodyLabel: '🎹 Тихое пианино',
          desc: 'В фоне птички, ветерок-колокольчик и мурчание котов. Пианино можно сделать тише во второй строке.',
          instrument: 'felt',
          stepMs: 960,
          beatsPerBar: 4,
          wave: 'triangle',
          overtoneGain: 0.18,
          filterHz: 940,
          decay: 3.5,
          gardenScale: 1.0,
          phrases: [
            [
              { bass: 53, chord: [60, 64, 67, 69], mel: [72, null, 76, 74] }, // Fmaj9
              { bass: 52, chord: [59, 62, 67, 71], mel: [71, 69, null, 67] }, // Em7
              { bass: 50, chord: [57, 60, 64, 67], mel: [69, null, 72, 67] }, // Dm11
              { bass: 48, chord: [55, 60, 64, 67], mel: [64, 67, null, 72] }, // Cmaj7
              { bass: 46, chord: [53, 57, 60, 62], mel: [74, null, 72, 69] }, // Bbmaj9
              { bass: 45, chord: [52, 55, 60, 64], mel: [67, 69, null, 64] }, // Am7
              { bass: 43, chord: [50, 53, 57, 62], mel: [65, null, 69, 67] }, // Gm9
              { bass: 48, chord: [55, 58, 60, 65], mel: [64, null, 67, null] } // C9sus4
            ],
            [
              { bass: 50, chord: [57, 60, 64, 69], mel: [74, null, 72, 69] }, // Dm9
              { bass: 46, chord: [53, 57, 62, 65], mel: [72, 74, null, 77] }, // Bbmaj7
              { bass: 53, chord: [60, 64, 67, 72], mel: [76, null, 74, 72] }, // Fmaj7
              { bass: 48, chord: [55, 60, 62, 67], mel: [69, 72, null, 67] }, // Cadd9
              { bass: 45, chord: [52, 57, 60, 64], mel: [72, null, 74, 72] }, // Am7
              { bass: 50, chord: [57, 60, 65, 69], mel: [69, 67, null, 65] }, // Dm7
              { bass: 43, chord: [50, 53, 58, 62], mel: [67, null, 72, 69] }, // Gm7
              { bass: 48, chord: [55, 58, 62, 65], mel: [67, 64, null, 60] }  // C9sus4
            ]
          ]
        },

        // 💐 Букеты — Sparkling Music-Box & Harp Waltz (100% untouched!)
        bouquets: {
          label: '💐 Букеты · Цветочная шкатулка и арфа',
          popoverTitle: '💐 Атмосфера букетной',
          masterLabel: 'Звук букетной',
          ambientLabel: '🐝 Лавка, цветочки, пчёлка и коты',
          melodyLabel: '🎼 Шкатулка и арфа',
          desc: 'В фоне звоночек цветочной лавки, шелест лепестков, сонная пчёлка и коты. Шкатулку можно приглушить ниже.',
          instrument: 'musicbox',
          stepMs: 460,
          beatsPerBar: 3,
          wave: 'sine',
          overtoneGain: 0.42,
          filterHz: 3200,
          decay: 2.2,
          gardenScale: 1.0,
          phrases: [
            [
              { bass: 62, chord: [66, 69, 74], mel: [86, 81, 78] },
              { bass: 59, chord: [62, 66, 71], mel: [83, 78, 74] },
              { bass: 55, chord: [59, 62, 67], mel: [79, 81, 83] },
              { bass: 57, chord: [61, 64, 69], mel: [81, null, 76] },
              { bass: 54, chord: [57, 61, 66], mel: [81, 78, 73] },
              { bass: 59, chord: [62, 66, 71], mel: [78, 83, 86] },
              { bass: 52, chord: [59, 64, 67], mel: [88, 86, 83] },
              { bass: 57, chord: [61, 64, 67], mel: [81, 79, 76] }
            ]
          ]
        },

        // 🍲 Кухня — Warm Cozy Wooden Marimba & Nylon-Guitar Bossa (100% untouched!)
        kitchen: {
          label: '🍲 Кухня · Уютная гитара и маримба',
          popoverTitle: '🍲 Атмосфера кухни',
          masterLabel: 'Звук кухни',
          ambientLabel: '🍳 Готовка, кастрюльки и коты',
          melodyLabel: '🎸 Гитара и маримба',
          desc: 'В фоне булькает супчик, стучит нож по доске, мягко шкворчит сковородка, звенят крышки и мурчат коты. Мелодию можно сделать тише ниже.',
          instrument: 'marimba',
          stepMs: 490,
          beatsPerBar: 4,
          wave: 'triangle',
          overtoneGain: 0.22,
          filterHz: 1850,
          decay: 0.95,
          gardenScale: 1.0,
          phrases: [
            [
              { bass: 48, chord: [60, 64, 67, 71], mel: [76, 74, 72, 76] },
              { bass: 45, chord: [57, 60, 64, 67], mel: [79, 76, 72, 74] },
              { bass: 50, chord: [57, 60, 65, 69], mel: [77, 74, 72, 69] },
              { bass: 43, chord: [59, 62, 65, 69], mel: [74, 71, 67, 71] },
              { bass: 52, chord: [59, 62, 67, 71], mel: [76, 79, 74, 72] },
              { bass: 45, chord: [57, 61, 64, 69], mel: [73, 76, 79, 76] },
              { bass: 50, chord: [57, 60, 65, 69], mel: [74, 77, 76, 72] },
              { bass: 43, chord: [59, 62, 65, 67], mel: [71, 74, 72, null] }
            ]
          ]
        },

        // ☕ Кафешка — Parisian Café Accordion Waltz (100% untouched!)
        cafe: {
          label: '☕ Кафешка · Парижский аккордеон-вальс',
          popoverTitle: '☕ Атмосфера кафешки',
          masterLabel: 'Звук кафешки',
          ambientLabel: '☕ Уют кафе, посуда и коты',
          melodyLabel: '🪗 Парижский аккордеон',
          desc: 'В фоне мягкий далёкий уютный фон кафе, звон чашек, наливают чай, листают меню и мурчат коты. Аккордеон — во второй строке.',
          instrument: 'accordion',
          stepMs: 540,
          beatsPerBar: 3,
          wave: 'sawtooth',
          overtoneGain: 0.16,
          filterHz: 1350,
          decay: 1.5,
          gardenScale: 1.0,
          phrases: [
            [
              { bass: 43, chord: [55, 59, 62], mel: [71, 74, 79] },
              { bass: 42, chord: [54, 57, 62], mel: [78, 76, 74] },
              { bass: 40, chord: [55, 59, 64], mel: [76, 74, 71] },
              { bass: 47, chord: [54, 59, 62], mel: [71, 69, 67] },
              { bass: 48, chord: [55, 60, 64], mel: [72, 76, 79] },
              { bass: 45, chord: [57, 60, 64], mel: [76, 74, 72] },
              { bass: 50, chord: [57, 60, 66], mel: [74, 72, 69] },
              { bass: 43, chord: [55, 59, 62], mel: [67, 71, 74] }
            ]
          ]
        },

        // 🏡 Домик — Slow Dreamy Kalimba & Velvet Rhodes Lullaby (100% untouched!)
        home: {
          label: '🏡 Домик · Сонная калимба и колыбельная',
          popoverTitle: '🏡 Атмосфера домика',
          masterLabel: 'Звук домика',
          ambientLabel: '🌙 Улица, лампа, мотылёк и коты',
          melodyLabel: '🌙 Сонная калимба',
          desc: 'За окном вечерний сверчок и ветерок, тепло искрит лампа, порхает мотылёк и сопят коты. Калимбу можно приглушить ниже.',
          instrument: 'kalimba',
          stepMs: 1080,
          beatsPerBar: 4,
          wave: 'sine',
          overtoneGain: 0.08,
          filterHz: 820,
          decay: 4.8,
          gardenScale: 1.0,
          phrases: [
            [
              { bass: 39, chord: [51, 55, 58, 62], mel: [70, null, 74, null] },
              { bass: 48, chord: [51, 55, 58, 63], mel: [72, null, 70, 67] },
              { bass: 44, chord: [51, 56, 60, 63], mel: [68, null, 70, null] },
              { bass: 46, chord: [53, 56, 58, 63], mel: [67, 65, null, 63] },
              { bass: 43, chord: [50, 55, 58, 62], mel: [70, null, 67, null] },
              { bass: 48, chord: [55, 58, 60, 63], mel: [72, 70, null, 67] },
              { bass: 41, chord: [53, 56, 60, 63], mel: [68, null, 67, 65] },
              { bass: 46, chord: [53, 58, 62, 65], mel: [65, null, 63, null] }
            ]
          ]
        }
      };
    }

    getActiveTheme() {
      return this.roomThemes[this.currentRoom] || this.roomThemes.greenhouse;
    }

    getRoomMeta(roomId = null) {
      const t = this.roomThemes[roomId || this.currentRoom] || this.roomThemes.greenhouse;
      return {
        roomId: roomId || this.currentRoom,
        label: t.label,
        popoverTitle: t.popoverTitle,
        masterLabel: t.masterLabel,
        ambientLabel: t.ambientLabel,
        melodyLabel: t.melodyLabel,
        desc: t.desc
      };
    }

    getCurrentTrackLabel() {
      return this.getActiveTheme().label || '🌿 Оранжерея';
    }

    perceptualGain(v) {
      const clamped = Math.max(0, Math.min(1, Number(v) || 0));
      if (clamped <= 0.005) return 0;
      return Math.pow(clamped, 1.85);
    }

    createPanner(panVal) {
      if (this.ctx && typeof this.ctx.createStereoPanner === 'function') {
        const p = this.ctx.createStereoPanner();
        p.pan.value = Math.max(-1, Math.min(1, panVal));
        return p;
      }
      return this.ctx.createGain();
    }

    initContext() {
      if (this.ctx) return true;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;

      this.ctx = new AudioCtor();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.masterGain.context.destination);

      // ===== Clean Room Place Ambience & Cats Bus (NO continuous background hiss!) =====
      this.gardenGain = this.ctx.createGain();
      this.gardenGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.gardenGain.connect(this.masterGain);

      this.gardenSend = this.ctx.createGain();
      this.gardenSend.gain.value = 1.0;
      this.gardenSend.connect(this.gardenGain);

      // Soft airy reverb tail for ambient spatial cues & gentle room life
      const gDelayL = this.ctx.createDelay(1.0);
      const gDelayR = this.ctx.createDelay(1.0);
      gDelayL.delayTime.value = 0.25;
      gDelayR.delayTime.value = 0.39;
      const gFbL = this.ctx.createGain();
      const gFbR = this.ctx.createGain();
      gFbL.gain.value = 0.26;
      gFbR.gain.value = 0.24;
      const gLp = this.ctx.createBiquadFilter();
      gLp.type = 'lowpass';
      gLp.frequency.value = 2200;
      const gWet = this.ctx.createGain();
      gWet.gain.value = 0.30;

      this.gardenSend.connect(gDelayL);
      gDelayL.connect(gFbL);
      gFbL.connect(gDelayR);
      gDelayR.connect(gFbR);
      gFbR.connect(gDelayL);
      gDelayL.connect(gLp);
      gDelayR.connect(gLp);
      gLp.connect(gWet);
      gWet.connect(this.gardenGain);

      // Soft sculpted noise buffer ONLY for brief natural Foley events (never looped continuously!)
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 3, sr);
      const out = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < out.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.04;
        b1 = 0.985 * b1 + w * 0.06;
        b2 = 0.950 * b2 + w * 0.09;
        out[i] = (b0 + b1 + b2) * 0.38;
      }
      this.softNoiseBuf = buf;

      // ===== Soft Melody Bus =====
      this.pianoGain = this.ctx.createGain();
      this.pianoGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.pianoGain.connect(this.masterGain);

      this.pianoFilter = this.ctx.createBiquadFilter();
      this.pianoFilter.type = 'lowpass';
      this.pianoFilter.frequency.value = 940;
      this.pianoFilter.Q.value = 0.55;
      this.pianoFilter.connect(this.pianoGain);

      this.pianoSend = this.ctx.createGain();
      this.pianoSend.gain.value = 0.9;
      this.pianoSend.connect(this.pianoFilter);

      const dL = this.ctx.createDelay(1.0);
      const dR = this.ctx.createDelay(1.0);
      dL.delayTime.value = 0.44;
      dR.delayTime.value = 0.66;
      const fbL = this.ctx.createGain();
      const fbR = this.ctx.createGain();
      fbL.gain.value = 0.24;
      fbR.gain.value = 0.22;
      const echoLp = this.ctx.createBiquadFilter();
      echoLp.type = 'lowpass';
      echoLp.frequency.value = 780;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.28;

      this.pianoSend.connect(dL);
      dL.connect(fbL);
      fbL.connect(dR);
      dR.connect(fbR);
      fbR.connect(dL);
      dL.connect(echoLp);
      dR.connect(echoLp);
      echoLp.connect(wet);
      wet.connect(this.pianoFilter);

      return true;
    }

    canPlayAmbient(ignoreRunning = false) {
      if (!this.ctx || !this.enabled || this.gardenVol <= 0.005) return false;
      if (!ignoreRunning && !this.isRunning) return false;
      return true;
    }

    // =========================================================================
    // 1. 🌿 ОРАНЖЕРЕЯ — Natural Conservatory Garden Sounds (Zero Static!)
    // =========================================================================

    playSongbirdWarble(volScale = 1.0) {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner((Math.random() - 0.5) * 1.4);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;
      lp.connect(pan);
      pan.connect(this.gardenSend);

      const patterns = [
        [2100, 2550, 2320, 2780],
        [2400, 2150, 2600],
        [1950, 2300, 2680, 2400],
        [2620, 2380, 2100]
      ];
      const pat = patterns[Math.floor(Math.random() * patterns.length)];
      const shift = 0.92 + Math.random() * 0.16;

      pat.forEach((hz, i) => {
        const t = now + i * (0.145 + Math.random() * 0.055);
        const dur = 0.11 + Math.random() * 0.05;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const f = hz * shift;
        osc.frequency.setValueAtTime(f * 0.95, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.07, t + dur * 0.45);
        osc.frequency.exponentialRampToValueAtTime(f * 0.97, t + dur);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime((0.034 + Math.random() * 0.012) * volScale, t + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(g);
        g.connect(lp);
        osc.start(t);
        osc.stop(t + dur + 0.03);
      });
    }

    playMorningFinch(volScale = 1.0) {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner((Math.random() < 0.5 ? -0.6 : 0.6) + (Math.random() - 0.5) * 0.25);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3000;
      lp.connect(pan);
      pan.connect(this.gardenSend);

      const notes = [
        { offset: 0.00, dur: 0.085, f1: 2450, f2: 2950 },
        { offset: 0.11, dur: 0.085, f1: 2680, f2: 3180 },
        { offset: 0.23, dur: 0.14,  f1: 2850, f2: 2520 }
      ];

      notes.forEach((n) => {
        const t = now + n.offset;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f1, t);
        osc.frequency.exponentialRampToValueAtTime(n.f2, t + n.dur);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.024 * volScale, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);

        osc.connect(g);
        g.connect(lp);
        osc.start(t);
        osc.stop(t + n.dur + 0.03);
      });
    }

    playSparrowChirp(volScale = 1.0) {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner((Math.random() - 0.5) * 1.4);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2500;
      lp.connect(pan);
      pan.connect(this.gardenSend);

      const count = Math.random() < 0.65 ? 2 : 3;
      const base = 1750 + Math.random() * 480;
      for (let i = 0; i < count; i++) {
        const t = now + i * (0.18 + Math.random() * 0.08);
        const dur = 0.095 + Math.random() * 0.045;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * 1.24, t + dur * 0.45);
        osc.frequency.exponentialRampToValueAtTime(base * 0.94, t + dur);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.03 * volScale, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(g);
        g.connect(lp);
        osc.start(t);
        osc.stop(t + dur + 0.03);
      }
    }

    playWindChime() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const scale = [77, 79, 81, 84, 86];
      const count = 2 + Math.floor(Math.random() * 2);
      const pan = this.createPanner((Math.random() - 0.5) * 1.1);
      pan.connect(this.gardenSend);

      for (let i = 0; i < count; i++) {
        const t = now + i * (0.28 + Math.random() * 0.24);
        const midi = scale[Math.floor(Math.random() * scale.length)];
        const freq = this.midiToHz(midi);
        const dur = 2.2;

        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.026, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(g);
        g.connect(pan);
        osc.start(t);
        osc.stop(t + dur + 0.04);
      }
    }

    playDewdrop() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner((Math.random() - 0.5) * 1.0);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const f = 600 + Math.random() * 260;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.58, now + 0.08);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.032, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(g);
      g.connect(pan);
      pan.connect(this.gardenSend);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    // =========================================================================
    // 2. 💐 БУКЕТЫ — Cozy Flower Shop, Petals, Shears & Bumblebee
    // =========================================================================

    // Little brass bell above the cozy florist shop door
    playShopDoorBell() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner(-0.55 + Math.random() * 0.25);
      pan.connect(this.gardenSend);

      const notes = [1480, 1760, 2217]; // F#6, A6, C#7 delicate brass chord
      const count = Math.random() < 0.5 ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const t = now + i * (0.14 + Math.random() * 0.06);
        const f = notes[i % notes.length] * (0.99 + Math.random() * 0.02);
        const dur = 1.45;

        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        o1.type = 'sine';
        o1.frequency.setValueAtTime(f, t);
        o2.type = 'sine';
        o2.frequency.setValueAtTime(f * 2.756, t); // real brass bell overtone

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.034, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        g2.gain.setValueAtTime(0.011, t);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

        o1.connect(g);
        o2.connect(g2);
        g2.connect(g);
        g.connect(pan);
        o1.start(t); o2.start(t);
        o1.stop(t + dur + 0.04); o2.stop(t + 0.4);
      }
    }

    // Cozy sunlit bumblebee drifting gently past the bouquet table (stereo panned, warm & fuzzy!)
    playBumblebeeBuzz() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const dur = 1.6 + Math.random() * 0.85;
      const startPan = Math.random() < 0.5 ? -0.78 : 0.78;
      const endPan = -startPan * (0.65 + Math.random() * 0.35);
      const pan = this.createPanner(startPan);
      if (pan.pan) {
        pan.pan.setValueAtTime(startPan, now);
        pan.pan.linearRampToValueAtTime(endPan, now + dur);
      }

      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      const baseHz = 138 + Math.random() * 20;
      osc.frequency.setValueAtTime(baseHz, now);
      osc.frequency.linearRampToValueAtTime(baseHz * 1.11, now + dur * 0.38);
      osc.frequency.linearRampToValueAtTime(baseHz * 0.96, now + dur * 0.75);
      osc.frequency.linearRampToValueAtTime(baseHz * 1.04, now + dur);

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(340, now);
      bp.frequency.linearRampToValueAtTime(490, now + dur * 0.5);
      bp.frequency.linearRampToValueAtTime(310, now + dur);
      bp.Q.value = 2.4;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 920;

      // Soft wing flutter modulation
      const wingMod = this.ctx.createGain();
      wingMod.gain.value = 0.78;
      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 19 + Math.random() * 4;
      const lfoDepth = this.ctx.createGain();
      lfoDepth.gain.value = 0.22;
      lfo.connect(lfoDepth);
      lfoDepth.connect(wingMod.gain);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.088, now + dur * 0.36);
      env.gain.linearRampToValueAtTime(0.068, now + dur * 0.68);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(bp);
      bp.connect(lp);
      lp.connect(wingMod);
      wingMod.connect(env);
      env.connect(pan);
      pan.connect(this.gardenGain);

      osc.start(now); lfo.start(now);
      osc.stop(now + dur + 0.05); lfo.stop(now + dur + 0.05);
    }

    // Florist stem snip + soft kraft paper / petal brush
    playFlowerSnipAndPaper() {
      if (!this.canPlayAmbient() || !this.softNoiseBuf) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner((Math.random() - 0.5) * 0.9);
      pan.connect(this.gardenGain);

      // Gentle kraft-paper / bouquet leaf rustle (2 soft sculpted brushes)
      const brushes = Math.random() < 0.55 ? 2 : 1;
      for (let i = 0; i < brushes; i++) {
        const t = now + i * 0.24;
        const src = this.ctx.createBufferSource();
        src.buffer = this.softNoiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1250 + i * 380, t);
        bp.frequency.exponentialRampToValueAtTime(1900, t + 0.16);
        bp.Q.value = 2.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.095, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.21);
        src.connect(bp);
        bp.connect(g);
        g.connect(pan);
        src.start(t, Math.random() * 1.4, 0.24);
      }

      // Optional crisp florist shear snip ("чик!")
      if (Math.random() < 0.6) {
        const st = now + brushes * 0.25 + 0.08;
        const src = this.ctx.createBufferSource();
        src.buffer = this.softNoiseBuf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 3100;
        hp.Q.value = 3.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.11, st + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.055);
        src.connect(hp);
        hp.connect(g);
        g.connect(pan);
        src.start(st, Math.random() * 1.2, 0.07);

        const ping = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        ping.type = 'sine';
        ping.frequency.setValueAtTime(3650, st);
        ping.frequency.exponentialRampToValueAtTime(2400, st + 0.045);
        pg.gain.setValueAtTime(0.0001, st);
        pg.gain.linearRampToValueAtTime(0.018, st + 0.004);
        pg.gain.exponentialRampToValueAtTime(0.0001, st + 0.05);
        ping.connect(pg);
        pg.connect(pan);
        ping.start(st);
        ping.stop(st + 0.06);
      }
    }

    // =========================================================================
    // 3. 🍲 КУХНЯ — Cozy Cooking: Simmer Bubbles, Steam Puff, Chop & Stir
    // =========================================================================

    // Gentle bubbling soup pot ("буль-буль")
    playSimmerBubbles() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner(-0.28 + (Math.random() - 0.5) * 0.45);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1250;
      lp.connect(pan);
      pan.connect(this.gardenSend);

      const count = 4 + Math.floor(Math.random() * 4);
      let offset = 0;
      for (let i = 0; i < count; i++) {
        offset += 0.14 + Math.random() * 0.28;
        const t = now + offset;
        const dur = 0.045 + Math.random() * 0.032;
        const fStart = 210 + Math.random() * 180;
        const fEnd = fStart * (1.85 + Math.random() * 0.55);

        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fStart, t);
        osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.045 + Math.random() * 0.02, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(g);
        g.connect(lp);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      }
    }

    // Soft rhythmic wooden cutting-board chops or wooden spoon ceramic bowl stir
    playKitchenPrepWood() {
      if (!this.canPlayAmbient() || !this.softNoiseBuf) return;
      const now = this.ctx.currentTime;
      const isChop = Math.random() < 0.58;
      const pan = this.createPanner(isChop ? 0.38 : -0.35);
      pan.connect(this.gardenGain);

      if (isChop) {
        const taps = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < taps; i++) {
          const t = now + i * (0.21 + Math.random() * 0.04);
          // Warm wooden board resonance
          const wood = this.ctx.createOscillator();
          const wg = this.ctx.createGain();
          wood.type = 'triangle';
          wood.frequency.setValueAtTime(340 + Math.random() * 45, t);
          wood.frequency.exponentialRampToValueAtTime(165, t + 0.045);
          wg.gain.setValueAtTime(0.0001, t);
          wg.gain.linearRampToValueAtTime(0.052, t + 0.004);
          wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
          wood.connect(wg);
          wg.connect(pan);
          wood.start(t); wood.stop(t + 0.065);

          // Tiny knife-tap transient
          const src = this.ctx.createBufferSource();
          src.buffer = this.softNoiseBuf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1350;
          bp.Q.value = 2.0;
          const ng = this.ctx.createGain();
          ng.gain.setValueAtTime(0.0001, t);
          ng.gain.linearRampToValueAtTime(0.11, t + 0.005);
          ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
          src.connect(bp); bp.connect(ng); ng.connect(pan);
          src.start(t, Math.random() * 1.4, 0.04);
        }
      } else {
        // Gentle wooden spoon stir & ceramic bowl clink
        const clinks = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < clinks; i++) {
          const t = now + i * (0.34 + Math.random() * 0.12);
          const f = 1780 + Math.random() * 240;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.028, t + 0.005);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
          osc.connect(g); g.connect(pan);
          osc.start(t); osc.stop(t + 0.21);
        }
      }
    }

    // Brief warm butter-pan crackle puff (low Q, warm range, zero whistling resonance!)
    playKitchenSteamSizzle() {
      if (!this.canPlayAmbient() || !this.softNoiseBuf) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner(-0.2 + Math.random() * 0.4);
      pan.connect(this.gardenSend);

      const dur = 0.48 + Math.random() * 0.24;
      const src = this.ctx.createBufferSource();
      src.buffer = this.softNoiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1520, now);
      bp.frequency.exponentialRampToValueAtTime(1020, now + dur);
      bp.Q.value = 0.85;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.048, now + dur * 0.28);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bp); bp.connect(g); g.connect(pan);
      src.start(now, Math.random() * 1.2, dur + 0.05);

      // 4 tiny warm butter-sizzle micro-pops
      for (let i = 0; i < 4; i++) {
        const pt = now + 0.07 + Math.random() * (dur - 0.12);
        const pSrc = this.ctx.createBufferSource();
        pSrc.buffer = this.softNoiseBuf;
        const pBp = this.ctx.createBiquadFilter();
        pBp.type = 'bandpass';
        pBp.frequency.value = 2600 + Math.random() * 900;
        pBp.Q.value = 1.8;
        const pg = this.ctx.createGain();
        pg.gain.setValueAtTime(0.0001, pt);
        pg.gain.linearRampToValueAtTime(0.068, pt + 0.003);
        pg.gain.exponentialRampToValueAtTime(0.0001, pt + 0.018);
        pSrc.connect(pBp); pBp.connect(pg); pg.connect(pan);
        pSrc.start(pt, Math.random() * 1.5, 0.025);
      }
    }

    // Warm ceramic pot lid or wooden ladle settling softly on the counter (zero whistle!)
    playCeramicPotSettle() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner(-0.35 + Math.random() * 0.55);
      pan.connect(this.gardenSend);

      const hits = [
        { offset: 0.00, baseHz: 360, overHz: 940, vol: 0.036 },
        { offset: 0.11, baseHz: 320, overHz: 860, vol: 0.024 }
      ];
      hits.forEach((h) => {
        const t = now + h.offset;
        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        const g1 = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        o1.type = 'triangle';
        o1.frequency.setValueAtTime(h.baseHz + Math.random() * 30, t);
        o1.frequency.exponentialRampToValueAtTime(h.baseHz * 0.62, t + 0.075);

        o2.type = 'sine';
        o2.frequency.setValueAtTime(h.overHz + Math.random() * 55, t);
        o2.frequency.exponentialRampToValueAtTime(h.overHz * 0.88, t + 0.055);

        g1.gain.setValueAtTime(0.0001, t);
        g1.gain.linearRampToValueAtTime(h.vol, t + 0.005);
        g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);

        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.linearRampToValueAtTime(h.vol * 0.42, t + 0.004);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);

        o1.connect(g1); g1.connect(pan);
        o2.connect(g2); g2.connect(pan);
        o1.start(t); o2.start(t);
        o1.stop(t + 0.10); o2.stop(t + 0.08);
      });
    }

    // =========================================================================
    // 4. ☕ КАФЕШКА — Cozy Café Room Warmth, Menu/Table Life, Porcelain & Dining
    // =========================================================================

    // Soft distant warm bistro room bloom (deeply low-passed <= 520 Hz: ZERO synthetic voices, ZERO hiss!)
    playCafeWarmMurmur() {
      if (!this.canPlayAmbient() || !this.softNoiseBuf) return;
      const now = this.ctx.currentTime;
      const side = Math.random() < 0.5 ? -1 : 1;

      for (let i = 0; i < 2; i++) {
        const t = now + i * (0.34 + Math.random() * 0.22);
        const dur = 1.35 + Math.random() * 0.55;
        const pan = this.createPanner(side * (i === 0 ? 0.52 : -0.44));

        const src = this.ctx.createBufferSource();
        src.buffer = this.softNoiseBuf;

        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(290 + i * 75 + Math.random() * 50, t);
        bp.Q.value = 0.72;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 520;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.036, t + dur * 0.42);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        src.connect(bp);
        bp.connect(lp);
        lp.connect(g);
        g.connect(pan);
        pan.connect(this.gardenSend);

        src.start(t, Math.random() * 1.1, dur + 0.06);
      }
    }

    // Cozy café guest life: turning a menu/book page OR setting a ceramic mug softly on a wooden table
    playCafePageAndTable() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner((Math.random() - 0.5) * 1.1);
      pan.connect(this.gardenSend);

      if (Math.random() < 0.52 && this.softNoiseBuf) {
        // Gentle café menu / book page flip
        const dur = 0.22;
        const src = this.ctx.createBufferSource();
        src.buffer = this.softNoiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1150, now);
        bp.frequency.exponentialRampToValueAtTime(1750, now + dur);
        bp.Q.value = 1.4;

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2200;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.062, now + 0.055);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(pan);
        src.start(now, Math.random() * 1.4, dur + 0.04);
      } else {
        // Warm wooden bistro table mug set-down (muffled wood tap + soft ceramic touch)
        const wood = this.ctx.createOscillator();
        const wg = this.ctx.createGain();
        wood.type = 'triangle';
        wood.frequency.setValueAtTime(220 + Math.random() * 35, now);
        wood.frequency.exponentialRampToValueAtTime(108, now + 0.055);
        wg.gain.setValueAtTime(0.0001, now);
        wg.gain.linearRampToValueAtTime(0.048, now + 0.005);
        wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
        wood.connect(wg); wg.connect(pan);
        wood.start(now); wood.stop(now + 0.08);

        const mug = this.ctx.createOscillator();
        const mg = this.ctx.createGain();
        mug.type = 'sine';
        mug.frequency.setValueAtTime(980 + Math.random() * 140, now + 0.004);
        mg.gain.setValueAtTime(0.0001, now + 0.004);
        mg.gain.linearRampToValueAtTime(0.018, now + 0.01);
        mg.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        mug.connect(mg); mg.connect(pan);
        mug.start(now + 0.004); mug.stop(now + 0.11);
      }
    }

    // Porcelain cup placed on saucer or delicate teaspoon stirring coffee/tea
    playCupAndSaucerClink() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner((Math.random() - 0.5) * 1.15);
      pan.connect(this.gardenSend);

      const isSpoonStir = Math.random() < 0.52;
      const hits = isSpoonStir ? (2 + Math.floor(Math.random() * 2)) : 1;

      for (let i = 0; i < hits; i++) {
        const t = now + i * (0.19 + Math.random() * 0.09);
        const f1 = isSpoonStir ? (2850 + Math.random() * 350) : (2050 + Math.random() * 260);
        const f2 = f1 * 1.64;

        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        const g1 = this.ctx.createGain();
        const g2 = this.ctx.createGain();

        o1.type = 'sine'; o1.frequency.setValueAtTime(f1, t);
        o2.type = 'sine'; o2.frequency.setValueAtTime(f2, t);

        g1.gain.setValueAtTime(0.0001, t);
        g1.gain.linearRampToValueAtTime(isSpoonStir ? 0.024 : 0.032, t + 0.004);
        g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);

        g2.gain.setValueAtTime(0.0001, t);
        g2.gain.linearRampToValueAtTime(0.014, t + 0.003);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);

        o1.connect(g1); g1.connect(pan);
        o2.connect(g2); g2.connect(pan);
        o1.start(t); o2.start(t);
        o1.stop(t + 0.22); o2.stop(t + 0.14);
      }
    }

    // Dining ambience: warm tea pour into cup OR gentle dessert fork on plate + soft pastry crunch
    playCafeDiningAndPour() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner((Math.random() - 0.5) * 1.0);
      pan.connect(this.gardenSend);

      if (Math.random() < 0.48) {
        // Warm tea/coffee pour rising in pitch as cup fills
        const bubbles = 8;
        for (let i = 0; i < bubbles; i++) {
          const t = now + i * 0.115 + Math.random() * 0.025;
          const f = 380 + i * 58 + Math.random() * 45;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t);
          osc.frequency.exponentialRampToValueAtTime(f * 1.48, t + 0.065);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.026, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
          osc.connect(g); g.connect(pan);
          osc.start(t); osc.stop(t + 0.09);
        }
      } else {
        // Gentle dessert fork tap on porcelain plate + tiny soft pastry bite
        const tap = this.ctx.createOscillator();
        const tg = this.ctx.createGain();
        tap.type = 'sine';
        tap.frequency.setValueAtTime(2480 + Math.random() * 250, now);
        tg.gain.setValueAtTime(0.0001, now);
        tg.gain.linearRampToValueAtTime(0.024, now + 0.004);
        tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
        tap.connect(tg); tg.connect(pan);
        tap.start(now); tap.stop(now + 0.15);

        if (this.softNoiseBuf) {
          for (let i = 0; i < 3; i++) {
            const ct = now + 0.22 + i * 0.13;
            const src = this.ctx.createBufferSource();
            src.buffer = this.softNoiseBuf;
            const bp = this.ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = 1850 + Math.random() * 450;
            bp.Q.value = 2.4;
            const cg = this.ctx.createGain();
            cg.gain.setValueAtTime(0.0001, ct);
            cg.gain.linearRampToValueAtTime(0.072, ct + 0.012);
            cg.gain.exponentialRampToValueAtTime(0.0001, ct + 0.068);
            src.connect(bp); bp.connect(cg); cg.connect(pan);
            src.start(ct, Math.random() * 1.2, 0.08);
          }
        }
      }
    }

    // =========================================================================
    // 5. 🏡 ДОМИК — Evening Window Street, Warm Lamp Glow, Moth Flutter & Clock
    // =========================================================================

    // Soft cozy evening cricket outside the window
    playOutsideEveningCricket() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner(Math.random() < 0.5 ? -0.78 : 0.78);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3900;
      lp.connect(pan);
      pan.connect(this.gardenSend);

      const chirps = 3 + Math.floor(Math.random() * 2);
      const baseHz = 3650 + Math.random() * 240;
      for (let i = 0; i < chirps; i++) {
        const t = now + i * 0.145;
        const dur = 0.088;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseHz, t);

        const trillMod = this.ctx.createGain();
        trillMod.gain.value = 0.65;
        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 38;
        const ld = this.ctx.createGain();
        ld.gain.value = 0.35;
        lfo.connect(ld); ld.connect(trillMod.gain);

        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.018, t + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(trillMod); trillMod.connect(env); env.connect(lp);
        osc.start(t); lfo.start(t);
        osc.stop(t + dur + 0.02); lfo.stop(t + dur + 0.02);
      }
    }

    // Distant street breeze brushing curtains / dreamy faraway evening town chime
    playOutsideStreetBreeze() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner(-0.72 + Math.random() * 0.25);
      pan.connect(this.gardenSend);

      if (Math.random() < 0.55 && this.softNoiseBuf) {
        const dur = 1.5;
        const src = this.ctx.createBufferSource();
        src.buffer = this.softNoiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(360, now);
        bp.frequency.linearRampToValueAtTime(580, now + dur * 0.45);
        bp.frequency.linearRampToValueAtTime(320, now + dur);
        bp.Q.value = 1.5;

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.082, now + dur * 0.42);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(bp); bp.connect(g); g.connect(pan);
        src.start(now, Math.random() * 0.9, dur + 0.05);
      } else {
        // Ultra-distant dreamy evening street / garden chime
        const f = Math.random() < 0.5 ? 392 : 440;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.022, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        osc.connect(g); g.connect(pan);
        osc.start(now); osc.stop(now + 2.5);
      }
    }

    // Warm bedside lamp glow sparkle & tiny vintage lamp pull-chain click
    playLampGlowSparkle() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner(0.45 + (Math.random() - 0.5) * 0.3);
      pan.connect(this.gardenSend);

      // Tiny cozy vintage lamp filament shimmer (2-3 velvety warm light chimes)
      const tones = [1174.66, 1396.91, 1760, 2093]; // D6, F6, A6, C7 warm fairy light
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const t = now + i * (0.24 + Math.random() * 0.16);
        const f = tones[Math.floor(Math.random() * tones.length)];
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);

        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.017, t + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);

        osc.connect(g); g.connect(pan);
        osc.start(t); osc.stop(t + 1.42);
      }
    }

    // Silky tiny night moth / firefly fluttering gently near the warm lamp!
    playMothFlutter() {
      if (!this.canPlayAmbient() || !this.softNoiseBuf) return;
      const now = this.ctx.currentTime;
      const dur = 0.72 + Math.random() * 0.45;
      const pStart = 0.15 + Math.random() * 0.5;
      const pEnd = pStart - 0.45 + Math.random() * 0.3;
      const pan = this.createPanner(pStart);
      if (pan.pan) {
        pan.pan.setValueAtTime(pStart, now);
        pan.pan.linearRampToValueAtTime(Math.max(-0.85, Math.min(0.85, pEnd)), now + dur);
      }

      const src = this.ctx.createBufferSource();
      src.buffer = this.softNoiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(620 + Math.random() * 220, now);
      bp.Q.value = 1.9;

      // Rapid silky wingbeat amplitude modulation (28-34 Hz flutter)
      const mod = this.ctx.createGain();
      mod.gain.value = 0.55;
      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 28 + Math.random() * 7;
      const ld = this.ctx.createGain();
      ld.gain.value = 0.45;
      lfo.connect(ld); ld.connect(mod.gain);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.14, now + dur * 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bp); bp.connect(mod); mod.connect(env); env.connect(pan);
      pan.connect(this.gardenGain);

      src.start(now, Math.random() * 1.2, dur + 0.05);
      lfo.start(now); lfo.stop(now + dur + 0.05);
    }

    // Soft muffled wooden cottage clock (4 cozy ticks, fades in and out so it's comforting)
    playWallClockTicks() {
      if (!this.canPlayAmbient()) return;
      const now = this.ctx.currentTime;
      const pan = this.createPanner(-0.32);
      pan.connect(this.gardenGain);

      for (let i = 0; i < 4; i++) {
        const t = now + i * 0.56;
        const isTick = i % 2 === 0;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(isTick ? 920 : 760, t);
        osc.frequency.exponentialRampToValueAtTime(isTick ? 420 : 350, t + 0.018);

        const shape = (i === 0 || i === 3) ? 0.55 : 1.0;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.026 * shape, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);

        osc.connect(g); g.connect(pan);
        osc.start(t); osc.stop(t + 0.03);
      }
    }

    // =========================================================================
    // 🐱 COZY CAT SOUNDS (ALL 5 ROOMS — routed through Row 1: Place + Cats!)
    // =========================================================================

    // Warm audible cat purr (multi-harmonic so laptop/PC speakers reproduce it clearly!)
    playCozyPurr(stronger = false, distanceScale = 1.0) {
      if (!this.canPlayAmbient(stronger)) return;
      if (!stronger && this.totalActiveCats <= 0) return;
      const now = this.ctx.currentTime;
      const dur = stronger ? 2.4 : 3.4;
      const pan = this.createPanner((Math.random() - 0.5) * 0.75);

      // Warm chest harmonics: 62 Hz (depth) + 124 Hz (body) + 186 Hz (laptop speaker clarity!)
      const f0 = 58 + Math.random() * 6;
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const o3 = this.ctx.createOscillator();
      o1.type = 'sine';     o1.frequency.value = f0;
      o2.type = 'triangle'; o2.frequency.value = f0 * 2;
      o3.type = 'sine';     o3.frequency.value = f0 * 3;

      const mix = this.ctx.createGain();
      const g1 = this.ctx.createGain(); g1.gain.value = 0.55;
      const g2 = this.ctx.createGain(); g2.gain.value = 0.72;
      const g3 = this.ctx.createGain(); g3.gain.value = 0.34;
      o1.connect(g1); g1.connect(mix);
      o2.connect(g2); g2.connect(mix);
      o3.connect(g3); g3.connect(mix);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;

      // Iconic 24-26 Hz purr flutter vibration!
      const modGain = this.ctx.createGain();
      modGain.gain.value = 0.52;
      const flutter = this.ctx.createOscillator();
      flutter.type = 'sine';
      flutter.frequency.value = 24.5 + Math.random() * 2.5;
      const flutterDepth = this.ctx.createGain();
      flutterDepth.gain.value = 0.48;
      flutter.connect(flutterDepth);
      flutterDepth.connect(modGain.gain);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      const peak = (stronger ? 0.22 : 0.135) * distanceScale;
      const breaths = stronger ? 2 : 3;
      const seg = dur / breaths;
      for (let i = 0; i < breaths; i++) {
        const s = now + i * seg;
        env.gain.linearRampToValueAtTime(peak, s + seg * 0.42);
        env.gain.linearRampToValueAtTime(peak * 0.28, s + seg * 0.90);
      }
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      mix.connect(lp);
      lp.connect(modGain);
      modGain.connect(env);
      env.connect(pan);
      pan.connect(this.gardenGain);

      o1.start(now); o2.start(now); o3.start(now); flutter.start(now);
      o1.stop(now + dur + 0.05); o2.stop(now + dur + 0.05);
      o3.stop(now + dur + 0.05); flutter.stop(now + dur + 0.05);
    }

    // Soft wooden floor cat paw steps (audible warm wood mid-lows)
    playCatPawSteps(distanceScale = 1.0, ignoreCount = false) {
      if (!this.canPlayAmbient(ignoreCount) || !this.softNoiseBuf) return;
      if (!ignoreCount && this.totalActiveCats <= 0) return;
      const now = this.ctx.currentTime;
      const steps = ignoreCount ? 3 : (4 + Math.floor(Math.random() * 2));
      const startPan = (Math.random() - 0.5) * 0.85;
      const dir = startPan > 0 ? -0.14 : 0.14;

      for (let i = 0; i < steps; i++) {
        const t = now + i * (0.19 + Math.random() * 0.05);
        const pan = this.createPanner(Math.max(-0.85, Math.min(0.85, startPan + dir * i)));
        const src = this.ctx.createBufferSource();
        src.buffer = this.softNoiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 310 + Math.random() * 90;
        bp.Q.value = 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.18 * distanceScale, t + 0.007);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

        src.connect(bp);
        bp.connect(g);
        g.connect(pan);
        pan.connect(this.gardenGain);
        src.start(t, Math.random() * 1.5, 0.07);
      }
    }

    // Sweet realistic cozy cat meow / greeting trill ("мрр-мяу" / "мяу")
    playSoftMeow(options = {}) {
      const greeting = Boolean(options.greeting);
      const distanceScale = options.distanceScale ?? 1.0;
      if (!this.canPlayAmbient(greeting)) return;
      if (!greeting && this.totalActiveCats <= 0) return;

      const now = this.ctx.currentTime;
      const dur = greeting ? (0.46 + Math.random() * 0.10) : (0.42 + Math.random() * 0.14);
      const pan = this.createPanner((Math.random() - 0.5) * 0.78);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2650;
      lp.connect(pan);
      pan.connect(this.gardenSend);

      const base = 470 + Math.random() * 85;
      const oscSaw = this.ctx.createOscillator();
      const oscTri = this.ctx.createOscillator();
      oscSaw.type = 'sawtooth';
      oscTri.type = 'triangle';

      if (greeting) {
        // Happy upward greeting "мрр-мяу!"
        oscSaw.frequency.setValueAtTime(base * 0.86, now);
        oscSaw.frequency.exponentialRampToValueAtTime(base * 1.32, now + dur * 0.42);
        oscSaw.frequency.exponentialRampToValueAtTime(base * 1.08, now + dur);
      } else {
        // Gentle cozy "мяу~"
        oscSaw.frequency.setValueAtTime(base * 0.90, now);
        oscSaw.frequency.exponentialRampToValueAtTime(base * 1.24, now + dur * 0.34);
        oscSaw.frequency.exponentialRampToValueAtTime(base * 0.88, now + dur);
      }
      oscTri.frequency.setValueAtTime(oscSaw.frequency.value, now);
      if (greeting) {
        oscTri.frequency.exponentialRampToValueAtTime(base * 1.32, now + dur * 0.42);
        oscTri.frequency.exponentialRampToValueAtTime(base * 1.08, now + dur);
      } else {
        oscTri.frequency.exponentialRampToValueAtTime(base * 1.24, now + dur * 0.34);
        oscTri.frequency.exponentialRampToValueAtTime(base * 0.88, now + dur);
      }

      // Optional cute cat trill vibrato at the start of greeting ("мрр-мяу")
      let trillOsc = null;
      if (greeting || Math.random() < 0.45) {
        trillOsc = this.ctx.createOscillator();
        const trillGain = this.ctx.createGain();
        trillOsc.type = 'sine';
        trillOsc.frequency.value = 27;
        trillGain.gain.setValueAtTime(24, now);
        trillGain.gain.exponentialRampToValueAtTime(0.5, now + 0.16);
        trillOsc.connect(trillGain);
        trillGain.connect(oscSaw.frequency);
        trillGain.connect(oscTri.frequency);
        trillOsc.start(now);
        trillOsc.stop(now + 0.18);
      }

      const srcMix = this.ctx.createGain();
      const sG = this.ctx.createGain(); sG.gain.value = 0.45;
      const tG = this.ctx.createGain(); tG.gain.value = 0.55;
      oscSaw.connect(sG); sG.connect(srcMix);
      oscTri.connect(tG); tG.connect(srcMix);

      // Dual vowel formants for genuine soft cat voice ("m -> a -> u")
      const f1 = this.ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.frequency.setValueAtTime(680, now);
      f1.frequency.exponentialRampToValueAtTime(1240, now + dur * 0.36);
      f1.frequency.exponentialRampToValueAtTime(580, now + dur);
      f1.Q.value = 3.0;

      const f2 = this.ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.setValueAtTime(1750, now);
      f2.frequency.exponentialRampToValueAtTime(2350, now + dur * 0.38);
      f2.frequency.exponentialRampToValueAtTime(1320, now + dur);
      f2.Q.value = 3.8;

      const f2Gain = this.ctx.createGain();
      f2Gain.gain.value = 0.42;

      const env = this.ctx.createGain();
      const peak = (greeting ? 0.19 : 0.14) * distanceScale;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.055);
      env.gain.exponentialRampToValueAtTime(peak * 0.48, now + dur * 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      srcMix.connect(f1); f1.connect(env);
      srcMix.connect(f2); f2.connect(f2Gain); f2Gain.connect(env);
      env.connect(lp);

      oscSaw.start(now); oscTri.start(now);
      oscSaw.stop(now + dur + 0.05); oscTri.stop(now + dur + 0.05);
    }

    // Distinct cozy arrival cue whenever a cat enters a room (lured, chest unlock, or wanders in!)
    playCatArrival() {
      if (!this.enabled || this.gardenVol <= 0.005) return;
      if (!this.ctx && !this.initContext()) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.playCatPawSteps(0.9, true);
      const id1 = setTimeout(() => {
        if (!this.enabled) return;
        this.playSoftMeow({ greeting: true, distanceScale: 1.0 });
      }, 280);
      const id2 = setTimeout(() => {
        if (!this.enabled) return;
        this.playCozyPurr(true, 0.85);
      }, 820);
      this.ambientTimers.push(id1, id2);
    }

    // =========================================================================
    // Per-Room Ambient Soundscape Scheduler (Zero static, 100% room-specific!)
    // =========================================================================
    scheduleAmbientEvents(playWelcome = false) {
      this.clearAmbientTimers();
      const room = this.currentRoom || 'greenhouse';

      const loop = (fn, minMs, maxMs, firstMs) => {
        const next = (delay) => {
          const id = setTimeout(() => {
            if (!this.isRunning || this.currentRoom !== room) return;
            fn();
            next(minMs + Math.random() * (maxMs - minMs));
          }, delay);
          this.ambientTimers.push(id);
        };
        next(firstMs + Math.random() * 2000);
      };

      // Quick subtle welcome ambience cue when entering a room so it feels alive right away
      if (playWelcome) {
        const welcomeId = setTimeout(() => {
          if (!this.isRunning || this.currentRoom !== room) return;
          if (room === 'greenhouse') this.playSongbirdWarble();
          else if (room === 'bouquets') this.playShopDoorBell();
          else if (room === 'kitchen') this.playSimmerBubbles();
          else if (room === 'cafe') this.playCupAndSaucerClink();
          else if (room === 'home') this.playLampGlowSparkle();
        }, 420);
        this.ambientTimers.push(welcomeId);
      }

      // --- Room-Specific Place Ambience ---
      if (room === 'greenhouse') {
        loop(() => {
          const r = Math.random();
          if (r < 0.45) this.playSongbirdWarble();
          else if (r < 0.78) this.playSparrowChirp();
          else this.playMorningFinch();
        }, 6500, 14500, 1600);
        loop(() => this.playWindChime(), 14500, 26000, 5000);
        loop(() => this.playDewdrop(), 16000, 30000, 9200);
      } else if (room === 'bouquets') {
        loop(() => this.playBumblebeeBuzz(), 10500, 19500, 2600);
        loop(() => this.playFlowerSnipAndPaper(), 7500, 15000, 4800);
        loop(() => this.playShopDoorBell(), 19000, 34000, 11500);
        loop(() => this.playSparrowChirp(0.55), 15000, 26000, 7500);
      } else if (room === 'kitchen') {
        loop(() => this.playSimmerBubbles(), 5200, 9800, 1800);
        loop(() => this.playKitchenPrepWood(), 8500, 15500, 4200);
        loop(() => this.playKitchenSteamSizzle(), 11500, 20000, 7600);
        loop(() => this.playCeramicPotSettle(), 13500, 24000, 10800);
      } else if (room === 'cafe') {
        loop(() => this.playCupAndSaucerClink(), 6200, 12200, 1900);
        loop(() => this.playCafeDiningAndPour(), 8200, 14800, 4800);
        loop(() => this.playCafePageAndTable(), 9500, 17500, 7600);
        loop(() => this.playCafeWarmMurmur(), 12000, 21000, 9800);
      } else if (room === 'home') {
        loop(() => this.playOutsideEveningCricket(), 10500, 19000, 2400);
        loop(() => this.playMothFlutter(), 9500, 18000, 5200);
        loop(() => this.playLampGlowSparkle(), 12000, 22000, 8200);
        loop(() => this.playOutsideStreetBreeze(), 15000, 26000, 11800);
        loop(() => this.playWallClockTicks(), 18000, 31000, 15000);
      }

      // --- Background Cat Presence (ALL 5 ROOMS — tied to Place Ambience / Row 1!) ---
      loop(() => {
        if (this.roomCatsCount > 0) {
          this.playCozyPurr(false, 1.0);
        } else if (this.totalActiveCats > 0 && Math.random() < 0.4) {
          this.playCozyPurr(false, 0.42);
        }
      }, 12500, 23000, 3600);

      loop(() => {
        if (this.roomCatsCount > 0) {
          this.playSoftMeow({ greeting: false, distanceScale: 1.0 });
        } else if (this.totalActiveCats > 0 && Math.random() < 0.35) {
          this.playSoftMeow({ greeting: false, distanceScale: 0.42 });
        }
      }, 19000, 34000, 7200);

      loop(() => {
        if (this.roomCatsCount > 0) {
          this.playCatPawSteps(1.0);
        }
      }, 22000, 38000, 11000);
    }

    clearAmbientTimers() {
      this.ambientTimers.forEach((id) => clearTimeout(id));
      this.ambientTimers = [];
    }

    // ===== Distinct Per-Room Instrument Voices (100% Untouched!) =====
    playFeltNote(midi, delaySec = 0, velocity = 0.11, decaySec = 3.4) {
      if (!this.ctx || !this.pianoSend || this.pianoVol <= 0.005) return;
      const theme = this.getActiveTheme();
      const inst = theme.instrument || 'felt';
      const now = this.ctx.currentTime + delaySec;
      const freq = this.midiToHz(midi);

      const vg = this.ctx.createGain();
      vg.connect(this.pianoSend);

      if (inst === 'musicbox') {
        vg.gain.setValueAtTime(0.0001, now);
        vg.gain.linearRampToValueAtTime(velocity * 0.95, now + 0.008);
        vg.gain.exponentialRampToValueAtTime(velocity * 0.25, now + decaySec * 0.32);
        vg.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);

        const o1 = this.ctx.createOscillator();
        o1.type = 'sine';
        o1.frequency.setValueAtTime(freq, now);
        o1.connect(vg);

        const o2 = this.ctx.createOscillator();
        const hg = this.ctx.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(freq * 3, now);
        hg.gain.setValueAtTime(0.26, now);
        hg.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        o2.connect(hg);
        hg.connect(vg);

        o1.start(now); o2.start(now);
        o1.stop(now + decaySec + 0.05); o2.stop(now + 0.42);
        return;
      }

      if (inst === 'marimba') {
        const dur = Math.min(1.2, decaySec);
        vg.gain.setValueAtTime(0.0001, now);
        vg.gain.linearRampToValueAtTime(velocity * 1.15, now + 0.007);
        vg.gain.exponentialRampToValueAtTime(velocity * 0.18, now + dur * 0.35);
        vg.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        const o1 = this.ctx.createOscillator();
        o1.type = 'triangle';
        o1.frequency.setValueAtTime(freq, now);
        o1.connect(vg);

        const o2 = this.ctx.createOscillator();
        const hg = this.ctx.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(freq * 4, now);
        hg.gain.setValueAtTime(0.16, now);
        hg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        o2.connect(hg);
        hg.connect(vg);

        o1.start(now); o2.start(now);
        o1.stop(now + dur + 0.05); o2.stop(now + 0.12);
        return;
      }

      if (inst === 'accordion') {
        const dur = Math.min(1.4, decaySec);
        vg.gain.setValueAtTime(0.0001, now);
        vg.gain.linearRampToValueAtTime(velocity * 0.72, now + 0.09);
        vg.gain.linearRampToValueAtTime(velocity * 0.56, now + dur * 0.72);
        vg.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1280;
        lp.connect(vg);

        const o1 = this.ctx.createOscillator();
        const o2 = this.ctx.createOscillator();
        o1.type = 'sawtooth';
        o2.type = 'triangle';
        o1.frequency.setValueAtTime(freq * 0.996, now);
        o2.frequency.setValueAtTime(freq * 1.004, now);
        const g1 = this.ctx.createGain(); g1.gain.value = 0.36;
        const g2 = this.ctx.createGain(); g2.gain.value = 0.64;
        o1.connect(g1); g1.connect(lp);
        o2.connect(g2); g2.connect(lp);

        o1.start(now); o2.start(now);
        o1.stop(now + dur + 0.05); o2.stop(now + dur + 0.05);
        return;
      }

      if (inst === 'kalimba') {
        vg.gain.setValueAtTime(0.0001, now);
        vg.gain.linearRampToValueAtTime(velocity * 0.95, now + 0.045);
        vg.gain.exponentialRampToValueAtTime(velocity * 0.38, now + decaySec * 0.5);
        vg.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);

        const o1 = this.ctx.createOscillator();
        o1.type = 'sine';
        o1.frequency.setValueAtTime(freq, now);
        o1.connect(vg);

        const o2 = this.ctx.createOscillator();
        const hg = this.ctx.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(freq * 2, now);
        hg.gain.setValueAtTime(0.12, now);
        hg.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        o2.connect(hg);
        hg.connect(vg);

        o1.start(now); o2.start(now);
        o1.stop(now + decaySec + 0.06); o2.stop(now + 0.7);
        return;
      }

      // Default: 🌿 Оранжерея original felt-piano voice (100% untouched!)
      vg.gain.setValueAtTime(0.0001, now);
      vg.gain.linearRampToValueAtTime(velocity, now + 0.032);
      vg.gain.exponentialRampToValueAtTime(velocity * 0.34, now + decaySec * 0.44);
      vg.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc1.connect(vg);

      const osc2 = this.ctx.createOscillator();
      const hg = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);
      hg.gain.setValueAtTime(0.18, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + decaySec * 0.45);
      osc2.connect(hg);
      hg.connect(vg);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + decaySec + 0.06);
      osc2.stop(now + decaySec + 0.06);
    }

    schedulePianoStep() {
      if (!this.isRunning || !this.enabled || !this.ctx || this.pianoVol <= 0.005) return;
      const theme = this.getActiveTheme();
      const phrases = theme.phrases;
      const phrase = phrases[this.phraseIndex % phrases.length];
      const bar = phrase[this.barIndex % phrase.length];
      const bpb = theme.beatsPerBar || 4;
      const beat = this.stepIndex % bpb;
      const jitter = () => Math.random() * 0.032;
      const dec = theme.decay || 3.4;

      if (beat === 0) {
        this.playFeltNote(bar.bass, 0, 0.108, dec + 0.9);
        bar.chord.slice(0, 3).forEach((n, idx) => {
          this.playFeltNote(n, 0.06 * (idx + 1) + jitter(), 0.062, dec + 0.3);
        });
      } else if (bpb === 3 && (beat === 1 || beat === 2)) {
        const wNote = bar.chord[beat % bar.chord.length];
        this.playFeltNote(wNote, jitter(), 0.044, dec * 0.72);
      } else if (bpb === 4 && beat === 2) {
        const inner = bar.chord[2] || bar.chord[1];
        this.playFeltNote(inner, jitter(), 0.05, dec * 0.85);
      }

      const melNote = bar.mel[beat];
      if (melNote && Math.random() < 0.88) {
        this.playFeltNote(melNote, 0.04 + jitter(), 0.068 + Math.random() * 0.018, dec);
      }

      this.stepIndex += 1;
      if (this.stepIndex % bpb === 0) {
        this.barIndex += 1;
        if (this.barIndex % phrase.length === 0) {
          this.phraseIndex += 1;
        }
      }
    }

    restartPianoClock() {
      if (this.pianoTimer) {
        clearInterval(this.pianoTimer);
        this.pianoTimer = null;
      }
      if (!this.isRunning) return;
      const theme = this.getActiveTheme();
      this.pianoTimer = setInterval(() => this.schedulePianoStep(), theme.stepMs || 960);
    }

    applyVolumesImmediate() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const theme = this.getActiveTheme();
      const gTarget = this.perceptualGain(this.gardenVol) * 1.25 * (theme.gardenScale ?? 1.0);
      const pTarget = this.perceptualGain(this.pianoVol) * 0.95;

      this.gardenGain.gain.cancelScheduledValues(now);
      this.gardenGain.gain.setTargetAtTime(gTarget, now, 0.04);

      this.pianoGain.gain.cancelScheduledValues(now);
      this.pianoGain.gain.setTargetAtTime(pTarget, now, 0.04);

      const baseCutoff = theme.filterHz || 940;
      const cutoff = this.sunBoost ? Math.min(2400, baseCutoff + 280) : baseCutoff;
      this.pianoFilter.frequency.setTargetAtTime(cutoff, now, 0.35);
    }

    start() {
      if (!this.enabled) return;
      if (this.suspendTimer) {
        clearTimeout(this.suspendTimer);
        this.suspendTimer = null;
      }
      if (!this.initContext()) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(1.0, now + 0.16);
      this.applyVolumesImmediate();

      if (this.isRunning) return;
      this.isRunning = true;
      this.schedulePianoStep();
      this.restartPianoClock();
      this.scheduleAmbientEvents(true);
    }

    stop() {
      this.isRunning = false;
      if (this.pianoTimer) {
        clearInterval(this.pianoTimer);
        this.pianoTimer = null;
      }
      this.clearAmbientTimers();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0, now + 0.08);
        if (this.suspendTimer) clearTimeout(this.suspendTimer);
        this.suspendTimer = setTimeout(() => {
          if (!this.enabled && this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          }
        }, 110);
      }
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
      if (this.enabled) this.start();
      else this.stop();
    }

    setGardenVolume(val) {
      this.gardenVol = Math.max(0, Math.min(1, Number(val)));
      this.applyVolumesImmediate();
    }

    setPianoVolume(val) {
      this.pianoVol = Math.max(0, Math.min(1, Number(val)));
      this.applyVolumesImmediate();
    }

    setSunBoost(active) {
      this.sunBoost = Boolean(active);
      this.applyVolumesImmediate();
    }

    setActiveCatsCount(count) {
      const c = Math.max(0, Number(count) || 0);
      this.activeCatsCount = c;
      this.totalActiveCats = c;
      this.roomCatsCount = c;
    }

    setCatsState(roomCats, totalCats) {
      this.roomCatsCount = Math.max(0, Number(roomCats) || 0);
      this.totalActiveCats = Math.max(this.roomCatsCount, Number(totalCats) || 0);
      this.activeCatsCount = this.totalActiveCats;
    }

    setRoom(roomId) {
      const next = this.roomThemes[roomId] ? roomId : 'greenhouse';
      if (this.currentRoom === next) return;
      this.currentRoom = next;
      this.stepIndex = 0;
      this.barIndex = 0;
      this.phraseIndex = 0;
      this.applyVolumesImmediate();
      if (this.isRunning && this.enabled) {
        this.restartPianoClock();
        this.schedulePianoStep();
        this.scheduleAmbientEvents(true);
      }
    }
  }

  window.ConservatoryMusic = new ConservatoryAudio();
})();
