(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const INK = '#120820';
  let instanceCounter = 0;

  const SCHEMA = {
    shape: [
      { id: 'circle', label: 'Círculo' },
      { id: 'square', label: 'Cuadrado' },
      { id: 'triangle', label: 'Triángulo' },
      { id: 'diamond', label: 'Rombo' }
    ],
    color: [
      { id: 'magenta', label: 'Magenta Neón', top: '#ff7be9', mid: '#E01FD0', dark: '#6d0c68', rim: '#ffaff3' },
      { id: 'cyan', label: 'Cian Cyber', top: '#8ff9ef', mid: '#2EE6D6', dark: '#0b6967', rim: '#c7fff9' },
      { id: 'violet', label: 'Violeta Eléctrico', top: '#c48df9', mid: '#8b35e8', dark: '#3b0e75', rim: '#e4c4ff' },
      { id: 'emerald', label: 'Verde Pulso', top: '#7dffc0', mid: '#00E676', dark: '#086b3a', rim: '#baffdd' },
      { id: 'amber', label: 'Ámbar Solar', top: '#ffe07d', mid: '#FFB800', dark: '#8c5300', rim: '#fff0b8' },
      { id: 'cobalt', label: 'Azul Cobalto', top: '#80bfff', mid: '#2563eb', dark: '#122b7a', rim: '#bfe0ff' }
    ],
    eyes: [
      { id: 'classic', label: 'Clásicos' },
      { id: 'cyber', label: 'Visor LED' },
      { id: 'happy', label: 'Alegres' },
      { id: 'focused', label: 'Decididos' },
      { id: 'star', label: 'Estrella' }
    ],
    hair: [
      { id: 'none', label: 'Sin pelo' },
      { id: 'spiky', label: 'Puntas' },
      { id: 'tuft', label: 'Mechón' },
      { id: 'mohawk', label: 'Cresta Neón' },
      { id: 'bangs', label: 'Flequillo' },
      { id: 'bun', label: 'Moño' }
    ],
    mouth: [
      { id: 'smile', label: 'Sonrisa' },
      { id: 'grin', label: 'Entusiasta' },
      { id: 'cool', label: 'Serio' },
      { id: 'cat', label: 'Gato' },
      { id: 'surprised', label: 'Asombro' }
    ],
    sparkle: [
      { id: 'starburst', label: 'Estrella Neón' },
      { id: 'halo', label: 'Anillo Orbital' },
      { id: 'lightning', label: 'Rayos Cyber' },
      { id: 'nova', label: 'Supernova' },
      { id: 'prism', label: 'Cristales' }
    ]
  };

  const SHAPE_METRICS = {
    circle: { faceY: 4, hairY: -58, hairScale: 1 },
    square: { faceY: 4, hairY: -55, hairScale: 1.05 },
    triangle: { faceY: 16, hairY: -62, hairScale: 0.78 },
    diamond: { faceY: 3, hairY: -65, hairScale: 0.82 }
  };

  const PRESETS = [
    {
      id: 'agent-1',
      name: 'Pulso',
      role: 'Círculo Cian',
      config: { shape: 'circle', color: 'cyan', eyes: 'classic', hair: 'spiky', mouth: 'smile', sparkle: 'starburst' }
    },
    {
      id: 'agent-2',
      name: 'Delta',
      role: 'Triángulo Magenta',
      config: { shape: 'triangle', color: 'magenta', eyes: 'star', hair: 'bangs', mouth: 'grin', sparkle: 'nova' }
    },
    {
      id: 'agent-3',
      name: 'Bloque',
      role: 'Cuadrado Cyber',
      config: { shape: 'square', color: 'cobalt', eyes: 'cyber', hair: 'mohawk', mouth: 'cool', sparkle: 'lightning' }
    },
    {
      id: 'agent-4',
      name: 'Prisma',
      role: 'Rombo Violeta',
      config: { shape: 'diamond', color: 'violet', eyes: 'focused', hair: 'tuft', mouth: 'smile', sparkle: 'prism' }
    },
    {
      id: 'agent-5',
      name: 'Spark',
      role: 'Círculo Ámbar',
      config: { shape: 'circle', color: 'amber', eyes: 'happy', hair: 'bun', mouth: 'cat', sparkle: 'halo' }
    },
    {
      id: 'agent-6',
      name: 'Nexo',
      role: 'Cuadrado Verde',
      config: { shape: 'square', color: 'emerald', eyes: 'classic', hair: 'spiky', mouth: 'surprised', sparkle: 'starburst' }
    }
  ];

  const CALLERS = {
    'caller-1': {
      name: 'Sofía Vargas',
      role: 'Monitoreo · Banco Aurora',
      hasHeadset: true,
      config: { shape: 'circle', color: 'cyan', eyes: 'classic', hair: 'bun', mouth: 'smile', sparkle: 'halo' }
    },
    'caller-2': {
      name: 'Andrés Méndez',
      role: 'Dirección Financiera · Grupo Solís',
      hasHeadset: false,
      config: { shape: 'diamond', color: 'magenta', eyes: 'focused', hair: 'tuft', mouth: 'cool', sparkle: 'nova' }
    },
    'caller-3': {
      name: 'Daniela Rojas',
      role: 'Mesa de Ayuda TI · Industrias Solís',
      hasHeadset: true,
      config: { shape: 'square', color: 'emerald', eyes: 'happy', hair: 'bangs', mouth: 'smile', sparkle: 'prism' }
    }
  };

  function findOption(group, id) {
    const list = SCHEMA[group];
    return list.find((item) => item.id === id) || list[0];
  }

  function normalizeAvatar(input) {
    if (typeof input === 'string') {
      if (CALLERS[input]) return { ...CALLERS[input].config };
      const preset = PRESETS.find((p) => p.id === input);
      if (preset) return { ...preset.config };
    }
    const base = PRESETS[0].config;
    if (!input || typeof input !== 'object') {
      return { ...base };
    }
    const clean = {};
    Object.keys(SCHEMA).forEach((key) => {
      clean[key] = findOption(key, input[key]).id;
    });
    return clean;
  }

  function randomAvatar() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
    return {
      shape: pick(SCHEMA.shape),
      color: pick(SCHEMA.color),
      eyes: pick(SCHEMA.eyes),
      hair: pick(SCHEMA.hair),
      mouth: pick(SCHEMA.mouth),
      sparkle: pick(SCHEMA.sparkle)
    };
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) {
        node.setAttribute(k, String(v));
      }
    }
    return node;
  }

  function createDefs(svg, uid, col, isPodium) {
    const defs = svgEl('defs');

    const bgGrad = svgEl('radialGradient', { id: `bg-${uid}`, cx: '50%', cy: '45%', r: '68%' });
    bgGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#230a40' }));
    bgGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#090212' }));
    defs.appendChild(bgGrad);

    const bodyGrad = svgEl('linearGradient', { id: `body-${uid}`, x1: '20%', y1: '0%', x2: '85%', y2: '100%' });
    bodyGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': col.top }));
    bodyGrad.appendChild(svgEl('stop', { offset: '48%', 'stop-color': col.mid }));
    bodyGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': col.dark }));
    defs.appendChild(bodyGrad);

    const glowGrad = svgEl('radialGradient', { id: `glow-${uid}`, cx: '50%', cy: '50%', r: '50%' });
    glowGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': col.rim, 'stop-opacity': '0.65' }));
    glowGrad.appendChild(svgEl('stop', { offset: '55%', 'stop-color': col.mid, 'stop-opacity': '0.24' }));
    glowGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': col.mid, 'stop-opacity': '0' }));
    defs.appendChild(glowGrad);

    if (!isPodium) {
      const clip = svgEl('clipPath', { id: `clip-${uid}` });
      clip.appendChild(svgEl('rect', { x: 2, y: 2, width: 216, height: 216, rx: 18 }));
      defs.appendChild(clip);
    }

    svg.appendChild(defs);
  }

  function buildDestello(cfg, col, active) {
    const g = svgEl('g', {
      class: `destello-layer destello-${cfg.sparkle}${active ? ' destello-active' : ' destello-subtle'}`
    });

    if (!active) {
      // Gentle subtle ambient corner twinkles when not on podium/preview burst
      [
        { x: -66, y: -56, s: 0.7 },
        { x: 68, y: -48, s: 0.6 },
        { x: 62, y: 58, s: 0.55 }
      ].forEach((pt) => {
        g.appendChild(svgEl('path', {
          d: 'M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z',
          transform: `translate(${pt.x}, ${pt.y}) scale(${pt.s})`,
          fill: col.rim,
          opacity: 0.55
        }));
      });
      return g;
    }

    if (cfg.sparkle === 'starburst') {
      g.appendChild(svgEl('circle', {
        cx: 0, cy: 0, r: 78, fill: 'none', stroke: col.rim, 'stroke-width': 3, class: 'sparkle-shockwave'
      }));
      const spinG = svgEl('g', { class: 'sparkle-spin' });
      [0, 60, 120, 180, 240, 300].forEach((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const dist = idx % 2 === 0 ? 86 : 74;
        const sx = Math.cos(rad) * dist;
        const sy = Math.sin(rad) * dist;
        const sc = idx % 2 === 0 ? 1.25 : 0.9;
        spinG.appendChild(svgEl('path', {
          d: 'M0 -13 L3.5 -3.5 L13 0 L3.5 3.5 L0 13 L-3.5 3.5 L-13 0 L-3.5 -3.5 Z',
          transform: `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) scale(${sc})`,
          fill: idx % 2 === 0 ? '#ffffff' : col.rim,
          stroke: INK,
          'stroke-width': 1.4,
          class: 'sparkle-twinkle'
        }));
      });
      g.appendChild(spinG);
    } else if (cfg.sparkle === 'halo') {
      g.appendChild(svgEl('circle', {
        cx: 0, cy: 0, r: 84, fill: 'none', stroke: col.rim, 'stroke-width': 3.5,
        'stroke-dasharray': '18 10', class: 'sparkle-spin'
      }));
      g.appendChild(svgEl('circle', {
        cx: 0, cy: 0, r: 98, fill: 'none', stroke: col.mid, 'stroke-width': 2.5,
        'stroke-dasharray': '8 14', class: 'sparkle-spin-rev'
      }));
      g.appendChild(svgEl('circle', {
        cx: 0, cy: 0, r: 74, fill: 'none', stroke: '#ffffff', 'stroke-width': 2,
        opacity: 0.7, class: 'sparkle-shockwave'
      }));
    } else if (cfg.sparkle === 'lightning') {
      const bolts = [
        { tx: -76, ty: -46, rot: -28 },
        { tx: 76, ty: -44, rot: 28 },
        { tx: -86, ty: 18, rot: -65 },
        { tx: 86, ty: 20, rot: 65 },
        { tx: -54, ty: 72, rot: -130 },
        { tx: 56, ty: 70, rot: 130 }
      ];
      bolts.forEach((b, idx) => {
        const boltG = svgEl('g', {
          transform: `translate(${b.tx}, ${b.ty}) rotate(${b.rot})`,
          class: `sparkle-bolt bolt-${idx % 2}`
        });
        boltG.appendChild(svgEl('polygon', {
          points: '0,-18 -9,2 -1,2 -6,18 10,-2 2,-2',
          fill: idx % 2 === 0 ? '#ffffff' : col.rim,
          stroke: INK,
          'stroke-width': 2
        }));
        g.appendChild(boltG);
      });
    } else if (cfg.sparkle === 'nova') {
      const raysG = svgEl('g', { class: 'sparkle-spin-slow' });
      for (let i = 0; i < 10; i += 1) {
        const deg = i * 36;
        raysG.appendChild(svgEl('polygon', {
          points: '0,-20 6,-106 -6,-106',
          transform: `rotate(${deg})`,
          fill: i % 2 === 0 ? col.rim : col.mid,
          opacity: i % 2 === 0 ? 0.52 : 0.32
        }));
      }
      g.appendChild(raysG);
      [0, 45, 90, 135, 180, 225, 270, 315].forEach((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const r = i % 2 === 0 ? 86 : 70;
        g.appendChild(svgEl('circle', {
          cx: Math.cos(rad) * r,
          cy: Math.sin(rad) * r,
          r: i % 2 === 0 ? 5.5 : 3.8,
          fill: '#ffffff',
          class: 'sparkle-twinkle'
        }));
      });
    } else {
      // prism — orbiting glowing geometric crystals
      const orbitG = svgEl('g', { class: 'sparkle-spin' });
      [0, 72, 144, 216, 288].forEach((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const dist = 86;
        const sx = Math.cos(rad) * dist;
        const sy = Math.sin(rad) * dist;
        orbitG.appendChild(svgEl('polygon', {
          points: '0,-12 9,0 0,12 -9,0',
          transform: `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${deg})`,
          fill: i % 2 === 0 ? col.rim : '#ffffff',
          stroke: INK,
          'stroke-width': 2.2,
          class: 'sparkle-twinkle'
        }));
      });
      g.appendChild(orbitG);
    }

    return g;
  }

  function buildGeometricBody(cfg, col, uid) {
    const g = svgEl('g', { class: 'geo-body' });
    const strokeAttr = {
      fill: `url(#body-${uid})`,
      stroke: INK,
      'stroke-width': 4,
      'stroke-linejoin': 'round'
    };

    if (cfg.shape === 'circle') {
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 62, fill: 'none', stroke: col.rim, 'stroke-width': 2.6, opacity: 0.7 }));
      g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 58, ...strokeAttr }));
      g.appendChild(svgEl('path', {
        d: 'M-40 -26 C-28 -44, -6 -50, 14 -46',
        fill: 'none', stroke: '#ffffff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.45
      }));
    } else if (cfg.shape === 'square') {
      g.appendChild(svgEl('rect', { x: -58, y: -58, width: 116, height: 116, rx: 24, fill: 'none', stroke: col.rim, 'stroke-width': 2.6, opacity: 0.7 }));
      g.appendChild(svgEl('rect', { x: -54, y: -54, width: 108, height: 108, rx: 22, ...strokeAttr }));
      g.appendChild(svgEl('path', {
        d: 'M-36 -42 H18',
        fill: 'none', stroke: '#ffffff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.45
      }));
    } else if (cfg.shape === 'triangle') {
      const triD = 'M-8 -56 Q0 -68 8 -56 L58 36 Q66 52 50 52 L-50 52 Q-66 52 -58 36 Z';
      g.appendChild(svgEl('path', {
        d: triD, fill: 'none', stroke: col.rim, 'stroke-width': 6.5, opacity: 0.45
      }));
      g.appendChild(svgEl('path', { d: triD, ...strokeAttr }));
      g.appendChild(svgEl('path', {
        d: 'M-16 -22 L-4 -44',
        fill: 'none', stroke: '#ffffff', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: 0.45
      }));
    } else {
      // diamond
      const diaD = 'M-6 -60 Q0 -68 6 -60 L58 -6 Q66 0 58 6 L6 60 Q0 68 -6 60 L-58 6 Q-66 0 -58 -6 Z';
      g.appendChild(svgEl('path', {
        d: diaD, fill: 'none', stroke: col.rim, 'stroke-width': 6.5, opacity: 0.45
      }));
      g.appendChild(svgEl('path', { d: diaD, ...strokeAttr }));
      g.appendChild(svgEl('path', {
        d: 'M-26 -24 L-4 -46',
        fill: 'none', stroke: '#ffffff', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: 0.45
      }));
    }

    return g;
  }

  function buildHair(cfg, col) {
    const metrics = SHAPE_METRICS[cfg.shape] || SHAPE_METRICS.circle;
    const g = svgEl('g', {
      class: 'geo-hair',
      transform: `translate(0, ${metrics.hairY}) scale(${metrics.hairScale})`
    });
    if (cfg.hair === 'none') return g;

    const hairFill = col.dark;
    const hiStroke = col.rim;
    const baseAttr = {
      fill: hairFill,
      stroke: INK,
      'stroke-width': 3.4,
      'stroke-linejoin': 'round'
    };

    if (cfg.hair === 'spiky') {
      g.appendChild(svgEl('path', {
        d: 'M-34 8 L-38 -12 L-20 -6 L-12 -28 L0 -12 L16 -28 L20 -6 L38 -10 L32 8 Q0 2 -34 8 Z',
        ...baseAttr
      }));
      g.appendChild(svgEl('path', {
        d: 'M-16 -10 L-10 -20 M10 -12 L15 -20',
        stroke: hiStroke, 'stroke-width': 2.5, 'stroke-linecap': 'round'
      }));
    } else if (cfg.hair === 'tuft') {
      g.appendChild(svgEl('path', {
        d: 'M-14 6 C-20 -12, -4 -28, 22 -24 C14 -14, 18 -4, 30 -6 C18 6, 4 6, -14 6 Z',
        ...baseAttr
      }));
      g.appendChild(svgEl('path', {
        d: 'M-4 -10 C4 -18, 12 -18, 16 -16',
        fill: 'none', stroke: hiStroke, 'stroke-width': 2.4, 'stroke-linecap': 'round'
      }));
    } else if (cfg.hair === 'mohawk') {
      g.appendChild(svgEl('path', {
        d: 'M-14 6 L-16 -24 L-2 -34 L12 -26 L18 -32 L16 6 Z',
        fill: col.rim, stroke: INK, 'stroke-width': 3.4, 'stroke-linejoin': 'round'
      }));
      g.appendChild(svgEl('path', {
        d: 'M-6 -14 L0 -25 L8 -16',
        fill: 'none', stroke: '#ffffff', 'stroke-width': 2.4, 'stroke-linecap': 'round'
      }));
    } else if (cfg.hair === 'bangs') {
      g.appendChild(svgEl('path', {
        d: 'M-38 14 C-34 -14, 34 -14, 38 14 L24 4 L12 14 L0 2 L-12 14 L-24 4 Z',
        ...baseAttr
      }));
      g.appendChild(svgEl('path', {
        d: 'M-22 -2 Q0 -8 22 -2',
        fill: 'none', stroke: hiStroke, 'stroke-width': 2.4, 'stroke-linecap': 'round'
      }));
    } else {
      // bun
      g.appendChild(svgEl('circle', { cx: 0, cy: -14, r: 16, ...baseAttr }));
      g.appendChild(svgEl('path', {
        d: 'M-28 8 Q0 -6 28 8',
        fill: 'none', stroke: INK, 'stroke-width': 5, 'stroke-linecap': 'round'
      }));
      g.appendChild(svgEl('path', {
        d: 'M-7 -20 C-2 -24, 6 -23, 8 -16',
        fill: 'none', stroke: hiStroke, 'stroke-width': 2.6, 'stroke-linecap': 'round'
      }));
    }

    return g;
  }

  function buildEyes(cfg, col, faceY) {
    const g = svgEl('g', {
      class: 'geo-eyes',
      transform: `translate(0, ${faceY - 12})`
    });

    if (cfg.eyes === 'cyber') {
      // Glowing cyber visor eyes
      g.appendChild(svgEl('rect', {
        x: -36, y: -11, width: 72, height: 22, rx: 10,
        fill: '#0b0818', stroke: INK, 'stroke-width': 3
      }));
      g.appendChild(svgEl('rect', {
        x: -25, y: -5, width: 17, height: 10, rx: 4,
        fill: col.rim
      }));
      g.appendChild(svgEl('rect', {
        x: 8, y: -5, width: 17, height: 10, rx: 4,
        fill: col.rim
      }));
      g.appendChild(svgEl('line', {
        x1: -28, y1: -8, x2: 28, y2: -8,
        stroke: '#ffffff', 'stroke-width': 1.6, opacity: 0.55
      }));
      return g;
    }

    [-18, 18].forEach((ex) => {
      const eyeG = svgEl('g', { class: 'char-eye-wrap' });
      if (cfg.eyes === 'happy') {
        eyeG.appendChild(svgEl('path', {
          d: `M${ex - 9} 2 Q${ex} -10 ${ex + 9} 2`,
          fill: 'none', stroke: INK, 'stroke-width': 4.4, 'stroke-linecap': 'round'
        }));
      } else if (cfg.eyes === 'star') {
        eyeG.appendChild(svgEl('circle', {
          cx: ex, cy: 0, r: 10.5, fill: '#0b0818', stroke: INK, 'stroke-width': 2.6
        }));
        eyeG.appendChild(svgEl('path', {
          d: `M${ex} -7 L${ex + 2} -2 L${ex + 7} 0 L${ex + 2} 2 L${ex} 7 L${ex - 2} 2 L${ex - 7} 0 L${ex - 2} -2 Z`,
          fill: '#ffffff'
        }));
        eyeG.appendChild(svgEl('circle', {
          cx: ex, cy: 0, r: 11, fill: col.mid, class: 'char-eyelid'
        }));
      } else if (cfg.eyes === 'focused') {
        eyeG.appendChild(svgEl('circle', {
          cx: ex, cy: 1, r: 9.5, fill: '#ffffff', stroke: INK, 'stroke-width': 2.8
        }));
        eyeG.appendChild(svgEl('circle', { cx: ex, cy: 1.5, r: 4.5, fill: '#0b0818' }));
        eyeG.appendChild(svgEl('circle', { cx: ex - 1.5, cy: -0.5, r: 1.8, fill: '#ffffff' }));
        eyeG.appendChild(svgEl('path', {
          d: ex < 0 ? `M${ex - 11} -9 L${ex + 9} -5` : `M${ex - 9} -5 L${ex + 11} -9`,
          fill: 'none', stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round'
        }));
        eyeG.appendChild(svgEl('ellipse', {
          cx: ex, cy: 1, rx: 11, ry: 10, fill: col.mid, class: 'char-eyelid'
        }));
      } else {
        // classic expressive eyes
        eyeG.appendChild(svgEl('ellipse', {
          cx: ex, cy: 0, rx: 9, ry: 11,
          fill: '#ffffff', stroke: INK, 'stroke-width': 2.8
        }));
        eyeG.appendChild(svgEl('circle', { cx: ex, cy: 1, r: 4.8, fill: '#0b0818' }));
        eyeG.appendChild(svgEl('circle', { cx: ex - 2, cy: -2.2, r: 2.2, fill: '#ffffff' }));
        eyeG.appendChild(svgEl('ellipse', {
          cx: ex, cy: 0, rx: 10.5, ry: 11.5, fill: col.mid, class: 'char-eyelid'
        }));
      }
      g.appendChild(eyeG);
    });

    return g;
  }

  function buildMouths(cfg, faceY) {
    const g = svgEl('g', {
      class: 'geo-mouth-wrap',
      transform: `translate(0, ${faceY + 14})`
    });

    // Cheek blush accents
    g.appendChild(svgEl('ellipse', { cx: -28, cy: -3, rx: 6, ry: 3.2, fill: '#ffffff', opacity: 0.34 }));
    g.appendChild(svgEl('ellipse', { cx: 28, cy: -3, rx: 6, ry: 3.2, fill: '#ffffff', opacity: 0.34 }));

    // Chosen idle mouth
    const mIdle = svgEl('g', { class: 'char-mouth char-mouth-idle' });
    if (cfg.mouth === 'grin') {
      mIdle.appendChild(svgEl('path', {
        d: 'M-15 -3 Q0 14 15 -3 Z',
        fill: '#ffffff', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round'
      }));
    } else if (cfg.mouth === 'cool') {
      mIdle.appendChild(svgEl('path', {
        d: 'M-12 2 Q0 0 13 -3',
        fill: 'none', stroke: INK, 'stroke-width': 3.6, 'stroke-linecap': 'round'
      }));
    } else if (cfg.mouth === 'cat') {
      mIdle.appendChild(svgEl('path', {
        d: 'M-13 0 Q-6 7 0 0 Q6 7 13 0',
        fill: 'none', stroke: INK, 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      }));
    } else if (cfg.mouth === 'surprised') {
      mIdle.appendChild(svgEl('ellipse', {
        cx: 0, cy: 2, rx: 6.5, ry: 8,
        fill: '#1f0b2e', stroke: INK, 'stroke-width': 3
      }));
    } else {
      mIdle.appendChild(svgEl('path', {
        d: 'M-12 -1 Q0 9 12 -1',
        fill: 'none', stroke: INK, 'stroke-width': 3.6, 'stroke-linecap': 'round'
      }));
    }
    g.appendChild(mIdle);

    // Celebration happy mouth (used on podium / ACCESO CONCEDIDO)
    const mHappy = svgEl('g', { class: 'char-mouth char-mouth-happy' });
    mHappy.appendChild(svgEl('path', {
      d: 'M-16 -4 Q0 15 16 -4 Z',
      fill: '#ffffff', stroke: INK, 'stroke-width': 3, 'stroke-linejoin': 'round'
    }));
    g.appendChild(mHappy);

    // Alert frown mouth (used on ACCESO DENEGADO)
    const mAlert = svgEl('g', { class: 'char-mouth char-mouth-alert' });
    mAlert.appendChild(svgEl('path', {
      d: 'M-12 5 Q0 -5 12 5',
      fill: 'none', stroke: INK, 'stroke-width': 3.6, 'stroke-linecap': 'round'
    }));
    g.appendChild(mAlert);

    // Voice-call speaking mouth
    const mTalk = svgEl('g', { class: 'char-mouth char-mouth-talk' });
    mTalk.appendChild(svgEl('ellipse', {
      cx: 0, cy: 2, rx: 8.5, ry: 5.5,
      fill: '#2c0b29', stroke: INK, 'stroke-width': 2.8,
      class: 'char-mouth-talk-aperture'
    }));
    g.appendChild(mTalk);

    return g;
  }

  function buildCallerHeadset(col) {
    const g = svgEl('g', { class: 'geo-caller-headset' });
    g.appendChild(svgEl('path', {
      d: 'M-58 4 C-60 -62, 60 -62, 58 4',
      fill: 'none', stroke: INK, 'stroke-width': 7.5, 'stroke-linecap': 'round'
    }));
    g.appendChild(svgEl('path', {
      d: 'M-58 4 C-60 -62, 60 -62, 58 4',
      fill: 'none', stroke: col.rim, 'stroke-width': 3, 'stroke-linecap': 'round'
    }));
    g.appendChild(svgEl('rect', {
      x: 50, y: -8, width: 12, height: 24, rx: 5,
      fill: col.mid, stroke: INK, 'stroke-width': 2.8
    }));
    g.appendChild(svgEl('path', {
      d: 'M55 14 Q42 28 16 24',
      fill: 'none', stroke: INK, 'stroke-width': 3.2, 'stroke-linecap': 'round'
    }));
    return g;
  }

  function buildSvgCharacter(cfg, col, options) {
    const isPodium = options.view === 'podium';
    const isSparkling = isPodium || Boolean(options.sparklePreview);
    const sizeBox = isPodium ? 260 : 220;
    const center = sizeBox / 2;
    const uid = ++instanceCounter;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${sizeBox} ${sizeBox}`,
      class: `char-svg${isPodium ? ' podium-hero-svg' : ''}`,
      role: 'img',
      'aria-hidden': 'true'
    });
    createDefs(svg, uid, col, isPodium);

    const root = isPodium ? svgEl('g') : svgEl('g', { 'clip-path': `url(#clip-${uid})` });
    if (!isPodium) {
      root.appendChild(svgEl('rect', { x: 0, y: 0, width: 220, height: 220, fill: `url(#bg-${uid})` }));
    }

    // Center stage
    const stage = svgEl('g', { transform: `translate(${center}, ${center})` });

    // Background glow aura
    stage.appendChild(svgEl('circle', {
      cx: 0, cy: 0, r: isPodium ? 105 : 86, fill: `url(#glow-${uid})`
    }));

    // Destello layer behind & around character
    stage.appendChild(buildDestello(cfg, col, isSparkling));

    // Character body + face + hair group
    const charGroup = svgEl('g', {
      class: `char-head-group${isPodium ? ' geo-podium-bounce' : ''}`
    });
    const metrics = SHAPE_METRICS[cfg.shape] || SHAPE_METRICS.circle;

    charGroup.appendChild(buildGeometricBody(cfg, col, uid));
    charGroup.appendChild(buildHair(cfg, col));
    charGroup.appendChild(buildEyes(cfg, col, metrics.faceY));
    charGroup.appendChild(buildMouths(cfg, metrics.faceY));

    if (options.hasHeadset) {
      charGroup.appendChild(buildCallerHeadset(col));
    }

    stage.appendChild(charGroup);
    root.appendChild(stage);
    svg.appendChild(root);
    return svg;
  }

  function createAvatar(avatarInput, options = {}) {
    const callerMeta = typeof avatarInput === 'string' ? CALLERS[avatarInput] : null;
    const cfg = normalizeAvatar(avatarInput);
    const view = options.view === 'podium' ? 'podium' : 'normal';
    const size = options.size || (view === 'podium' ? 'podium' : 'md');
    const expression = options.expression || (view === 'podium' ? 'happy' : 'idle');
    const speaking = Boolean(options.speaking);
    const sparklePreview = Boolean(options.sparklePreview);
    const col = findOption('color', cfg.color);

    const wrap = document.createElement('div');
    wrap.className = `char-portrait view-${view} size-${size} expr-${expression}${speaking ? ' is-speaking' : ''}${sparklePreview ? ' sparkle-preview' : ''}`;
    if (typeof avatarInput === 'string') {
      wrap.setAttribute('data-character-id', avatarInput);
    }

    wrap.appendChild(
      buildSvgCharacter(cfg, col, {
        view,
        sparklePreview,
        hasHeadset: Boolean(callerMeta && callerMeta.hasHeadset)
      })
    );
    return wrap;
  }

  function getAgentMeta(avatarInput) {
    if (typeof avatarInput === 'string') {
      const preset = PRESETS.find((p) => p.id === avatarInput);
      if (preset) return preset;
    }
    const cfg = normalizeAvatar(avatarInput);
    const shapeLabel = findOption('shape', cfg.shape).label;
    const sparkleLabel = findOption('sparkle', cfg.sparkle).label;
    return {
      name: 'Agente',
      role: `${shapeLabel} · ${sparkleLabel}`
    };
  }

  global.CyberCharacters = {
    SCHEMA,
    PRESETS,
    AGENTS: PRESETS,
    AGENT_IDS: PRESETS.map((p) => p.id),
    CALLERS,
    normalizeAvatar,
    randomAvatar,
    getAgentMeta,
    createAvatar,
    createPortrait: createAvatar
  };
})(window);
