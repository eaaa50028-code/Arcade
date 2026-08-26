/* ==========================================================================
   NEON ARCADE - CONTROLADOR PRINCIPAL DE LA APLICACIÓN (SPA)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const gamesGrid = document.getElementById('gamesGrid');
  const searchInput = document.getElementById('searchInput');
  const gamesCounter = document.getElementById('gamesCounter');
  const filterChips = document.querySelectorAll('.filter-chip');

  const arcadeModal = document.getElementById('arcadeModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalGameTitle = document.getElementById('modalGameTitle');
  const modalGameGenre = document.getElementById('modalGameGenre');
  const gameInstructions = document.getElementById('gameInstructions');
  const gameCanvas = document.getElementById('gameCanvas');

  const pauseGameBtn = document.getElementById('pauseGameBtn');
  const resetGameBtn = document.getElementById('resetGameBtn');
  const gameMuteBtn = document.getElementById('gameMuteBtn');

  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundIcon = document.getElementById('soundIcon');
  const soundStatusText = document.getElementById('soundStatusText');
  const crtToggleBtn = document.getElementById('crtToggleBtn');
  const crtOverlay = document.getElementById('crtOverlay');
  const crtStatusText = document.getElementById('crtStatusText');
  const insertCoinBtn = document.getElementById('insertCoinBtn');
  const coinCounterText = document.getElementById('coinCounterText');

  let activeGameInstance = null;
  let currentCategory = 'Todos';
  let searchQuery = '';
  let coins = 99;
  let crtEnabled = true;

  // Renderizar catálogo completo sin espacios vacíos
  function renderCatalog() {
    gamesGrid.innerHTML = '';

    const filtered = window.ARCADE_GAMES.filter(game => {
      const matchCategory = currentCategory === 'Todos' || game.category.toLowerCase() === currentCategory.toLowerCase();
      const matchSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          game.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          game.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });

    gamesCounter.textContent = `${filtered.length} / ${window.ARCADE_GAMES.length} JUEGOS DISPONIBLES`;

    if (filtered.length === 0) {
      gamesGrid.innerHTML = `
        <div class="no-results">
          <div style="font-size: 32px;">👾</div>
          <div style="font-size: 13px; margin-top: 10px;">NO SE ENCONTRARON JUEGOS</div>
          <p>Prueba con otra palabra clave o selecciona "TODOS".</p>
        </div>
      `;
      return;
    }

    filtered.forEach(game => {
      const card = document.createElement('div');
      card.className = 'game-card';
      card.setAttribute('data-id', game.id);

      card.innerHTML = `
        <div class="card-thumbnail-wrap">
          <canvas class="thumbnail-canvas" id="thumb-${game.id}"></canvas>
          <div class="card-badge ${game.playable ? 'badge-playable' : ''}">
            ● JUGABLE 60FPS
          </div>
        </div>
        <div class="card-details">
          <h3 class="game-title">${game.title}</h3>
          <div class="game-meta">
            <span class="game-genre">#${game.category.toUpperCase()}</span>
            <span class="game-rating">${game.rating}</span>
          </div>
          <p class="game-desc">${game.desc}</p>
          <button class="play-btn" data-id="${game.id}">
            <span>🕹</span> JUGAR AHORA
          </button>
        </div>
      `;

      card.addEventListener('click', () => {
        window.SoundEngine.playBeep(580, 0.05);
        openArcade(game.id);
      });

      gamesGrid.appendChild(card);

      // Renderizar thumbnail en canvas
      requestAnimationFrame(() => {
        const thumbCanvas = document.getElementById(`thumb-${game.id}`);
        if (thumbCanvas && window.drawPixelThumbnail) {
          window.drawPixelThumbnail(thumbCanvas, game);
        }
      });
    });
  }

  // Abrir gabinete arcade
  function openArcade(gameId) {
    const game = window.ARCADE_GAMES.find(g => g.id === gameId);
    if (!game) return;

    if (activeGameInstance) {
      activeGameInstance.destroy();
    }

    modalGameTitle.textContent = game.title.toUpperCase();
    modalGameGenre.textContent = game.category.toUpperCase();
    gameInstructions.textContent = game.instructions || '[FLECHAS / CLICK] Jugar';
    pauseGameBtn.innerHTML = '⏸ PAUSA';

    arcadeModal.classList.add('active');

    // Instanciar motor optimizado
    activeGameInstance = window.createGameInstance(game, gameCanvas);
  }

  // Cerrar gabinete arcade
  function closeArcade() {
    window.SoundEngine.playBeep(300, 0.06);
    if (activeGameInstance) {
      activeGameInstance.destroy();
      activeGameInstance = null;
    }
    arcadeModal.classList.remove('active');
  }

  closeModalBtn.addEventListener('click', closeArcade);
  arcadeModal.addEventListener('click', (e) => {
    if (e.target === arcadeModal) closeArcade();
  });

  // Filtros de categoría
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      window.SoundEngine.playBeep(480, 0.04);
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.getAttribute('data-category');
      renderCatalog();
    });
  });

  // Búsqueda en tiempo real
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderCatalog();
  });

  // Controles de gabinete
  pauseGameBtn.addEventListener('click', () => {
    if (activeGameInstance) {
      const isPaused = activeGameInstance.togglePause();
      pauseGameBtn.innerHTML = isPaused ? '▶ CONTINUAR' : '⏸ PAUSA';
      window.SoundEngine.playBeep(450, 0.05);
    }
  });

  resetGameBtn.addEventListener('click', () => {
    if (activeGameInstance) {
      activeGameInstance.reset();
      window.SoundEngine.playBeep(600, 0.06);
    }
  });

  gameMuteBtn.addEventListener('click', () => {
    window.SoundEngine.enabled = !window.SoundEngine.enabled;
    gameMuteBtn.innerHTML = window.SoundEngine.enabled ? '🔇 MUTE' : '🔊 UNMUTE';
    updateSoundUI();
  });

  function updateSoundUI() {
    if (window.SoundEngine.enabled) {
      soundIcon.textContent = '🔊';
      soundStatusText.textContent = 'ON';
      soundStatusText.style.color = 'var(--neon-green)';
    } else {
      soundIcon.textContent = '🔇';
      soundStatusText.textContent = 'OFF';
      soundStatusText.style.color = 'var(--neon-pink)';
    }
  }

  soundToggleBtn.addEventListener('click', () => {
    window.SoundEngine.enabled = !window.SoundEngine.enabled;
    updateSoundUI();
    if (window.SoundEngine.enabled) window.SoundEngine.playBeep(600, 0.06);
  });

  crtToggleBtn.addEventListener('click', () => {
    crtEnabled = !crtEnabled;
    crtOverlay.style.display = crtEnabled ? 'block' : 'none';
    crtStatusText.textContent = crtEnabled ? 'ON' : 'OFF';
    crtStatusText.style.color = crtEnabled ? 'var(--neon-green)' : 'var(--neon-pink)';
    window.SoundEngine.playBeep(420, 0.05);
  });

  insertCoinBtn.addEventListener('click', () => {
    coins++;
    coinCounterText.textContent = `INSERT COIN: ${String(coins).padStart(2, '0')}`;
    window.SoundEngine.playCoin();
  });

  // Inicialización
  renderCatalog();
  updateSoundUI();
});
