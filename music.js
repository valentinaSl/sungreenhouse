(() => {
  'use strict';

  /**
   * Unified Cozy Study Jazz & New Year Holiday Audio Engine (v125)
   * - One seamless soundtrack across ALL rooms (switching rooms never restarts or interrupts the melody!)
   * - Warm Fender Rhodes / Felt Piano + Soft Upright Acoustic Bass + Gentle Celesta (holiday) + Subtle Brushed Swing
   * - 10 distinct long-form melodies (4 starter: 2 New Year + 2 Study Jazz; 6 unlockable via chests & level-ups)
   * - Built-in Playlist Auto-Rotate & Category Filter ('all' | 'holiday' | 'jazz')
   */

  const TRACKS = [
    {
      id: 'ny_snowfall_jazz',
      name: 'Снежный вечер в оранжерее',
      icon: '🎄',
      category: 'holiday',
      starter: true,
      styleLabel: 'Новогодний джаз',
      desc: 'Тёплое новогоднее джаз-пианино с мягкими снежными колокольчиками.',
      stepMs: 680,
      beatsPerBar: 4,
      instrument: 'holiday_rhodes',
      filterHz: 1120,
      swing: 0.08,
      phrases: [
        [
          { bass: 41, chord: [57, 60, 64, 67], mel: [72, null, 74, 72] }, // Fmaj9
          { bass: 38, chord: [53, 57, 60, 64], mel: [69, null, 72, null] }, // Dm9
          { bass: 43, chord: [58, 62, 65, 69], mel: [70, 69, 67, null] }, // Gm9
          { bass: 36, chord: [55, 58, 62, 64], mel: [67, null, 69, 72] }, // C9
          { bass: 45, chord: [55, 60, 64, 67], mel: [76, null, 74, 72] }, // Am7
          { bass: 38, chord: [53, 57, 60, 64], mel: [74, 72, 69, null] }, // Dm9
          { bass: 46, chord: [58, 62, 65, 69], mel: [72, null, 69, 67] }, // Bbmaj7
          { bass: 36, chord: [55, 58, 62, 65], mel: [69, null, 67, null] } // C9sus4
        ],
        [
          { bass: 46, chord: [58, 62, 65, 69], mel: [74, null, 72, 69] }, // Bbmaj9
          { bass: 45, chord: [55, 60, 64, 67], mel: [72, null, 76, 74] }, // Am7
          { bass: 43, chord: [58, 62, 65, 69], mel: [72, 70, 69, 67] }, // Gm9
          { bass: 36, chord: [52, 58, 62, 69], mel: [69, null, 67, 64] }, // C13
          { bass: 41, chord: [57, 60, 64, 67], mel: [65, 69, 72, null] }, // Fmaj9
          { bass: 38, chord: [53, 57, 60, 64], mel: [74, null, 72, 69] }, // Dm9
          { bass: 43, chord: [58, 62, 65, 69], mel: [70, null, 69, 67] }, // Gm9
          { bass: 36, chord: [55, 58, 62, 64], mel: [67, null, 65, null] } // C9
        ]
      ]
    },
    {
      id: 'ny_fireplace_waltz',
      name: 'Новогодний вальс у камина',
      icon: '🕯️',
      category: 'holiday',
      starter: true,
      styleLabel: 'Новогодний вальс',
      desc: 'Нежный медленный зимний вальс в 3/4 для уютного вечера.',
      stepMs: 620,
      beatsPerBar: 3,
      instrument: 'holiday_felt',
      filterHz: 1050,
      swing: 0.02,
      phrases: [
        [
          { bass: 48, chord: [60, 64, 67, 71], mel: [76, null, 74] }, // Cmaj7
          { bass: 45, chord: [57, 60, 64, 67], mel: [72, null, 71] }, // Am7
          { bass: 41, chord: [57, 60, 64, 67], mel: [69, 72, 74] }, // Fmaj9
          { bass: 43, chord: [59, 62, 65, 69], mel: [72, null, 71] }, // G9
          { bass: 40, chord: [55, 59, 62, 67], mel: [71, 69, 67] }, // Em7
          { bass: 45, chord: [57, 60, 64, 67], mel: [69, null, 72] }, // Am7
          { bass: 38, chord: [53, 57, 60, 64], mel: [74, 72, 69] }, // Dm9
          { bass: 43, chord: [55, 59, 62, 65], mel: [67, null, null] } // G7
        ],
        [
          { bass: 41, chord: [57, 60, 64, 69], mel: [76, 74, 72] }, // Fmaj7
          { bass: 43, chord: [59, 62, 65, 69], mel: [74, null, 71] }, // G9
          { bass: 40, chord: [55, 59, 64, 67], mel: [72, 71, 67] }, // Em7
          { bass: 45, chord: [57, 60, 64, 67], mel: [69, null, 67] }, // Am7
          { bass: 38, chord: [53, 57, 60, 64], mel: [69, 72, 74] }, // Dm9
          { bass: 43, chord: [59, 62, 65, 67], mel: [72, 71, 67] }, // G7
          { bass: 48, chord: [60, 64, 67, 71], mel: [69, 67, 64] }, // Cmaj7
          { bass: 48, chord: [60, 64, 67, 74], mel: [67, null, null] } // Cadd9
        ]
      ]
    },
    {
      id: 'jazz_rainy_window',
      name: 'Джаз за дождливым окном',
      icon: '☕',
      category: 'jazz',
      starter: true,
      styleLabel: 'Джаз для учёбы',
      desc: 'Классический спокойный lo-fi Rhodes джаз с мягким контрабасом.',
      stepMs: 650,
      beatsPerBar: 4,
      instrument: 'rhodes',
      filterHz: 1020,
      swing: 0.11,
      phrases: [
        [
          { bass: 38, chord: [53, 57, 60, 64], mel: [69, null, 72, 71] }, // Dm9
          { bass: 43, chord: [53, 59, 64, 69], mel: [69, 67, null, 64] }, // G13
          { bass: 36, chord: [52, 55, 59, 62], mel: [67, null, 71, 69] }, // Cmaj9
          { bass: 45, chord: [55, 61, 64, 67], mel: [67, 64, null, 62] }, // A7
          { bass: 38, chord: [53, 57, 60, 64], mel: [65, 69, 72, null] }, // Dm9
          { bass: 43, chord: [53, 59, 62, 68], mel: [71, null, 69, 67] }, // G7b13
          { bass: 40, chord: [55, 59, 62, 66], mel: [67, null, 64, 62] }, // Em9
          { bass: 45, chord: [55, 60, 64, 67], mel: [64, null, null, 67] } // Am7
        ],
        [
          { bass: 41, chord: [57, 60, 64, 67], mel: [72, null, 71, 69] }, // Fmaj9
          { bass: 40, chord: [55, 59, 62, 67], mel: [67, null, 71, 72] }, // Em7
          { bass: 38, chord: [53, 57, 60, 64], mel: [74, 72, 69, null] }, // Dm9
          { bass: 43, chord: [53, 59, 64, 69], mel: [71, null, 69, 67] }, // G13
          { bass: 36, chord: [52, 55, 59, 62], mel: [67, 69, 71, null] }, // Cmaj9
          { bass: 45, chord: [55, 60, 64, 69], mel: [72, null, 69, 67] }, // Am9
          { bass: 38, chord: [53, 57, 60, 64], mel: [65, null, 69, 67] }, // Dm9
          { bass: 43, chord: [53, 59, 62, 64], mel: [64, null, null, null] } // G13
        ]
      ]
    },
    {
      id: 'jazz_midnight_notes',
      name: 'Полуночный конспект',
      icon: '🌙',
      category: 'jazz',
      starter: true,
      styleLabel: 'Джаз для учёбы',
      desc: 'Очень тихое глубокое вечернее джаз-пианино для полной концентрации.',
      stepMs: 740,
      beatsPerBar: 4,
      instrument: 'felt_jazz',
      filterHz: 880,
      swing: 0.08,
      phrases: [
        [
          { bass: 39, chord: [55, 58, 62, 65], mel: [70, null, 72, 70] }, // Ebmaj9
          { bass: 36, chord: [55, 58, 62, 63], mel: [67, null, 70, null] }, // Cm9
          { bass: 41, chord: [56, 60, 63, 67], mel: [68, 67, 65, null] }, // Fm9
          { bass: 46, chord: [56, 62, 65, 67], mel: [67, null, 65, 63] }, // Bb13
          { bass: 43, chord: [58, 62, 65, 67], mel: [70, null, 67, 65] }, // Gm7
          { bass: 36, chord: [55, 58, 62, 63], mel: [67, null, 63, null] }, // Cm9
          { bass: 44, chord: [56, 60, 63, 67], mel: [67, 68, 67, 65] }, // Abmaj7
          { bass: 46, chord: [56, 60, 63, 65], mel: [65, null, 63, null] } // Bb9sus4
        ],
        [
          { bass: 44, chord: [56, 60, 63, 67], mel: [72, null, 70, 67] }, // Abmaj7
          { bass: 43, chord: [58, 62, 65, 67], mel: [70, null, 67, 65] }, // Gm7
          { bass: 41, chord: [56, 60, 63, 67], mel: [68, 67, 65, 63] }, // Fm9
          { bass: 46, chord: [56, 62, 65, 67], mel: [65, null, 67, 70] }, // Bb13
          { bass: 39, chord: [55, 58, 62, 65], mel: [70, null, 67, 65] }, // Ebmaj9
          { bass: 36, chord: [55, 58, 62, 63], mel: [63, 65, 67, null] }, // Cm9
          { bass: 41, chord: [56, 60, 63, 67], mel: [67, null, 65, 63] }, // Fm9
          { bass: 39, chord: [55, 58, 62, 65], mel: [62, null, null, null] } // Ebmaj9
        ]
      ]
    },
    {
      id: 'ny_nutcracker_lullaby',
      name: 'Колыбельная Щелкунчика',
      icon: '💂',
      category: 'holiday',
      starter: false,
      styleLabel: 'Новогодний джаз',
      desc: 'Сказочная зимняя джаз-колыбельная с хрустальной челестой и тёплым пианино.',
      stepMs: 640,
      beatsPerBar: 4,
      instrument: 'holiday_rhodes',
      filterHz: 1180,
      swing: 0.06,
      phrases: [
        [
          { bass: 40, chord: [55, 59, 62, 66], mel: [71, 74, 71, 69] }, // Em9
          { bass: 45, chord: [55, 60, 64, 67], mel: [67, null, 71, 69] }, // Am7
          { bass: 38, chord: [54, 57, 60, 64], mel: [69, 71, 72, 69] }, // D9
          { bass: 43, chord: [59, 62, 66, 69], mel: [71, null, 67, null] }, // Gmaj9
          { bass: 36, chord: [55, 59, 62, 64], mel: [72, 71, 69, 67] }, // Cmaj9
          { bass: 42, chord: [57, 60, 64, 66], mel: [69, null, 66, null] }, // F#m7b5
          { bass: 47, chord: [57, 63, 66, 67], mel: [67, 66, 63, 66] }, // B7b13
          { bass: 40, chord: [55, 59, 62, 66], mel: [64, null, null, null] } // Em9
        ],
        [
          { bass: 36, chord: [55, 59, 62, 64], mel: [74, null, 72, 71] }, // Cmaj9
          { bass: 38, chord: [54, 57, 60, 64], mel: [72, 71, 69, null] }, // D9
          { bass: 43, chord: [59, 62, 66, 69], mel: [71, null, 74, 71] }, // Gmaj9
          { bass: 40, chord: [55, 59, 62, 66], mel: [69, 67, 66, null] }, // Em9
          { bass: 45, chord: [55, 60, 64, 67], mel: [67, 69, 71, 69] }, // Am7
          { bass: 38, chord: [54, 57, 60, 64], mel: [69, null, 66, null] }, // D9
          { bass: 43, chord: [59, 62, 66, 69], mel: [67, null, 66, 64] }, // Gmaj9
          { bass: 40, chord: [55, 59, 62, 66], mel: [66, null, 64, null] } // Em9
        ]
      ]
    },
    {
      id: 'jazz_coffee_steam',
      name: 'Утренний латте и босса',
      icon: '🥐',
      category: 'jazz',
      starter: false,
      styleLabel: 'Джаз для учёбы',
      desc: 'Лёгкий солнечный босса-нова джаз для спокойного рабочего ритма.',
      stepMs: 560,
      beatsPerBar: 4,
      instrument: 'rhodes',
      filterHz: 1080,
      swing: 0.04,
      phrases: [
        [
          { bass: 41, chord: [57, 60, 64, 67], mel: [69, null, 72, 69] }, // Fmaj9
          { bass: 43, chord: [57, 59, 62, 65], mel: [71, 69, 67, null] }, // G9
          { bass: 43, chord: [58, 62, 65, 69], mel: [70, null, 69, 67] }, // Gm9
          { bass: 36, chord: [52, 58, 62, 69], mel: [69, 67, 64, null] }, // C13
          { bass: 41, chord: [57, 60, 64, 67], mel: [65, 67, 69, 72] }, // Fmaj9
          { bass: 38, chord: [53, 57, 60, 64], mel: [74, null, 72, 69] }, // Dm9
          { bass: 43, chord: [58, 62, 65, 69], mel: [72, 70, 69, 67] }, // Gm9
          { bass: 36, chord: [55, 58, 62, 64], mel: [67, null, null, null] } // C9
        ],
        [
          { bass: 46, chord: [58, 62, 65, 69], mel: [74, null, 72, 69] }, // Bbmaj9
          { bass: 46, chord: [58, 61, 65, 68], mel: [73, 72, 70, null] }, // Bbm7
          { bass: 45, chord: [55, 60, 64, 67], mel: [72, null, 69, 67] }, // Am7
          { bass: 38, chord: [54, 57, 60, 64], mel: [69, 67, 66, null] }, // D9
          { bass: 43, chord: [58, 62, 65, 69], mel: [67, 69, 70, 72] }, // Gm9
          { bass: 36, chord: [52, 58, 62, 69], mel: [72, null, 69, 67] }, // C13
          { bass: 41, chord: [57, 60, 64, 67], mel: [69, null, 67, 65] }, // Fmaj9
          { bass: 41, chord: [57, 60, 64, 69], mel: [67, null, null, null] } // Fmaj9
        ]
      ]
    },
    {
      id: 'jazz_velvet_cat',
      name: 'Бархатные лапки (Slow Jazz)',
      icon: '🐾',
      category: 'jazz',
      starter: false,
      styleLabel: 'Джаз для учёбы',
      desc: 'Шёлковый вечерний лаунж-джаз с мягким шагающим басом.',
      stepMs: 710,
      beatsPerBar: 4,
      instrument: 'rhodes',
      filterHz: 940,
      swing: 0.12,
      phrases: [
        [
          { bass: 45, chord: [55, 59, 60, 64], mel: [72, null, 71, 67] }, // Am9
          { bass: 38, chord: [54, 57, 60, 64], mel: [69, null, 66, 64] }, // D9
          { bass: 43, chord: [59, 62, 66, 69], mel: [67, 69, 71, null] }, // Gmaj9
          { bass: 36, chord: [55, 59, 62, 64], mel: [71, 69, 67, null] }, // Cmaj9
          { bass: 42, chord: [57, 60, 64, 66], mel: [69, null, 67, 64] }, // F#m7b5
          { bass: 47, chord: [57, 63, 66, 68], mel: [66, null, 63, null] }, // B7b9
          { bass: 40, chord: [55, 59, 62, 66], mel: [64, 66, 67, null] }, // Em9
          { bass: 40, chord: [55, 59, 62, 64], mel: [66, null, null, null] } // Em7
        ],
        [
          { bass: 36, chord: [55, 59, 62, 64], mel: [74, null, 71, 69] }, // Cmaj9
          { bass: 45, chord: [55, 59, 60, 64], mel: [72, 71, 67, null] }, // Am9
          { bass: 38, chord: [54, 57, 60, 64], mel: [69, null, 71, 69] }, // D9
          { bass: 43, chord: [59, 62, 66, 69], mel: [67, null, 66, 64] }, // Gmaj9
          { bass: 45, chord: [55, 59, 60, 64], mel: [64, 67, 71, null] }, // Am9
          { bass: 47, chord: [57, 63, 66, 67], mel: [69, 67, 66, null] }, // B7b13
          { bass: 40, chord: [55, 59, 62, 66], mel: [67, null, 66, 64] }, // Em9
          { bass: 40, chord: [55, 59, 62, 66], mel: [64, null, null, null] } // Em9
        ]
      ]
    },
    {
      id: 'jazz_sakura_breeze',
      name: 'Сакура на виниле',
      icon: '🌸',
      category: 'jazz',
      starter: false,
      styleLabel: 'Джаз для учёбы',
      desc: 'Тёплый японский lo-fi джаз с воздушными пентатоническими переливами.',
      stepMs: 630,
      beatsPerBar: 4,
      instrument: 'felt_jazz',
      filterHz: 1100,
      swing: 0.07,
      phrases: [
        [
          { bass: 42, chord: [57, 61, 64, 68], mel: [73, null, 76, 73] }, // F#m9
          { bass: 47, chord: [57, 61, 63, 66], mel: [71, 69, 68, null] }, // B9
          { bass: 40, chord: [56, 59, 63, 66], mel: [68, null, 71, 73] }, // Emaj9
          { bass: 37, chord: [56, 59, 63, 64], mel: [71, null, 68, 66] }, // C#m9
          { bass: 45, chord: [56, 61, 64, 68], mel: [73, 71, 68, null] }, // Amaj9
          { bass: 44, chord: [56, 59, 63, 66], mel: [71, null, 68, 64] }, // G#m7
          { bass: 42, chord: [57, 61, 64, 68], mel: [66, 68, 71, null] }, // F#m9
          { bass: 47, chord: [57, 61, 63, 64], mel: [68, null, null, null] } // B13
        ],
        [
          { bass: 45, chord: [56, 61, 64, 68], mel: [76, null, 73, 71] }, // Amaj9
          { bass: 47, chord: [57, 61, 63, 66], mel: [73, 71, 68, null] }, // B9
          { bass: 44, chord: [56, 59, 63, 66], mel: [71, null, 73, 71] }, // G#m7
          { bass: 37, chord: [56, 59, 63, 64], mel: [68, null, 66, 64] }, // C#m9
          { bass: 42, chord: [57, 61, 64, 68], mel: [68, 71, 73, null] }, // F#m9
          { bass: 47, chord: [57, 61, 63, 66], mel: [71, null, 68, 66] }, // B9
          { bass: 40, chord: [56, 59, 63, 66], mel: [66, null, 64, null] }, // Emaj9
          { bass: 40, chord: [56, 59, 63, 66], mel: [68, null, null, null] } // Emaj9
        ]
      ]
    },
    {
      id: 'jazz_starlight_library',
      name: 'Библиотека под звёздами',
      icon: '📚',
      category: 'jazz',
      starter: false,
      styleLabel: 'Джаз для учёбы',
      desc: 'Медитативное джазовое фортепиано для глубокого разбора конспектов.',
      stepMs: 760,
      beatsPerBar: 4,
      instrument: 'felt_jazz',
      filterHz: 860,
      swing: 0.05,
      phrases: [
        [
          { bass: 37, chord: [53, 56, 60, 63], mel: [68, null, 70, 68] }, // Dbmaj9
          { bass: 46, chord: [56, 60, 61, 65], mel: [65, null, 68, null] }, // Bbm9
          { bass: 39, chord: [54, 58, 61, 65], mel: [66, 65, 63, null] }, // Ebm9
          { bass: 44, chord: [54, 60, 63, 65], mel: [65, null, 63, 61] }, // Ab13
          { bass: 41, chord: [56, 60, 63, 65], mel: [68, null, 65, 63] }, // Fm7
          { bass: 46, chord: [56, 60, 61, 65], mel: [65, null, 61, null] }, // Bbm9
          { bass: 42, chord: [54, 58, 61, 65], mel: [65, 66, 65, 63] }, // Gbmaj7
          { bass: 44, chord: [54, 58, 61, 63], mel: [63, null, 61, null] } // Ab9sus4
        ],
        [
          { bass: 42, chord: [54, 58, 61, 65], mel: [70, null, 68, 65] }, // Gbmaj7
          { bass: 41, chord: [56, 60, 63, 65], mel: [68, null, 65, 63] }, // Fm7
          { bass: 39, chord: [54, 58, 61, 65], mel: [66, 65, 63, 61] }, // Ebm9
          { bass: 44, chord: [54, 60, 63, 65], mel: [63, null, 65, 68] }, // Ab13
          { bass: 37, chord: [53, 56, 60, 63], mel: [68, null, 65, 63] }, // Dbmaj9
          { bass: 46, chord: [56, 60, 61, 65], mel: [61, 63, 65, null] }, // Bbm9
          { bass: 39, chord: [54, 58, 61, 65], mel: [65, null, 63, 61] }, // Ebm9
          { bass: 37, chord: [53, 56, 60, 63], mel: [60, null, null, null] } // Dbmaj9
        ]
      ]
    },
    {
      id: 'ny_sleigh_bells_soft',
      name: 'Зимние огни (Holiday Lounge)',
      icon: '✨',
      category: 'holiday',
      starter: false,
      styleLabel: 'Новогодний джаз',
      desc: 'Уютный рождественский лаунж-джаз с мягким звоном зимних огней.',
      stepMs: 650,
      beatsPerBar: 4,
      instrument: 'holiday_rhodes',
      filterHz: 1140,
      swing: 0.09,
      phrases: [
        [
          { bass: 43, chord: [59, 62, 66, 69], mel: [74, null, 71, 69] }, // Gmaj9
          { bass: 40, chord: [55, 59, 62, 66], mel: [71, null, 67, null] }, // Em9
          { bass: 45, chord: [55, 60, 64, 67], mel: [69, 71, 72, null] }, // Am9
          { bass: 38, chord: [54, 60, 64, 69], mel: [71, null, 69, 66] }, // D13
          { bass: 47, chord: [57, 62, 66, 69], mel: [74, null, 72, 71] }, // Bm7
          { bass: 40, chord: [55, 59, 62, 66], mel: [71, 69, 67, null] }, // Em9
          { bass: 36, chord: [55, 59, 62, 64], mel: [69, null, 67, 64] }, // Cmaj9
          { bass: 38, chord: [54, 57, 60, 64], mel: [66, null, 67, null] } // D9
        ],
        [
          { bass: 36, chord: [55, 59, 62, 64], mel: [74, null, 72, 71] }, // Cmaj9
          { bass: 47, chord: [57, 62, 66, 69], mel: [71, null, 69, 67] }, // Bm7
          { bass: 45, chord: [55, 60, 64, 67], mel: [69, 71, 72, 71] }, // Am9
          { bass: 38, chord: [54, 60, 64, 69], mel: [69, null, 67, 66] }, // D13
          { bass: 43, chord: [59, 62, 66, 69], mel: [67, 69, 71, null] }, // Gmaj9
          { bass: 40, chord: [55, 59, 62, 66], mel: [71, null, 69, 67] }, // Em9
          { bass: 45, chord: [55, 60, 64, 67], mel: [69, null, 67, 66] }, // Am9
          { bass: 43, chord: [59, 62, 66, 69], mel: [67, null, null, null] } // Gmaj9
        ]
      ]
    }
  ];

  class ConservatoryAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.pianoGain = null;
      this.reverbConvolver = null;
      this.reverbGain = null;
      this.musicFilter = null;
      this.softNoiseBuf = null;

      this.enabled = true;
      this.gardenVol = 0.42; // Cozy fireplace/purr warmth (gentle!)
      this.pianoVol = 0.56;  // Warm study jazz & holiday melody
      this.sunBoost = false;
      this.activeCatsCount = 1;
      this.roomCatsCount = 1;
      this.totalActiveCats = 1;

      this.isRunning = false;
      this.stepTimer = null;
      this.ambientTimers = [];
      this.suspendTimer = null;

      this.currentRoom = 'greenhouse';
      this.unlockedTrackIds = TRACKS.filter((t) => t.starter).map((t) => t.id);
      this.currentTrackId = 'ny_snowfall_jazz';
      this.playlistMode = 'all'; // 'all' | 'holiday' | 'jazz'
      this.autoRotate = true;
      this.onTrackChange = null;

      this.stepIndex = 0;
      this.barIndex = 0;
      this.phraseIndex = 0;
      this.completedCycles = 0;

      this.midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    }

    getTracks() {
      return TRACKS;
    }

    getTrackById(id) {
      return TRACKS.find((t) => t.id === id) || TRACKS[0];
    }

    getActiveTrack() {
      return this.getTrackById(this.currentTrackId);
    }

    getPlayableTracks() {
      const unlockedSet = new Set(this.unlockedTrackIds || []);
      let list = TRACKS.filter((t) => t.starter || unlockedSet.has(t.id));
      if (this.playlistMode === 'holiday') {
        const filtered = list.filter((t) => t.category === 'holiday');
        if (filtered.length > 0) list = filtered;
      } else if (this.playlistMode === 'jazz') {
        const filtered = list.filter((t) => t.category === 'jazz');
        if (filtered.length > 0) list = filtered;
      }
      return list.length > 0 ? list : [TRACKS[0]];
    }

    setUnlockedTracks(ids) {
      const base = TRACKS.filter((t) => t.starter).map((t) => t.id);
      const extra = Array.isArray(ids) ? ids.filter((id) => TRACKS.some((t) => t.id === id)) : [];
      this.unlockedTrackIds = [...new Set([...base, ...extra])];
    }

    setPlaylistMode(mode) {
      if (!['all', 'holiday', 'jazz'].includes(mode)) return;
      this.playlistMode = mode;
      const playable = this.getPlayableTracks();
      if (!playable.some((t) => t.id === this.currentTrackId)) {
        this.setTrack(playable[0].id);
      }
    }

    setAutoRotate(val) {
      this.autoRotate = Boolean(val);
    }

    setTrack(trackId) {
      const found = TRACKS.find((t) => t.id === trackId);
      if (!found) return;
      if (this.currentTrackId === found.id) return;
      this.currentTrackId = found.id;
      this.stepIndex = 0;
      this.barIndex = 0;
      this.phraseIndex = 0;
      this.completedCycles = 0;
      if (this.musicFilter && this.ctx) {
        this.musicFilter.frequency.setTargetAtTime(found.filterHz || 1050, this.ctx.currentTime, 0.35);
      }
      if (this.isRunning && this.enabled) {
        this.scheduleNextStep(140);
      }
      if (typeof this.onTrackChange === 'function') {
        try { this.onTrackChange(found); } catch {}
      }
    }

    nextTrack() {
      const list = this.getPlayableTracks();
      if (list.length <= 1) return;
      const idx = list.findIndex((t) => t.id === this.currentTrackId);
      const next = list[(idx + 1 + list.length) % list.length];
      this.setTrack(next.id);
    }

    getRoomMeta() {
      const tr = this.getActiveTrack();
      return {
        roomId: this.currentRoom,
        trackId: tr.id,
        label: `${tr.icon} ${tr.name} · ${tr.styleLabel}`,
        popoverTitle: '🎵 Музыка для учёбы и уюта',
        masterLabel: 'Общая музыка',
        ambientLabel: '🔥 Камин и мурчание котов',
        melodyLabel: '🎷 Громкость мелодии',
        desc: 'Одна спокойная мелодия играет плавно во всех комнатах сразу — переключай треки или собирай новые из сундуков и за уровни!'
      };
    }

    ensureContext() {
      if (this.ctx) return this.ctx;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      // Warm low-pass music bus so tones stay silky-smooth & never piercing
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = this.getActiveTrack().filterHz || 1050;
      this.musicFilter.Q.value = 0.55;

      this.pianoGain = this.ctx.createGain();
      this.pianoGain.gain.value = this.pianoVol * 0.65;
      this.musicFilter.connect(this.pianoGain);
      this.pianoGain.connect(this.masterGain);

      // Soft warm room reverb impulse
      const revLen = Math.floor(this.ctx.sampleRate * 1.9);
      const revBuf = this.ctx.createBuffer(2, revLen, this.ctx.sampleRate);
      for (let ch = 0; ch < 2; ch += 1) {
        const d = revBuf.getChannelData(ch);
        for (let i = 0; i < revLen; i += 1) {
          const decay = Math.pow(1 - i / revLen, 2.6);
          d[i] = (Math.random() * 2 - 1) * decay * 0.24;
        }
      }
      this.reverbConvolver = this.ctx.createConvolver();
      this.reverbConvolver.buffer = revBuf;
      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.28;
      this.musicFilter.connect(this.reverbConvolver);
      this.reverbConvolver.connect(this.reverbGain);
      this.reverbGain.connect(this.pianoGain);

      // Ambient cozy warmth bus (soft fireplace crackle + gentle cat purrs)
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = this.gardenVol * 0.55;
      this.ambientGain.connect(this.masterGain);

      // Shared soft pink-ish noise buffer (1.6s)
      const nLen = Math.floor(this.ctx.sampleRate * 1.6);
      this.softNoiseBuf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
      const nd = this.softNoiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < nLen; i += 1) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        nd[i] = (b0 + b1 + b2 + w * 0.015) * 0.45;
      }

      return this.ctx;
    }

    applyVolumesImmediate() {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const boost = this.sunBoost ? 1.06 : 1.0;
      if (this.pianoGain) {
        this.pianoGain.gain.setTargetAtTime(Math.max(0.0001, this.pianoVol * 0.68 * boost), now, 0.14);
      }
      if (this.ambientGain) {
        this.ambientGain.gain.setTargetAtTime(Math.max(0.0001, this.gardenVol * 0.55), now, 0.14);
      }
    }

    playRhodesVoice(midi, time, dur, gainPeak, warmDetune = 0, isHolidayCelesta = false) {
      if (!this.ctx || !this.musicFilter || !Number.isFinite(midi)) return;
      const freq = this.midiToHz(midi);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, time);
      osc1.detune.setValueAtTime(warmDetune, time);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, time);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(isHolidayCelesta ? 0.16 : 0.07, time);
      g2.gain.exponentialRampToValueAtTime(0.001, time + Math.min(0.65, dur * 0.45));

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(gainPeak, time + 0.028);
      env.gain.exponentialRampToValueAtTime(gainPeak * 0.42, time + dur * 0.42);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc1.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      env.connect(this.musicFilter);

      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + dur + 0.04);
      osc2.stop(time + dur + 0.04);

      // Gentle sparkling celesta overtone on holiday melodies
      if (isHolidayCelesta && midi >= 67) {
        const bell = this.ctx.createOscillator();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq * 2, time);
        const bEnv = this.ctx.createGain();
        bEnv.gain.setValueAtTime(0.0001, time);
        bEnv.gain.linearRampToValueAtTime(gainPeak * 0.22, time + 0.015);
        bEnv.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(1.3, dur * 0.65));
        bell.connect(bEnv);
        bEnv.connect(this.musicFilter);
        bell.start(time);
        bell.stop(time + Math.min(1.35, dur * 0.7));
      }
    }

    playUprightBass(midi, time, dur, gainPeak) {
      if (!this.ctx || !this.musicFilter || !Number.isFinite(midi)) return;
      const freq = this.midiToHz(midi);
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      const sub = this.ctx.createOscillator();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(freq, time);

      const bassLp = this.ctx.createBiquadFilter();
      bassLp.type = 'lowpass';
      bassLp.frequency.setValueAtTime(340, time);

      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(gainPeak, time + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(bassLp);
      sub.connect(bassLp);
      bassLp.connect(env);
      env.connect(this.pianoGain);

      osc.start(time);
      sub.start(time);
      osc.stop(time + dur + 0.04);
      sub.stop(time + dur + 0.04);
    }

    playSoftBrush(time, accent = false) {
      if (!this.ctx || !this.softNoiseBuf || !this.pianoGain) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.softNoiseBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(accent ? 3600 : 2800, time);
      hp.Q.value = 1.4;
      const g = this.ctx.createGain();
      const pk = accent ? 0.022 : 0.011;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(pk, time + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, time + (accent ? 0.14 : 0.085));
      src.connect(hp);
      hp.connect(g);
      g.connect(this.pianoGain);
      src.start(time, Math.random() * 0.6, 0.18);
    }

    playFireplaceCrackle() {
      if (!this.ctx || !this.softNoiseBuf || !this.ambientGain || this.gardenVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const pops = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < pops; i += 1) {
        const t = now + i * (0.09 + Math.random() * 0.14);
        const src = this.ctx.createBufferSource();
        src.buffer = this.softNoiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(900 + Math.random() * 1400, t);
        bp.Q.value = 2.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.028 + Math.random() * 0.02, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.ambientGain);
        src.start(t, Math.random() * 0.8, 0.07);
      }
    }

    playCozyPurr(strong = false) {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.ambientGain) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(26, now);
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(24, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.014;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 140;
      const env = ctx.createGain();
      const pk = strong ? 0.12 : 0.045;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(pk, now + 0.18);
      env.gain.exponentialRampToValueAtTime(0.0001, now + (strong ? 1.15 : 0.9));
      osc.connect(lp);
      lp.connect(env);
      lfo.connect(lfoGain);
      lfoGain.connect(env.gain);
      env.connect(this.ambientGain);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 1.25);
      lfo.stop(now + 1.25);
    }

    playCatArrival() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.pianoGain) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      [69, 72, 76].forEach((m, idx) => {
        this.playRhodesVoice(m, now + idx * 0.09, 0.85, 0.065, 0, true);
      });
    }

    schedulePianoStep() {
      if (!this.isRunning || !this.enabled || !this.ctx) return;
      const track = this.getActiveTrack();
      const phrases = track.phrases;
      const phrase = phrases[this.phraseIndex % phrases.length];
      const bar = phrase[this.barIndex % phrase.length];
      const now = this.ctx.currentTime + 0.03;
      const stepSec = (track.stepMs || 650) / 1000;
      const isHoliday = track.category === 'holiday';

      if (this.stepIndex === 0) {
        // Warm rolled Rhodes / felt-piano jazz chord on beat 1
        bar.chord.forEach((m, idx) => {
          const strumOffset = idx * 0.034;
          this.playRhodesVoice(m, now + strumOffset, stepSec * (track.beatsPerBar + 0.8), 0.062, (idx - 1.5) * 2.2, false);
        });
        // Warm upright bass root on beat 1
        this.playUprightBass(bar.bass, now, stepSec * 2.1, 0.145);
      } else if (this.stepIndex === 2 && track.beatsPerBar === 4) {
        // Soft walking fifth / passing bass note on beat 3
        this.playUprightBass(bar.bass + 7, now, stepSec * 1.6, 0.095);
        // Very soft chord ghost comping
        if (Math.random() < 0.65) {
          bar.chord.slice(1, 3).forEach((m, idx) => {
            this.playRhodesVoice(m, now + idx * 0.025, stepSec * 1.4, 0.028, 0, false);
          });
        }
      }

      // Gentle lyrical melody note
      const melNote = bar.mel[this.stepIndex % bar.mel.length];
      if (Number.isFinite(melNote)) {
        const humanize = (Math.random() - 0.5) * 0.014;
        this.playRhodesVoice(melNote, now + humanize, stepSec * 2.35, 0.092, 1.5, isHoliday);
      }

      // Subtle brushed swing ride whisper (jazz & holiday lounge — ultra gentle)
      if (this.stepIndex === 1 || this.stepIndex === 3) {
        this.playSoftBrush(now, this.stepIndex === 1);
      }

      // Advance musical bar/phrase counters
      this.stepIndex += 1;
      if (this.stepIndex >= track.beatsPerBar) {
        this.stepIndex = 0;
        this.barIndex += 1;
        if (this.barIndex >= phrase.length) {
          this.barIndex = 0;
          this.phraseIndex += 1;
          if (this.phraseIndex >= phrases.length) {
            this.phraseIndex = 0;
            this.completedCycles += 1;
            if (this.autoRotate && this.completedCycles >= 2 && this.getPlayableTracks().length > 1) {
              this.completedCycles = 0;
              this.nextTrack();
              return;
            }
          }
        }
      }

      const swingMs = (this.stepIndex % 2 === 1 ? 1 : -1) * (track.swing || 0.06) * track.stepMs;
      this.scheduleNextStep(Math.max(320, track.stepMs + swingMs));
    }

    scheduleNextStep(delayMs) {
      if (this.stepTimer) clearTimeout(this.stepTimer);
      if (!this.isRunning || !this.enabled) return;
      this.stepTimer = setTimeout(() => {
        this.stepTimer = null;
        this.schedulePianoStep();
      }, delayMs);
    }

    clearAmbientTimers() {
      this.ambientTimers.forEach((id) => clearTimeout(id));
      this.ambientTimers = [];
    }

    scheduleAmbientEvents() {
      this.clearAmbientTimers();
      if (!this.isRunning || !this.enabled) return;
      const loop = (fn, minMs, maxMs, firstMs) => {
        const run = (d) => {
          const id = setTimeout(() => {
            if (!this.isRunning || !this.enabled) return;
            fn();
            run(minMs + Math.random() * (maxMs - minMs));
          }, d);
          this.ambientTimers.push(id);
        };
        run(firstMs);
      };
      // Gentle cozy fireplace crackle & occasional soft cat purr (zero loud noises!)
      loop(() => this.playFireplaceCrackle(), 4200, 9600, 2400);
      loop(() => {
        if (this.roomCatsCount > 0 && this.gardenVol > 0.05) this.playCozyPurr(false);
      }, 16000, 29000, 9500);
    }

    start() {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (this.suspendTimer) {
        clearTimeout(this.suspendTimer);
        this.suspendTimer = null;
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (this.isRunning) {
        this.applyVolumesImmediate();
        return;
      }
      this.isRunning = true;
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(1.0, now + 0.9);
      this.applyVolumesImmediate();
      this.schedulePianoStep();
      this.scheduleAmbientEvents();
    }

    stop() {
      this.isRunning = false;
      if (this.stepTimer) {
        clearTimeout(this.stepTimer);
        this.stepTimer = null;
      }
      this.clearAmbientTimers();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
        this.suspendTimer = setTimeout(() => {
          if (!this.isRunning && this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          }
        }, 450);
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

    // Unified music across ALL rooms: switching rooms NEVER restarts or interrupts the melody!
    setRoom(roomId) {
      this.currentRoom = roomId || 'greenhouse';
    }
  }

  window.ConservatoryMusic = new ConservatoryAudio();
})();
