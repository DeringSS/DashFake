(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  let instanceCounter = 0;

  const AGENTS = [
    {
      id: 'agent-1',
      name: 'Kira',
      role: 'Analista SOC',
      skinTop: '#ecc1a1',
      skinShadow: '#c38c69',
      hairColor: '#1a1126',
      hairHi: '#3d285c',
      eyeColor: '#3a2218',
      jacketMain: '#181b2e',
      jacketAlt: '#262b47',
      accent: '#2EE6D6',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 34,
      hairStyle: 'sleek-bun',
      collarStyle: 'cyber-collar',
      facialHair: false,
      glasses: false,
      earpiece: 'cyan',
      headset: false
    },
    {
      id: 'agent-2',
      name: 'Mateo',
      role: 'Cazador de Amenazas',
      skinTop: '#dcae88',
      skinShadow: '#ac754e',
      hairColor: '#1b141c',
      hairHi: '#423044',
      eyeColor: '#2c1e16',
      jacketMain: '#1c112a',
      jacketAlt: '#2d1c44',
      accent: '#E01FD0',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 38,
      hairStyle: 'wavy-short',
      collarStyle: 'hoodie-tech',
      facialHair: 'stubble',
      glasses: false,
      earpiece: false,
      headset: false
    },
    {
      id: 'agent-3',
      name: 'Valeria',
      role: 'Defensora de Red',
      skinTop: '#f0cbb0',
      skinShadow: '#c79370',
      hairColor: '#241428',
      hairHi: '#562960',
      eyeColor: '#254a4d',
      jacketMain: '#15192b',
      jacketAlt: '#222b45',
      accent: '#FF8AF0',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 33,
      hairStyle: 'shoulder-parted',
      collarStyle: 'tactical-collar',
      facialHair: false,
      glasses: false,
      earpiece: 'silver',
      headset: false
    },
    {
      id: 'agent-4',
      name: 'Diego',
      role: 'Auditor Forense',
      skinTop: '#c99773',
      skinShadow: '#986644',
      hairColor: '#17151f',
      hairHi: '#39334d',
      eyeColor: '#2a1d17',
      jacketMain: '#141724',
      jacketAlt: '#23283d',
      accent: '#2EE6D6',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 37,
      hairStyle: 'neat-side',
      collarStyle: 'blazer',
      facialHair: 'beard',
      glasses: true,
      earpiece: false,
      headset: false
    },
    {
      id: 'agent-5',
      name: 'Camila',
      role: 'Especialista Cripto',
      skinTop: '#e7bba0',
      skinShadow: '#bb8464',
      hairColor: '#161124',
      hairHi: '#482866',
      eyeColor: '#362338',
      jacketMain: '#1e1029',
      jacketAlt: '#331c45',
      accent: '#FF8AF0',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 33,
      hairStyle: 'asym-bob',
      collarStyle: 'high-collar',
      facialHair: false,
      glasses: false,
      earpiece: false,
      headset: false
    },
    {
      id: 'agent-6',
      name: 'Sebastián',
      role: 'Respuesta a Incidentes',
      skinTop: '#b8825e',
      skinShadow: '#875436',
      hairColor: '#141218',
      hairHi: '#312c3c',
      eyeColor: '#241813',
      jacketMain: '#121c26',
      jacketAlt: '#1e3040',
      accent: '#2EE6D6',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 39,
      hairStyle: 'clean-fade',
      collarStyle: 'tactical-collar',
      facialHair: 'stubble',
      glasses: false,
      earpiece: 'cyan',
      headset: false
    }
  ];

  const CALLERS = [
    {
      id: 'caller-1',
      name: 'Sofía Vargas',
      role: 'Monitoreo · Banco Aurora',
      skinTop: '#ecc3a6',
      skinShadow: '#c18c6a',
      hairColor: '#221521',
      hairHi: '#4a2d48',
      eyeColor: '#332018',
      jacketMain: '#191b2c',
      jacketAlt: '#272c47',
      accent: '#2EE6D6',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 33,
      hairStyle: 'sleek-bun',
      collarStyle: 'blazer',
      facialHair: false,
      glasses: false,
      earpiece: false,
      headset: true
    },
    {
      id: 'caller-2',
      name: 'Andrés Méndez',
      role: 'Dirección Financiera · Grupo Solís',
      skinTop: '#d7a887',
      skinShadow: '#a37151',
      hairColor: '#2a2835',
      hairHi: '#6b677e',
      eyeColor: '#2a211b',
      jacketMain: '#141622',
      jacketAlt: '#252a3f',
      accent: '#E01FD0',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 39,
      hairStyle: 'exec-swept',
      collarStyle: 'blazer',
      facialHair: 'stubble',
      glasses: false,
      earpiece: false,
      headset: false
    },
    {
      id: 'caller-3',
      name: 'Daniela Rojas',
      role: 'Mesa de Ayuda TI · Industrias Solís',
      skinTop: '#f0ccb3',
      skinShadow: '#c49272',
      hairColor: '#1f1722',
      hairHi: '#4b3352',
      eyeColor: '#2e453b',
      jacketMain: '#13202a',
      jacketAlt: '#1e3545',
      accent: '#2EE6D6',
      rimLeft: '#E01FD0',
      rimRight: '#2EE6D6',
      jawWidth: 33,
      hairStyle: 'shoulder-parted',
      collarStyle: 'polo-tech',
      facialHair: false,
      glasses: false,
      earpiece: 'silver',
      headset: false
    }
  ];

  const ALL_BY_ID = new Map(
    [...AGENTS, ...CALLERS].map((c) => [c.id, c])
  );

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) {
        node.setAttribute(k, String(v));
      }
    }
    return node;
  }

  function buildBackHair(spec, defsIds) {
    const g = svgEl('g', { class: 'char-hair-back' });
    if (spec.hairStyle === 'shoulder-parted') {
      g.appendChild(
        svgEl('path', {
          d: 'M62 78 C54 114, 52 152, 60 176 L160 176 C168 152, 166 114, 158 78 C148 44, 72 44, 62 78 Z',
          fill: `url(#${defsIds.hairGrad})`
        })
      );
    } else if (spec.hairStyle === 'asym-bob') {
      g.appendChild(
        svgEl('path', {
          d: 'M61 80 C55 112, 57 142, 67 154 L153 150 C162 136, 164 108, 157 78 C146 42, 74 42, 61 80 Z',
          fill: `url(#${defsIds.hairGrad})`
        })
      );
    } else if (spec.hairStyle === 'sleek-bun') {
      g.appendChild(
        svgEl('circle', {
          cx: 110,
          cy: 39,
          r: 20,
          fill: `url(#${defsIds.hairGrad})`
        })
      );
    }
    return g;
  }

  function buildFrontHair(spec, defsIds) {
    const g = svgEl('g', { class: 'char-hair-front' });
    const fill = `url(#${defsIds.hairGrad})`;

    if (spec.hairStyle === 'sleek-bun') {
      g.appendChild(
        svgEl('path', {
          d: 'M67 88 C66 48, 154 48, 153 88 C147 64, 127 57, 110 61 C93 57, 73 64, 67 88 Z',
          fill
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M76 66 C92 53, 126 53, 144 65',
          stroke: spec.hairHi,
          'stroke-width': 2.2,
          fill: 'none',
          opacity: 0.7
        })
      );
    } else if (spec.hairStyle === 'wavy-short') {
      g.appendChild(
        svgEl('path', {
          d: 'M66 94 C63 54, 86 38, 113 40 C141 42, 158 59, 154 94 C150 74, 137 64, 120 65 C106 66, 94 60, 84 68 C74 75, 71 84, 66 94 Z',
          fill
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M82 52 C100 45, 124 47, 138 56',
          stroke: spec.hairHi,
          'stroke-width': 2.4,
          fill: 'none',
          opacity: 0.75
        })
      );
    } else if (spec.hairStyle === 'shoulder-parted') {
      g.appendChild(
        svgEl('path', {
          d: 'M65 96 C65 50, 155 50, 155 96 C148 70, 130 60, 114 63 C98 66, 75 72, 65 96 Z',
          fill
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M113 60 C128 63, 143 72, 148 92',
          stroke: spec.hairHi,
          'stroke-width': 2,
          fill: 'none',
          opacity: 0.65
        })
      );
    } else if (spec.hairStyle === 'neat-side' || spec.hairStyle === 'exec-swept') {
      g.appendChild(
        svgEl('path', {
          d: 'M67 93 C64 51, 88 38, 116 41 C143 44, 156 60, 153 93 C149 72, 135 62, 115 62 C93 62, 77 69, 67 93 Z',
          fill
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M84 53 C103 46, 128 48, 141 59',
          stroke: spec.hairHi,
          'stroke-width': 2.5,
          fill: 'none',
          opacity: 0.8
        })
      );
    } else if (spec.hairStyle === 'asym-bob') {
      g.appendChild(
        svgEl('path', {
          d: 'M65 96 C64 46, 154 46, 155 95 C148 72, 132 61, 112 64 C95 66, 79 80, 65 96 Z',
          fill
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M71 78 C72 106, 74 128, 82 142 C72 135, 65 112, 65 92 Z',
          fill
        })
      );
    } else if (spec.hairStyle === 'clean-fade') {
      g.appendChild(
        svgEl('path', {
          d: 'M68 88 C67 52, 86 41, 110 41 C134 41, 153 52, 152 88 C148 68, 136 60, 110 60 C84 60, 72 68, 68 88 Z',
          fill
        })
      );
    }
    return g;
  }

  function buildTorso(spec, defsIds) {
    const g = svgEl('g', { class: 'char-torso' });

    // Neck + chin cast shadow
    g.appendChild(
      svgEl('path', {
        d: 'M92 142 L90 176 L130 176 L128 142 Z',
        fill: `url(#${defsIds.skinGrad})`
      })
    );
    g.appendChild(
      svgEl('ellipse', {
        cx: 110,
        cy: 147,
        rx: 20,
        ry: 9,
        fill: spec.skinShadow,
        opacity: 0.65
      })
    );

    // Base shoulders & inner dark shirt
    g.appendChild(
      svgEl('path', {
        d: 'M24 222 C28 184, 58 164, 88 162 L132 162 C162 164, 192 184, 196 222 Z',
        fill: spec.jacketMain
      })
    );
    g.appendChild(
      svgEl('path', {
        d: 'M86 162 L110 206 L134 162 Z',
        fill: '#0a0514'
      })
    );

    // Jacket / collar design
    if (spec.collarStyle === 'blazer') {
      g.appendChild(
        svgEl('path', {
          d: 'M84 162 L74 198 L104 220 L92 162 Z M136 162 L146 198 L116 220 L128 162 Z',
          fill: spec.jacketAlt
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M86 163 L106 218 M134 163 L114 218',
          stroke: spec.accent,
          'stroke-width': 1.4,
          opacity: 0.65
        })
      );
    } else if (spec.collarStyle === 'high-collar' || spec.collarStyle === 'tactical-collar') {
      g.appendChild(
        svgEl('path', {
          d: 'M72 164 L84 148 L96 166 L124 166 L136 148 L148 164 L138 222 L82 222 Z',
          fill: spec.jacketAlt
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M84 150 L96 167 L124 167 L136 150',
          fill: 'none',
          stroke: spec.accent,
          'stroke-width': 1.8,
          opacity: 0.8
        })
      );
    } else if (spec.collarStyle === 'hoodie-tech') {
      g.appendChild(
        svgEl('path', {
          d: 'M64 172 C72 152, 88 150, 94 165 L126 165 C132 150, 148 152, 156 172 L146 222 L74 222 Z',
          fill: spec.jacketAlt
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M76 172 L96 220 M144 172 L124 220',
          stroke: spec.accent,
          'stroke-width': 1.6,
          opacity: 0.65
        })
      );
    } else {
      // cyber-collar / polo-tech
      g.appendChild(
        svgEl('path', {
          d: 'M74 164 L92 154 L106 184 L114 184 L128 154 L146 164 L142 222 L78 222 Z',
          fill: spec.jacketAlt
        })
      );
      g.appendChild(
        svgEl('path', {
          d: 'M92 155 L110 188 L128 155',
          fill: 'none',
          stroke: spec.accent,
          'stroke-width': 2,
          opacity: 0.78
        })
      );
    }

    // Dual neon rim contour lines along shoulders
    g.appendChild(
      svgEl('path', {
        d: 'M28 219 C32 186, 58 168, 86 164',
        fill: 'none',
        stroke: spec.rimLeft,
        'stroke-width': 2.2,
        opacity: 0.85
      })
    );
    g.appendChild(
      svgEl('path', {
        d: 'M192 219 C188 186, 162 168, 134 164',
        fill: 'none',
        stroke: spec.rimRight,
        'stroke-width': 2.2,
        opacity: 0.85
      })
    );

    return g;
  }

  function buildFace(spec, defsIds) {
    const g = svgEl('g', { class: 'char-head-group' });
    const jw = spec.jawWidth;

    // Ears
    g.appendChild(
      svgEl('ellipse', {
        cx: 110 - jw - 4,
        cy: 106,
        rx: 6.5,
        ry: 11,
        fill: spec.skinShadow
      })
    );
    g.appendChild(
      svgEl('ellipse', {
        cx: 110 + jw + 4,
        cy: 106,
        rx: 6.5,
        ry: 11,
        fill: spec.skinShadow
      })
    );

    // Sculpted human head silhouette
    const headD = [
      `M${110 - jw} 88`,
      `C${110 - jw} 58, ${110 + jw} 58, ${110 + jw} 88`,
      `C${110 + jw} 112, ${110 + jw - 6} 131, 122 141`,
      `C116 146, 104 146, 98 141`,
      `C${110 - jw + 6} 131, ${110 - jw} 112, ${110 - jw} 88 Z`
    ].join(' ');
    g.appendChild(
      svgEl('path', {
        d: headD,
        fill: `url(#${defsIds.skinGrad})`,
        stroke: spec.rimRight,
        'stroke-width': 0.9,
        'stroke-opacity': 0.45
      })
    );

    // Subtle cheek / temple shading for dimensional realism
    g.appendChild(
      svgEl('path', {
        d: `M${110 - jw + 3} 102 C${110 - jw + 6} 122, 95 136, 103 141 C90 135, ${110 - jw} 118, ${110 - jw + 1} 98 Z`,
        fill: spec.skinShadow,
        opacity: 0.28
      })
    );

    // Optional facial hair
    if (spec.facialHair === 'beard') {
      g.appendChild(
        svgEl('path', {
          d: `M${110 - jw + 3} 110 C${110 - jw + 6} 132, 98 145, 110 146 C122 145, ${110 + jw - 6} 132, ${110 + jw - 3} 110 C134 126, 122 136, 110 136 C98 136, 86 126, ${110 - jw + 3} 110 Z`,
          fill: spec.hairColor,
          opacity: 0.58
        })
      );
    } else if (spec.facialHair === 'stubble') {
      g.appendChild(
        svgEl('path', {
          d: `M${110 - jw + 4} 114 C${110 - jw + 8} 133, 98 143, 110 144 C122 143, ${110 + jw - 8} 133, ${110 + jw - 4} 114 C132 128, 120 137, 110 137 C100 137, 88 128, ${110 - jw + 4} 114 Z`,
          fill: spec.hairColor,
          opacity: 0.22
        })
      );
    }

    // Eyebrows
    const brows = svgEl('g', { class: 'char-brows' });
    brows.appendChild(
      svgEl('path', {
        d: 'M84 91 Q93 87 102 90',
        fill: 'none',
        stroke: spec.hairColor,
        'stroke-width': 2.8,
        'stroke-linecap': 'round'
      })
    );
    brows.appendChild(
      svgEl('path', {
        d: 'M118 90 Q127 87 136 91',
        fill: 'none',
        stroke: spec.hairColor,
        'stroke-width': 2.8,
        'stroke-linecap': 'round'
      })
    );
    g.appendChild(brows);

    // Eyes + animated upper eyelids
    const eyeCenters = [93, 127];
    eyeCenters.forEach((ex) => {
      const eyeG = svgEl('g', { class: 'char-eye-wrap' });
      eyeG.appendChild(
        svgEl('ellipse', {
          cx: ex,
          cy: 99,
          rx: 7.4,
          ry: 4.3,
          fill: '#f3f5fa'
        })
      );
      eyeG.appendChild(
        svgEl('circle', {
          cx: ex,
          cy: 99,
          r: 3.6,
          fill: spec.eyeColor
        })
      );
      eyeG.appendChild(
        svgEl('circle', {
          cx: ex,
          cy: 99,
          r: 1.8,
          fill: '#0c0814'
        })
      );
      // Specular catchlight
      eyeG.appendChild(
        svgEl('circle', {
          cx: ex + 1.3,
          cy: 97.8,
          r: 0.9,
          fill: '#ffffff'
        })
      );
      // Upper lash contour
      eyeG.appendChild(
        svgEl('path', {
          d: `M${ex - 8} 98.5 Q${ex} 93.8 ${ex + 8} 98.5`,
          fill: 'none',
          stroke: '#160d1c',
          'stroke-width': 1.7,
          'stroke-linecap': 'round'
        })
      );
      // Animated eyelid for natural blinking
      eyeG.appendChild(
        svgEl('ellipse', {
          cx: ex,
          cy: 98.5,
          rx: 8.5,
          ry: 5.5,
          fill: spec.skinTop,
          class: 'char-eyelid'
        })
      );
      g.appendChild(eyeG);
    });

    // Sculpted nose shadow & bridge
    g.appendChild(
      svgEl('path', {
        d: 'M109 98 L107.5 113 Q110 116 113.5 113',
        fill: 'none',
        stroke: spec.skinShadow,
        'stroke-width': 1.8,
        'stroke-linecap': 'round',
        opacity: 0.85
      })
    );

    // Optional futuristic slim glasses
    if (spec.glasses) {
      const gl = svgEl('g', { class: 'char-glasses' });
      gl.appendChild(
        svgEl('rect', {
          x: 80,
          y: 92,
          width: 25,
          height: 14,
          rx: 3,
          fill: 'rgba(46, 230, 214, 0.12)',
          stroke: '#2EE6D6',
          'stroke-width': 1.5
        })
      );
      gl.appendChild(
        svgEl('rect', {
          x: 115,
          y: 92,
          width: 25,
          height: 14,
          rx: 3,
          fill: 'rgba(46, 230, 214, 0.12)',
          stroke: '#2EE6D6',
          'stroke-width': 1.5
        })
      );
      gl.appendChild(
        svgEl('line', {
          x1: 105,
          y1: 98,
          x2: 115,
          y2: 98,
          stroke: '#2EE6D6',
          'stroke-width': 1.5
        })
      );
      g.appendChild(gl);
    }

    // Mouth states: idle, happy, alert, talking
    const mouthIdle = svgEl('g', { class: 'char-mouth char-mouth-idle' });
    mouthIdle.appendChild(
      svgEl('path', {
        d: 'M100 125 Q110 127.5 120 125',
        fill: 'none',
        stroke: '#7e433c',
        'stroke-width': 2.2,
        'stroke-linecap': 'round'
      })
    );
    mouthIdle.appendChild(
      svgEl('path', {
        d: 'M105 129 Q110 131 115 129',
        fill: 'none',
        stroke: spec.skinShadow,
        'stroke-width': 1.2,
        opacity: 0.65
      })
    );
    g.appendChild(mouthIdle);

    const mouthHappy = svgEl('g', { class: 'char-mouth char-mouth-happy' });
    mouthHappy.appendChild(
      svgEl('path', {
        d: 'M98 123 Q110 132 122 123',
        fill: 'none',
        stroke: '#7e433c',
        'stroke-width': 2.4,
        'stroke-linecap': 'round'
      })
    );
    mouthHappy.appendChild(
      svgEl('path', {
        d: 'M101 124.5 Q110 129.5 119 124.5 Q110 126 101 124.5 Z',
        fill: '#f7f4f9',
        opacity: 0.9
      })
    );
    g.appendChild(mouthHappy);

    const mouthAlert = svgEl('g', { class: 'char-mouth char-mouth-alert' });
    mouthAlert.appendChild(
      svgEl('path', {
        d: 'M101 127 Q110 123.5 119 127',
        fill: 'none',
        stroke: '#7e433c',
        'stroke-width': 2.3,
        'stroke-linecap': 'round'
      })
    );
    g.appendChild(mouthAlert);

    const mouthTalk = svgEl('g', { class: 'char-mouth char-mouth-talk' });
    mouthTalk.appendChild(
      svgEl('ellipse', {
        cx: 110,
        cy: 126.5,
        rx: 7.5,
        ry: 4.2,
        fill: '#4c1e24',
        stroke: '#944f48',
        'stroke-width': 1.6,
        class: 'char-mouth-talk-aperture'
      })
    );
    g.appendChild(mouthTalk);

    // Front hair layer sits cleanly atop forehead
    g.appendChild(buildFrontHair(spec, defsIds));

    // Optional futuristic earpiece or call headset
    if (spec.earpiece) {
      const earColor = spec.earpiece === 'cyan' ? '#2EE6D6' : '#cbd5e1';
      g.appendChild(
        svgEl('rect', {
          x: 110 + jw - 1,
          y: 100,
          width: 7,
          height: 12,
          rx: 3,
          fill: '#1e293b',
          stroke: earColor,
          'stroke-width': 1.3
        })
      );
      g.appendChild(
        svgEl('circle', {
          cx: 110 + jw + 2.5,
          cy: 106,
          r: 1.8,
          fill: earColor
        })
      );
    }

    if (spec.headset) {
      g.appendChild(
        svgEl('path', {
          d: `M${110 + jw + 5} 84 C${110 + jw + 8} 60, 90 50, 72 68`,
          fill: 'none',
          stroke: '#64748b',
          'stroke-width': 2.2
        })
      );
      g.appendChild(
        svgEl('rect', {
          x: 110 + jw,
          y: 96,
          width: 9,
          height: 18,
          rx: 4,
          fill: '#1e293b',
          stroke: '#2EE6D6',
          'stroke-width': 1.5
        })
      );
      g.appendChild(
        svgEl('path', {
          d: `M${110 + jw + 3} 112 Q${110 + jw - 8} 127 120 127`,
          fill: 'none',
          stroke: '#94a3b8',
          'stroke-width': 1.8,
          'stroke-linecap': 'round'
        })
      );
    }

    return g;
  }

  function createPortrait(characterId, options = {}) {
    const spec = ALL_BY_ID.get(characterId) || AGENTS[0];
    const size = options.size || 'md';
    const expression = options.expression || 'idle';
    const speaking = Boolean(options.speaking);

    const uid = ++instanceCounter;
    const defsIds = {
      bgGrad: `char-bg-${uid}`,
      rimMagenta: `char-rim-m-${uid}`,
      rimCyan: `char-rim-c-${uid}`,
      skinGrad: `char-skin-${uid}`,
      hairGrad: `char-hair-${uid}`,
      clipCircle: `char-clip-${uid}`
    };

    const wrap = document.createElement('div');
    wrap.className = `char-portrait size-${size} expr-${expression}${speaking ? ' is-speaking' : ''}`;
    wrap.setAttribute('data-character-id', spec.id);
    wrap.setAttribute('aria-label', `${spec.name}, ${spec.role}`);

    const svg = svgEl('svg', {
      viewBox: '0 0 220 220',
      class: 'char-svg',
      role: 'img',
      'aria-hidden': 'true'
    });

    const defs = svgEl('defs');

    const bgGrad = svgEl('radialGradient', { id: defsIds.bgGrad, cx: '50%', cy: '42%', r: '65%' });
    bgGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#260a47' }));
    bgGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#0b0217' }));
    defs.appendChild(bgGrad);

    const rimM = svgEl('radialGradient', { id: defsIds.rimMagenta, cx: '14%', cy: '38%', r: '55%' });
    rimM.appendChild(svgEl('stop', { offset: '0%', 'stop-color': spec.rimLeft, 'stop-opacity': '0.42' }));
    rimM.appendChild(svgEl('stop', { offset: '100%', 'stop-color': spec.rimLeft, 'stop-opacity': '0' }));
    defs.appendChild(rimM);

    const rimC = svgEl('radialGradient', { id: defsIds.rimCyan, cx: '86%', cy: '42%', r: '55%' });
    rimC.appendChild(svgEl('stop', { offset: '0%', 'stop-color': spec.rimRight, 'stop-opacity': '0.42' }));
    rimC.appendChild(svgEl('stop', { offset: '100%', 'stop-color': spec.rimRight, 'stop-opacity': '0' }));
    defs.appendChild(rimC);

    const skinGrad = svgEl('linearGradient', { id: defsIds.skinGrad, x1: '20%', y1: '10%', x2: '80%', y2: '95%' });
    skinGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': spec.skinTop }));
    skinGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': spec.skinShadow }));
    defs.appendChild(skinGrad);

    const hairGrad = svgEl('linearGradient', { id: defsIds.hairGrad, x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    hairGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': spec.hairHi }));
    hairGrad.appendChild(svgEl('stop', { offset: '55%', 'stop-color': spec.hairColor }));
    hairGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#0b0712' }));
    defs.appendChild(hairGrad);

    const clip = svgEl('clipPath', { id: defsIds.clipCircle });
    clip.appendChild(svgEl('rect', { x: 4, y: 4, width: 212, height: 212, rx: 18 }));
    defs.appendChild(clip);

    svg.appendChild(defs);

    const scene = svgEl('g', { 'clip-path': `url(#${defsIds.clipCircle})` });
    scene.appendChild(svgEl('rect', { x: 0, y: 0, width: 220, height: 220, fill: `url(#${defsIds.bgGrad})` }));
    scene.appendChild(svgEl('rect', { x: 0, y: 0, width: 220, height: 220, fill: `url(#${defsIds.rimMagenta})` }));
    scene.appendChild(svgEl('rect', { x: 0, y: 0, width: 220, height: 220, fill: `url(#${defsIds.rimCyan})` }));

    // Subtle cyber HUD backdrop horizon ring
    scene.appendChild(
      svgEl('circle', {
        cx: 110,
        cy: 102,
        r: 72,
        fill: 'none',
        stroke: spec.accent,
        'stroke-width': 0.9,
        'stroke-dasharray': '6 6',
        opacity: 0.35
      })
    );

    scene.appendChild(buildBackHair(spec, defsIds));
    scene.appendChild(buildTorso(spec, defsIds));
    scene.appendChild(buildFace(spec, defsIds));

    svg.appendChild(scene);
    wrap.appendChild(svg);
    return wrap;
  }

  function getAgentMeta(id) {
    return AGENTS.find((a) => a.id === id) || AGENTS[0];
  }

  global.CyberCharacters = {
    AGENTS,
    CALLERS,
    AGENT_IDS: AGENTS.map((a) => a.id),
    getAgentMeta,
    createPortrait
  };
})(window);
