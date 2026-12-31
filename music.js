// ===== Real Recorded Study Jazz, Piano, Holiday & Cozy Ambience Engine (v131) =====
// Streams genuine studio-recorded MP3 tracks (Incompetech CC-BY 4.0 by Kevin MacLeod, BigSoundBank CC0, US Air Force bands public domain).
// One unified player across ALL rooms — switching rooms NEVER interrupts or resets playback.
(function () {
  const TRACKS = [
    // === 7 Starter Tracks (unlocked immediately across Holiday, Jazz, Piano & Nature!) ===
    {
      id: 'ny_deck_halls',
      name: 'Новогоднее пианино',
      icon: '🎄',
      category: 'holiday',
      season: 'ny',
      styleLabel: 'Новый год · пианино',
      src: './assets/audio/ny_deck_halls.mp3?v=131',
      credit: 'Kevin MacLeod — Deck the Halls A',
      starter: true
    },
    {
      id: 'ny_wish_bg',
      name: 'Зимняя сказка',
      icon: '✨',
      category: 'holiday',
      season: 'ny',
      styleLabel: 'Новый год · уют',
      src: './assets/audio/ny_wish_bg.mp3?v=131',
      credit: 'Kevin MacLeod — Wish Background',
      starter: true
    },
    {
      id: 'jazz_backbay',
      name: 'Вечерний джаз в кафе',
      icon: '🎷',
      category: 'jazz',
      styleLabel: 'Джаз для учёбы',
      src: './assets/audio/jazz_backbay.mp3?v=131',
      credit: 'Kevin MacLeod — Backbay Lounge',
      starter: true
    },
    {
      id: 'jazz_bossa',
      name: 'Босса-нова для учёбы',
      icon: '☕',
      category: 'jazz',
      styleLabel: 'Тёплый джаз',
      src: './assets/audio/jazz_bossa.mp3?v=131',
      credit: 'Kevin MacLeod — Bossa Antigua',
      starter: true
    },
    {
      id: 'piano_gymnopedie',
      name: 'Спокойное пианино (Сати)',
      icon: '🎹',
      category: 'piano',
      styleLabel: 'Соло-пианино',
      src: './assets/audio/piano_gymnopedie.mp3?v=131',
      credit: 'Erik Satie / Kevin MacLeod — Gymnopedie No. 1',
      starter: true
    },
    {
      id: 'nature_fireplace',
      name: 'Треск уютного камина',
      icon: '🔥',
      category: 'nature',
      styleLabel: 'Звук камина',
      src: './assets/audio/nature_fireplace.mp3?v=131',
      credit: 'BigSoundBank CC0 — Fireplace',
      starter: true,
      loopOnly: true
    },
    {
      id: 'nature_rain',
      name: 'Дождь за окном',
      icon: '🌧️',
      category: 'nature',
      styleLabel: 'Звук дождя',
      src: './assets/audio/nature_rain.mp3?v=131',
      credit: 'BigSoundBank CC0 — Rain on Terrace',
      starter: true,
      loopOnly: true
    },

    // === 5 Unlockable Bonus Tracks (earned via Chests & Level-Ups!) ===
    {
      id: 'ny_silent_night',
      name: 'Тихая рождественская ночь',
      icon: '🕯️',
      category: 'holiday',
      season: 'ny',
      styleLabel: 'Новый год · пианино',
      src: './assets/audio/ny_silent_night.mp3?v=131',
      credit: 'Kevin MacLeod — Silent Night',
      starter: false
    },
    {
      id: 'jazz_smooth',
      name: 'Мягкий полуночный джаз',
      icon: '🌙',
      category: 'jazz',
      styleLabel: 'Ночной джаз',
      src: './assets/audio/jazz_smooth.mp3?v=131',
      credit: 'Kevin MacLeod — Smooth Lovin',
      starter: false
    },
    {
      id: 'jazz_airport',
      name: 'Лёгкий лаунж-джаз',
      icon: '🎧',
      category: 'jazz',
      styleLabel: 'Джаз и виброфон',
      src: './assets/audio/jazz_airport.mp3?v=131',
      credit: 'Kevin MacLeod — Airport Lounge',
      starter: false
    },
    {
      id: 'jazz_lobby',
      name: 'Уютный виброфон и джаз',
      icon: '🍂',
      category: 'jazz',
      styleLabel: 'Лаунж-джаз',
      src: './assets/audio/jazz_lobby.mp3?v=131',
      credit: 'Kevin MacLeod — Lobby Time',
      starter: false
    },
    {
      id: 'piano_touching',
      name: 'Нежное пианино для конспектов',
      icon: '🌸',
      category: 'piano',
      styleLabel: 'Тихое пианино',
      src: './assets/audio/piano_touching.mp3?v=131',
      credit: 'Kevin MacLeod — Touching Moments',
      starter: false
    },

    // === 11 Seasonal & Multi-Theme Bonus Tracks (v223 — chests & level-ups, weighted by active season!) ===
    {
      id: 'ny_jingle_calm',
      name: 'Тихие зимние колокольчики',
      icon: '🔔',
      category: 'holiday',
      season: 'ny',
      styleLabel: 'Новый год · челеста',
      src: './assets/audio/ny_jingle_calm.mp3?v=224',
      credit: 'Kevin MacLeod — Jingle Bells (Calm)',
      starter: false
    },
    {
      id: 'ny_winter_chimes',
      name: 'Морозный перезвон',
      icon: '❄️',
      category: 'holiday',
      season: ['ny', 'winter'],
      styleLabel: 'Новый год · зима',
      src: './assets/audio/ny_winter_chimes.mp3?v=224',
      credit: 'Kevin MacLeod — Winter Chimes',
      starter: false
    },
    {
      id: 'winter_reflections',
      name: 'Снежные отражения',
      icon: '🌨️',
      category: 'piano',
      season: 'winter',
      styleLabel: 'Зимнее пианино',
      src: './assets/audio/winter_reflections.mp3?v=224',
      credit: 'Kevin MacLeod — Winter Reflections',
      starter: false
    },
    {
      id: 'valentine_heartwarming',
      name: 'Тёплое признание',
      icon: '💗',
      category: 'piano',
      season: 'valentine',
      styleLabel: 'Романтичное пианино',
      src: './assets/audio/valentine_heartwarming.mp3?v=224',
      credit: 'Kevin MacLeod — Heartwarming',
      starter: false
    },
    {
      id: 'sakura_cherry',
      name: 'Лепестки сакуры',
      icon: '🌸',
      category: 'piano',
      season: ['sakura', 'spring'],
      styleLabel: 'Весна · сакура',
      src: './assets/audio/sakura_cherry.mp3?v=224',
      credit: 'Kevin MacLeod — Cherry Blossom',
      starter: false
    },
    {
      id: 'sakura_ishikari',
      name: 'Сад у ручья',
      icon: '🎐',
      category: 'piano',
      season: ['sakura', 'spring'],
      styleLabel: 'Весна · кото и флейта',
      src: './assets/audio/sakura_ishikari.mp3?v=224',
      credit: 'Kevin MacLeod — Ishikari Lore',
      starter: false
    },
    {
      id: 'summer_midsummer',
      name: 'Летнее небо',
      icon: '☀️',
      category: 'piano',
      season: ['summer', 'summer_fest'],
      styleLabel: 'Лето · пианино',
      src: './assets/audio/summer_midsummer.mp3?v=224',
      credit: 'Kevin MacLeod — Midsummer Sky',
      starter: false
    },
    {
      id: 'summer_day',
      name: 'Солнечный день в саду',
      icon: '🌻',
      category: 'jazz',
      season: ['summer', 'summer_fest'],
      styleLabel: 'Живой джаз · When the Saints',
      src: './assets/audio/summer_saints.mp3?v=260',
      credit: 'When the Saints Go Marching In — Gateway Brass, USAF Band of the West (Public Domain)',
      starter: false
    },
    {
      id: 'autumn_day',
      name: 'Осенний чай и книга',
      icon: '🍁',
      category: 'piano',
      season: 'autumn',
      styleLabel: 'Осень · акустика',
      src: './assets/audio/autumn_day.mp3?v=224',
      credit: 'Kevin MacLeod — Autumn Day',
      starter: false
    },
    {
      id: 'halloween_goblin',
      name: 'Озорная осенняя сказка',
      icon: '🎃',
      category: 'holiday',
      season: ['halloween', 'autumn'],
      styleLabel: 'Хэллоуин · сказка',
      src: './assets/audio/halloween_goblin.mp3?v=224',
      credit: 'Kevin MacLeod — The Path of the Goblin King',
      starter: false
    },
    {
      id: 'piano_morning',
      name: 'Тихое утро с арфой',
      icon: '🌿',
      category: 'piano',
      styleLabel: 'Утро · гитара и арфа',
      src: './assets/audio/piano_morning.mp3?v=224',
      credit: 'Kevin MacLeod — Morning',
      starter: false
    }
  ];

  const STARTER_IDS = TRACKS.filter((t) => t.starter).map((t) => t.id);

  let audioEl = null;
  let running = false;
  let pendingPlay = false;
  let volume = 0.56;
  let playlistMode = 'all'; // 'all' | 'holiday' | 'jazz' | 'piano' | 'nature'
  let autoRotate = true;
  let unlockedSet = new Set(STARTER_IDS);
  let activeTrackId = TRACKS[0].id;
  let loadedTrackId = null;
  let fadeTimer = null;
  let onTrackChangeCb = null;

  function clampVol(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return volume;
    return Math.max(0, Math.min(1, n));
  }

  function findTrack(id) {
    return TRACKS.find((t) => t.id === id) || null;
  }

  function getActiveTrack() {
    const found = findTrack(activeTrackId);
    if (found && (found.starter || unlockedSet.has(found.id))) return found;
    activeTrackId = TRACKS[0].id;
    return TRACKS[0];
  }

  function getFilteredUnlockedTracks() {
    const unlocked = TRACKS.filter((t) => t.starter || unlockedSet.has(t.id));
    if (playlistMode === 'all') return unlocked;
    const filtered = unlocked.filter((t) => t.category === playlistMode);
    return filtered.length > 0 ? filtered : unlocked;
  }

  function ensureAudioElement() {
    if (audioEl) return audioEl;
    audioEl = new Audio();
    audioEl.preload = 'none';
    audioEl.crossOrigin = 'anonymous';
    audioEl.volume = 0;

    audioEl.addEventListener('ended', () => {
      if (!running) return;
      const cur = getActiveTrack();
      if (cur.loopOnly || !autoRotate) {
        audioEl.currentTime = 0;
        const p = audioEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        return;
      }
      // Auto-rotate to next unlocked track (skip nature sounds during 'all' music rotation unless user is in 'nature' filter)
      const pool = getFilteredUnlockedTracks().filter((t) => playlistMode === 'nature' || !t.loopOnly);
      const list = pool.length > 0 ? pool : getFilteredUnlockedTracks();
      if (list.length <= 1) {
        audioEl.currentTime = 0;
        const p = audioEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        return;
      }
      const idx = list.findIndex((t) => t.id === activeTrackId);
      const next = list[(idx + 1 + list.length) % list.length];
      setTrack(next.id, true);
    });

    return audioEl;
  }

  function rampVolume(targetVol, durationMs = 260, onDone = null) {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    if (!audioEl) {
      if (onDone) onDone();
      return;
    }
    const startVol = audioEl.volume;
    const endVol = clampVol(targetVol);
    if (durationMs <= 16 || Math.abs(endVol - startVol) < 0.005) {
      audioEl.volume = endVol;
      if (onDone) onDone();
      return;
    }
    const steps = Math.max(4, Math.round(durationMs / 25));
    let step = 0;
    fadeTimer = setInterval(() => {
      step += 1;
      const t = Math.min(1, step / steps);
      if (audioEl) {
        audioEl.volume = clampVol(startVol + (endVol - startVol) * t);
      }
      if (step >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        if (onDone) onDone();
      }
    }, 25);
  }

  function loadAndPlayActive(forceReload = false) {
    const el = ensureAudioElement();
    const tr = getActiveTrack();
    el.loop = Boolean(tr.loopOnly || !autoRotate);

    if (forceReload || loadedTrackId !== tr.id) {
      loadedTrackId = tr.id;
      el.pause();
      el.src = tr.src;
      el.load();
      el.currentTime = 0;
      el.volume = 0;
    }

    if (!running) return;
    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        pendingPlay = false;
        // Music may have been switched off while play() was still resolving
        if (!running) {
          stop();
          return;
        }
        rampVolume(volume, 320);
      }).catch(() => {
        // Browser blocked autoplay until next user gesture
        pendingPlay = running;
      });
    } else {
      pendingPlay = false;
      rampVolume(volume, 320);
    }
  }

  function start(opts = {}) {
    if (opts && opts.melody !== undefined) volume = clampVol(opts.melody);
    if (opts && opts.volume !== undefined) volume = clampVol(opts.volume);
    if (opts && Array.isArray(opts.unlockedTracks)) setUnlockedTracks(opts.unlockedTracks);
    if (opts && typeof opts.playlistMode === 'string') playlistMode = opts.playlistMode;
    if (opts && typeof opts.autoRotate === 'boolean') autoRotate = opts.autoRotate;
    if (opts && typeof opts.trackId === 'string' && opts.trackId) {
      const found = findTrack(opts.trackId);
      if (found && (found.starter || unlockedSet.has(found.id))) {
        activeTrackId = found.id;
      }
    }
    running = true;
    loadAndPlayActive(false);
  }

  function stop() {
    running = false;
    pendingPlay = false;
    if (!audioEl) return;
    rampVolume(0, 220, () => {
      if (!running && audioEl) {
        audioEl.pause();
      }
    });
  }

  function setVolumes(opts = {}) {
    if (opts && opts.melody !== undefined) volume = clampVol(opts.melody);
    if (opts && opts.volume !== undefined) volume = clampVol(opts.volume);
    if (running && audioEl) {
      if (pendingPlay || audioEl.paused) {
        loadAndPlayActive(false);
      } else {
        rampVolume(volume, 120);
      }
    }
  }

  function setTrack(trackId, notify = false) {
    const found = findTrack(trackId);
    if (!found) return getActiveTrack();
    if (!found.starter && !unlockedSet.has(found.id)) return getActiveTrack();
    const changed = activeTrackId !== found.id || loadedTrackId !== found.id;
    activeTrackId = found.id;
    if (running) {
      loadAndPlayActive(changed);
    } else if (audioEl && loadedTrackId !== found.id) {
      loadedTrackId = found.id;
      audioEl.src = found.src;
    }
    if (notify) {
      const cb = typeof window.ConservatoryMusic?.onTrackChange === 'function'
        ? window.ConservatoryMusic.onTrackChange
        : onTrackChangeCb;
      if (typeof cb === 'function') {
        try { cb(found); } catch {}
      }
    }
    return found;
  }

  function nextTrack() {
    const list = getFilteredUnlockedTracks();
    if (!list.length) return getActiveTrack();
    const idx = list.findIndex((t) => t.id === activeTrackId);
    const next = list[(idx + 1 + list.length) % list.length];
    return setTrack(next.id, true);
  }

  function setUnlockedTracks(ids = []) {
    unlockedSet = new Set(STARTER_IDS);
    if (Array.isArray(ids)) {
      ids.forEach((id) => {
        if (findTrack(id)) unlockedSet.add(id);
      });
    }
  }

  function setPlaylistMode(mode = 'all') {
    if (['all', 'holiday', 'jazz', 'piano', 'nature'].includes(mode)) {
      playlistMode = mode;
      const list = getFilteredUnlockedTracks();
      if (list.length && !list.some((t) => t.id === activeTrackId)) {
        setTrack(list[0].id, true);
      }
    }
  }

  function setAutoRotate(enabled = true) {
    autoRotate = Boolean(enabled);
    if (audioEl) {
      const cur = getActiveTrack();
      audioEl.loop = Boolean(cur.loopOnly || !autoRotate);
    }
  }

  // Room switches NEVER interrupt or reset the active track!
  function setRoom() {}

  function getRoomMeta() {
    const tr = getActiveTrack();
    return {
      popoverTitle: '🎵 Музыка для учёбы и уюта',
      masterLabel: 'Музыка',
      melodyLabel: '🔊 Громкость музыки',
      label: `${tr.icon} ${tr.name} · ${tr.styleLabel}`,
      desc: 'Живые записи джаза, пианино, новогодних мелодий, камина и дождя — играет во всех комнатах без перерыва!'
    };
  }

  function getState() {
    const tr = getActiveTrack();
    return {
      running,
      paused: audioEl ? audioEl.paused : true,
      pendingPlay,
      volume,
      activeTrackId: tr.id,
      activeTrackSrc: tr.src,
      currentTime: audioEl ? audioEl.currentTime : 0,
      duration: audioEl && Number.isFinite(audioEl.duration) ? audioEl.duration : 0,
      readyState: audioEl ? audioEl.readyState : 0,
      playlistMode,
      autoRotate,
      unlockedCount: TRACKS.filter((t) => t.starter || unlockedSet.has(t.id)).length,
      totalCount: TRACKS.length
    };
  }

  function setEnabled(enabled) {
    if (enabled) {
      start({ melody: volume });
    } else {
      stop();
    }
  }

  function setPianoVolume(v) {
    setVolumes({ melody: v });
  }

  window.ConservatoryMusic = {
    start,
    stop,
    setEnabled,
    setVolumes,
    setPianoVolume,
    setGardenVolume: () => {},
    setSunBoost: () => {},
    setCatsState: () => {},
    setActiveCatsCount: () => {},
    setRoom,
    setTrack,
    nextTrack,
    getActiveTrack,
    getTracks: () => TRACKS.map((t) => ({ ...t })),
    getStarterIds: () => [...STARTER_IDS],
    setUnlockedTracks,
    setPlaylistMode,
    setAutoRotate,
    getRoomMeta,
    getState,
    onTrackChange: null,
    playCozyPurr: () => {},
    playCatArrival: () => {}
  };
  // Also expose alias for diagnostic convenience
  window.GreenhouseMusic = window.ConservatoryMusic;
})();
