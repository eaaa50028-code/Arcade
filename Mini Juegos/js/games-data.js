/* ==========================================================================
   NEON ARCADE - CATÁLOGO COMPLETO DE 24 JUEGOS ARCADE
   (24 títulos equilibrados para cuadrícula perfecta sin espacios vacíos)
   ========================================================================== */

const ARCADE_GAMES = [
  {
    id: 'cyber-snake',
    title: 'Cyber Snake',
    category: 'Retro',
    playable: true,
    rating: '★ 4.9',
    desc: 'Guía a la serpiente de plasma por la matriz neón, recolecta núcleos y bate récords.',
    themeColor: '#00f5d4',
    type: 'snake',
    instructions: '[FLECHAS / WASD] Mover • [ESPACIO] Pausar'
  },
  {
    id: 'neon-pong',
    title: 'Neon Pong',
    category: 'Deporte',
    playable: true,
    rating: '★ 4.9',
    desc: 'El legendario duelo de paletas a 60 FPS con física hiper-reactiva contra la IA cuántica.',
    themeColor: '#ff007f',
    type: 'pong',
    instructions: '[FLECHAS ARRIBA/ABAJO o W/S] Mover Paleta'
  },
  {
    id: 'retro-breakout',
    title: 'Retro Breakout',
    category: 'Acción',
    playable: true,
    rating: '★ 4.9',
    desc: 'Destruye capas de bloques neón con la esfera de energía antes de que caiga al vacío.',
    themeColor: '#fee440',
    type: 'breakout',
    instructions: '[FLECHAS IZQ/DER o A/D] Mover Paleta'
  },
  {
    id: 'pixel-invaders',
    title: 'Pixel Invaders',
    category: 'Espacio',
    playable: true,
    rating: '★ 4.8',
    desc: 'Defiende la órbita de oleadas de naves alienígenas de 8-bits que atacan en formación.',
    themeColor: '#9d4edd',
    type: 'invaders',
    instructions: '[FLECHAS IZQ/DER] Caza • [ESPACIO] Disparar Láser'
  },
  {
    id: 'cyber-flappy',
    title: 'Cyber Flappy',
    category: 'Acción',
    playable: true,
    rating: '★ 4.7',
    desc: 'Pilota un dron de propulsión a través de compuertas láser sin tocar los campos de fuerza.',
    themeColor: '#39ff14',
    type: 'flappy',
    instructions: '[ESPACIO / CLICK / TAP] Impulso de Salto'
  },
  {
    id: 'laser-dodge',
    title: 'Laser Dodge',
    category: 'Acción',
    playable: true,
    rating: '★ 4.8',
    desc: 'Supervivencia pura en una arena esquivando rayos láser y meteoritos a alta velocidad.',
    themeColor: '#ff5400',
    type: 'dodge',
    instructions: '[FLECHAS / WASD] Esquivar Amenazas Neón'
  },
  {
    id: 'block-stacker',
    title: 'Block Stacker',
    category: 'Puzle',
    playable: true,
    rating: '★ 4.8',
    desc: 'Apila bloques móviles con precisión milimétrica para construir la torre cibernética más alta.',
    themeColor: '#00b4d8',
    type: 'stacker',
    instructions: '[ESPACIO / CLICK] Soltar Bloque en el Momento Exacto'
  },
  {
    id: 'cosmic-racer',
    title: 'Cosmic Racer',
    category: 'Deporte',
    playable: true,
    rating: '★ 4.9',
    desc: 'Carreras a alta velocidad en autopistas synthwave esquivando el tráfico cibernético.',
    themeColor: '#ff007f',
    type: 'racer',
    instructions: '[FLECHAS IZQ/DER o A/D] Cambiar de Carril'
  },
  {
    id: 'asteroid-blitz',
    title: 'Asteroid Blitz',
    category: 'Espacio',
    playable: true,
    rating: '★ 4.8',
    desc: 'Pilota con inercia vectorial de 360° destruyendo asteroides y anomalías cósmicas.',
    themeColor: '#9d4edd',
    type: 'asteroids',
    instructions: '[FLECHAS IZQ/DER] Rotar • [ARRIBA] Impulso • [ESPACIO] Disparar'
  },
  {
    id: 'pixel-jump',
    title: 'Pixel Jump',
    category: 'Retro',
    playable: true,
    rating: '★ 4.7',
    desc: 'Asciende sin fin saltando sobre plataformas gravitacionales que se mueven y rebotan.',
    themeColor: '#fee440',
    type: 'jumper',
    instructions: '[FLECHAS IZQ/DER o A/D] Dirigir el Salto'
  },
  {
    id: 'memory-matrix',
    title: 'Memory Matrix',
    category: 'Puzle',
    playable: true,
    rating: '★ 4.6',
    desc: 'Prueba de memoria cuántica: memoriza y reproduce secuencias rítmicas de luces neón.',
    themeColor: '#00f5d4',
    type: 'matrix',
    instructions: '[CLICK / TAP] Pulsar las Luces en el Orden Correcto'
  },
  {
    id: 'space-defender',
    title: 'Space Defender',
    category: 'Espacio',
    playable: true,
    rating: '★ 4.8',
    desc: 'Destruye bombas cinéticas que caen sobre las ciudades con cañones de plasma.',
    themeColor: '#39ff14',
    type: 'defender',
    instructions: '[FLECHAS] Mover Mira • [ESPACIO] Interceptar'
  },
  {
    id: 'quantum-maze',
    title: 'Quantum Maze',
    category: 'Puzle',
    playable: true,
    rating: '★ 4.6',
    desc: 'Navega por laberintos generados procedimentalmente y encuentra el portal de escape.',
    themeColor: '#00b4d8',
    type: 'maze',
    instructions: '[FLECHAS / WASD] Explorar el Laberinto'
  },
  {
    id: 'synth-shooter',
    title: 'Synth Shooter',
    category: 'Acción',
    playable: true,
    rating: '★ 4.7',
    desc: 'Dispara a hologramas reactivos al ritmo de impulsos electrónicos de alta energía.',
    themeColor: '#ff007f',
    type: 'shooter',
    instructions: '[CLICK / TAP] Disparar a los Objetivos Neón'
  },
  {
    id: 'hyper-hockey',
    title: 'Hyper Hockey',
    category: 'Deporte',
    playable: true,
    rating: '★ 4.7',
    desc: 'Air hockey con disco de plasma acelerado y rebotes supersónicos contra la IA.',
    themeColor: '#00f5d4',
    type: 'hockey',
    instructions: '[MOUSE / TOUCH] Controlar Paleta Magnética'
  },
  {
    id: 'neon-climber',
    title: 'Neon Climber',
    category: 'Retro',
    playable: true,
    rating: '★ 4.6',
    desc: 'Escala plataformas neón verticales mientras el nivel inferior sube con ácido brillante.',
    themeColor: '#39ff14',
    type: 'jumper',
    instructions: '[FLECHAS IZQ/DER] Escalar y Saltar'
  },
  {
    id: 'cyber-runner',
    title: 'Cyber Runner',
    category: 'Acción',
    playable: true,
    rating: '★ 4.8',
    desc: 'Corre por los techos de Neo-Tokio saltando obstáculos y cables de alta tensión.',
    themeColor: '#ff5400',
    type: 'runner',
    instructions: '[ESPACIO / CLICK] Saltar Obstáculos'
  },
  {
    id: 'galactic-drop',
    title: 'Galactic Drop',
    category: 'Espacio',
    playable: true,
    rating: '★ 4.5',
    desc: 'Desciende a través de un túnel gravitatorio esquivando compuertas y rayos de antimateria.',
    themeColor: '#9d4edd',
    type: 'dodge',
    instructions: '[FLECHAS IZQ/DER] Maniobrar en el Túnel'
  },
  {
    id: 'retro-drift',
    title: 'Retro Drift',
    category: 'Deporte',
    playable: true,
    rating: '★ 4.7',
    desc: 'Controla derrapes extremos en curvas cerradas sobre cuadrículas synthwave ochenteras.',
    themeColor: '#ff007f',
    type: 'racer',
    instructions: '[FLECHAS / CLICK] Derrapar en las Curvas'
  },
  {
    id: 'mine-hunter',
    title: 'Mine Hunter',
    category: 'Puzle',
    playable: true,
    rating: '★ 4.6',
    desc: 'Desactiva cuadrículas de minas cuánticas con cálculo táctico y detección de pulso.',
    themeColor: '#fee440',
    type: 'mines',
    instructions: '[CLICK IZQ] Revelar • [CLICK DER / ESPACIO] Marcar'
  },
  {
    id: 'plasma-blast',
    title: 'Plasma Blast',
    category: 'Acción',
    playable: true,
    rating: '★ 4.8',
    desc: 'Elimina núcleos energéticos inestables antes de que sobrecarguen el reactor central.',
    themeColor: '#00f5d4',
    type: 'shooter',
    instructions: '[CLICK / TOUCH] Neutralizar Núcleos'
  },
  {
    id: 'orbital-strike',
    title: 'Orbital Strike',
    category: 'Espacio',
    playable: true,
    rating: '★ 4.7',
    desc: 'Gira en órbita y dispara misiles fotónicos contra satélites espía enemigos.',
    themeColor: '#ff5400',
    type: 'asteroids',
    instructions: '[FLECHAS] Orbitar • [ESPACIO] Disparo Fotónico'
  },
  {
    id: 'speed-circuit',
    title: 'Speed Circuit',
    category: 'Deporte',
    playable: true,
    rating: '★ 4.8',
    desc: 'Prueba contrarreloj en circuitos holográficos con aceleradores de hiper-velocidad.',
    themeColor: '#39ff14',
    type: 'racer',
    instructions: '[FLECHAS] Conducir a Máxima Potencia'
  },
  {
    id: 'binary-puzzle',
    title: 'Binary Puzzle',
    category: 'Puzle',
    playable: true,
    rating: '★ 4.5',
    desc: 'Decodifica secuencias de ceros y unos para desbloquear la terminal cibernética maestra.',
    themeColor: '#9d4edd',
    type: 'matrix',
    instructions: '[CLICK / TAP] Conectar Nodos Binarios'
  }
];

window.ARCADE_GAMES = ARCADE_GAMES;
