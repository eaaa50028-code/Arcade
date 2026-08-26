/* ==========================================================================
   NEON ARCADE - GENERADOR DE MINIATURAS PIXEL ART
   Renderizado ultra-rápido sobre Canvas con estética 8-bit
   ========================================================================== */

function drawPixelThumbnail(canvas, game) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = 180;
  canvas.height = 110;
  ctx.imageSmoothingEnabled = false;

  // Fondo espacial profundo
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 110);
  bgGrad.addColorStop(0, '#06060c');
  bgGrad.addColorStop(1, '#121222');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 180, 110);

  // Cuadrícula cyberpunk
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 180; x += 18) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 110);
    ctx.stroke();
  }
  for (let y = 0; y < 110; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(180, y);
    ctx.stroke();
  }

  const c = game.themeColor || '#00f5d4';

  switch (game.type) {
    case 'snake':
      // Serpiente
      ctx.fillStyle = '#00f5d4';
      [[90, 55], [80, 55], [70, 55], [70, 45], [60, 45], [50, 45]].forEach(([x, y], i) => {
        ctx.fillRect(x, y, 8, 8);
        if (i === 0) {
          ctx.fillStyle = '#fff';
          ctx.fillRect(x + 5, y + 2, 2, 2);
          ctx.fillStyle = '#00f5d4';
        }
      });
      ctx.fillStyle = '#ff007f';
      ctx.fillRect(125, 55, 8, 8);
      ctx.fillStyle = '#fee440';
      ctx.fillRect(127, 53, 4, 2);
      break;

    case 'pong':
    case 'hockey':
      // Paletas Pong
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(24, 30, 6, 40);
      ctx.fillStyle = '#ff007f';
      ctx.fillRect(150, 45, 6, 40);
      // Red central
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      for (let y = 6; y < 110; y += 12) {
        ctx.fillRect(89, y, 2, 6);
      }
      ctx.fillStyle = '#fee440';
      ctx.fillRect(87, 52, 6, 6);
      break;

    case 'breakout':
      // Bloques
      const bcolors = ['#ff007f', '#9d4edd', '#00f5d4', '#fee440'];
      for (let r = 0; r < 4; r++) {
        ctx.fillStyle = bcolors[r];
        for (let col = 0; col < 7; col++) {
          ctx.fillRect(18 + col * 21, 16 + r * 9, 18, 7);
        }
      }
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(70, 92, 40, 6);
      ctx.fillStyle = '#fff';
      ctx.fillRect(88, 72, 5, 5);
      break;

    case 'invaders':
    case 'defender':
      // Alien
      ctx.fillStyle = c;
      const alien = (ox, oy) => {
        ctx.fillRect(ox + 4, oy, 10, 2);
        ctx.fillRect(ox + 2, oy + 2, 14, 2);
        ctx.fillRect(ox, oy + 4, 18, 6);
        ctx.fillRect(ox + 2, oy + 10, 4, 4);
        ctx.fillRect(ox + 12, oy + 10, 4, 4);
        ctx.fillStyle = '#000';
        ctx.fillRect(ox + 4, oy + 6, 2, 2);
        ctx.fillRect(ox + 12, oy + 6, 2, 2);
        ctx.fillStyle = c;
      };
      alien(42, 28);
      alien(82, 28);
      alien(122, 28);
      // Nave
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(85, 88, 10, 6);
      ctx.fillRect(88, 82, 4, 6);
      ctx.fillRect(81, 92, 18, 4);
      break;

    case 'flappy':
      // Tubos
      ctx.fillStyle = '#9d4edd';
      ctx.fillRect(115, 0, 18, 40);
      ctx.fillRect(111, 34, 26, 6);
      ctx.fillRect(115, 75, 18, 35);
      ctx.fillRect(111, 75, 26, 6);
      // Dron
      ctx.fillStyle = '#fee440';
      ctx.fillRect(52, 50, 14, 10);
      ctx.fillStyle = '#ff007f';
      ctx.fillRect(60, 52, 6, 4);
      ctx.fillStyle = '#000';
      ctx.fillRect(56, 52, 2, 2);
      break;

    case 'stacker':
      // Torre de bloques
      const stackColors = ['#00b4d8', '#00f5d4', '#9d4edd', '#ff007f', '#fee440'];
      stackColors.forEach((col, idx) => {
        ctx.fillStyle = col;
        ctx.fillRect(60 + (idx % 2 === 0 ? 0 : 6), 90 - idx * 14, 60 - idx * 4, 12);
      });
      break;

    case 'racer':
    case 'runner':
      // Pista y coche synthwave
      ctx.strokeStyle = '#ff007f';
      ctx.beginPath();
      ctx.moveTo(30, 110); ctx.lineTo(75, 20);
      ctx.moveTo(150, 110); ctx.lineTo(105, 20);
      ctx.stroke();
      // Coche
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(82, 75, 16, 24);
      ctx.fillStyle = '#ff007f';
      ctx.fillRect(84, 80, 12, 6);
      ctx.fillStyle = '#fee440';
      ctx.fillRect(80, 94, 4, 4);
      ctx.fillRect(96, 94, 4, 4);
      break;

    case 'asteroids':
      // Nave triangular y roca
      ctx.fillStyle = '#00f5d4';
      ctx.beginPath();
      ctx.moveTo(90, 48);
      ctx.lineTo(80, 68);
      ctx.lineTo(100, 68);
      ctx.closePath();
      ctx.fill();
      // Asteroide
      ctx.fillStyle = '#9d4edd';
      ctx.fillRect(40, 30, 20, 18);
      ctx.fillRect(130, 60, 16, 16);
      break;

    case 'jumper':
      // Plataformas
      ctx.fillStyle = '#39ff14';
      ctx.fillRect(40, 85, 36, 6);
      ctx.fillRect(105, 60, 36, 6);
      ctx.fillRect(60, 35, 36, 6);
      // Personaje
      ctx.fillStyle = '#fee440';
      ctx.fillRect(72, 20, 12, 14);
      break;

    case 'matrix':
    case 'mines':
    case 'maze':
    case 'shooter':
    default:
      // Matriz retro neón
      ctx.fillStyle = c;
      for (let rx = 0; rx < 3; rx++) {
        for (let ry = 0; ry < 3; ry++) {
          ctx.fillRect(65 + rx * 18, 30 + ry * 18, 14, 14);
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(83, 48, 14, 14);
      break;
  }

  // Borde pixelado neón
  ctx.strokeStyle = c;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 178, 108);
}

window.drawPixelThumbnail = drawPixelThumbnail;
