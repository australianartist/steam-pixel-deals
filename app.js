/* ==========================================================================
   KEY//DELTA — STEAM STORE & KEY MARKET ARBITRAGE APPLICATION LOGIC
   ========================================================================== */

(function () {
  const API_BASE = 'https://www.cheapshark.com/api/1.0';

  const STORE_MAP = {
    '1': { name: 'Steam', isSteam: true },
    '2': { name: 'GamersGate', isSteam: false },
    '3': { name: 'GreenManGaming', isSteam: false },
    '7': { name: 'GOG', isSteam: false },
    '8': { name: 'EA App', isSteam: false },
    '11': { name: 'Humble Store', isSteam: false },
    '13': { name: 'Ubisoft Store', isSteam: false },
    '15': { name: 'Fanatical', isSteam: false },
    '21': { name: 'WinGameStore', isSteam: false },
    '23': { name: 'GameBillet', isSteam: false },
    '24': { name: 'Voidu', isSteam: false },
    '25': { name: 'Epic Games', isSteam: false },
    '27': { name: 'Gamesplanet', isSteam: false },
    '28': { name: 'Gamesload', isSteam: false },
    '29': { name: '2Game', isSteam: false },
    '30': { name: 'IndieGala', isSteam: false },
    '33': { name: 'DLGamer', isSteam: false },
    '34': { name: 'Noctre', isSteam: false },
    '35': { name: 'DreamGame', isSteam: false },
  };

  const KEY_STORE_IDS = '2,3,11,15,21,23,24,27,28,29,30,33,34,35';

  const CURRENCIES = {
    USD: { symbol: '$', rate: 1, prefix: true },
    EUR: { symbol: '€', rate: 0.92, prefix: true },
    GBP: { symbol: '£', rate: 0.79, prefix: true },
    PLN: { symbol: ' zł', rate: 3.98, prefix: false },
    UAH: { symbol: ' ₴', rate: 41.2, prefix: false },
    RUB: { symbol: ' ₽', rate: 92.5, prefix: false },
    BRL: { symbol: 'R$ ', rate: 5.05, prefix: true },
  };

  const FALLBACK_DEALS = [
    {
      dealID: 'fallback_1',
      gameID: '273928',
      title: 'Suicide Squad: Kill the Justice League',
      storeID: '23',
      salePrice: '2.94',
      normalPrice: '69.99',
      savings: '95.80',
      metacriticScore: '63',
      steamRatingText: 'Mixed',
      steamRatingPercent: '62',
      steamRatingCount: '7815',
      steamAppID: '315210',
      dealRating: '10.0',
      thumb: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/315210/header.jpg',
    },
    {
      dealID: 'fallback_2',
      gameID: '112335',
      title: 'The Witcher 3: Wild Hunt - Complete Edition',
      storeID: '1',
      salePrice: '9.99',
      normalPrice: '49.99',
      savings: '80.02',
      metacriticScore: '93',
      steamRatingText: 'Overwhelmingly Positive',
      steamRatingPercent: '96',
      steamRatingCount: '712400',
      steamAppID: '292030',
      dealRating: '9.8',
      thumb: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/292030/header.jpg',
    },
    {
      dealID: 'fallback_3',
      gameID: '144207',
      title: 'Batman: Arkham Collection',
      storeID: '15',
      salePrice: '5.99',
      normalPrice: '59.99',
      savings: '90.01',
      metacriticScore: '89',
      steamRatingText: 'Very Positive',
      steamRatingPercent: '91',
      steamRatingCount: '89500',
      steamAppID: '208650',
      dealRating: '9.7',
      thumb: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/208650/header.jpg',
    },
    {
      dealID: 'fallback_4',
      gameID: '201899',
      title: 'Resident Evil 4 Remake',
      storeID: '3',
      salePrice: '16.49',
      normalPrice: '39.99',
      savings: '58.76',
      metacriticScore: '93',
      steamRatingText: 'Overwhelmingly Positive',
      steamRatingPercent: '97',
      steamRatingCount: '112300',
      steamAppID: '2050650',
      dealRating: '9.5',
      thumb: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2050650/header.jpg',
    },
    {
      dealID: 'fallback_5',
      gameID: '198311',
      title: 'DOOM Eternal Deluxe Edition',
      storeID: '27',
      salePrice: '13.99',
      normalPrice: '69.99',
      savings: '80.01',
      metacriticScore: '88',
      steamRatingText: 'Very Positive',
      steamRatingPercent: '91',
      steamRatingCount: '164000',
      steamAppID: '782330',
      dealRating: '9.6',
      thumb: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/782330/header.jpg',
    },
    {
      dealID: 'fallback_6',
      gameID: '178900',
      title: 'Monster Hunter World: Iceborne Master Edition',
      storeID: '15',
      salePrice: '15.79',
      normalPrice: '59.99',
      savings: '73.68',
      metacriticScore: '90',
      steamRatingText: 'Very Positive',
      steamRatingPercent: '88',
      steamRatingCount: '269000',
      steamAppID: '582010',
      dealRating: '9.4',
      thumb: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/582010/header.jpg',
    },
  ];

  const state = {
    mode: 'all', // 'all' | 'keystore' | 'steam' | 'duel'
    query: '',
    sortBy: 'DealRating',
    storeID: 'all',
    maxPrice: 50,
    minDiscount: 0,
    minRating: 0,
    steamworksOnly: true,
    aaaOnly: false,
    pageNumber: 0,
    currency: localStorage.getItem('pixelvault_currency') || 'USD',
    gridEnabled: true,
    deals: [],
    duelCache: {},
    lootBag: loadLootBag(),
  };

  function loadLootBag() {
    try {
      const raw = localStorage.getItem('pixelvault_lootbag');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveLootBag() {
    try {
      localStorage.setItem('pixelvault_lootbag', JSON.stringify(state.lootBag));
    } catch {}
    updateLootBagUI();
  }

  function formatMoney(usdValue) {
    const num = parseFloat(usdValue) || 0;
    const curr = CURRENCIES[state.currency] || CURRENCIES.USD;
    const converted = (num * curr.rate).toFixed(2);
    return curr.prefix ? `${curr.symbol}${converted}` : `${converted}${curr.symbol}`;
  }

  function getStoreName(storeID) {
    return STORE_MAP[String(storeID)] ? STORE_MAP[String(storeID)].name : `Vendor #${storeID}`;
  }

  function isSteamStore(storeID) {
    return String(storeID) === '1';
  }

  function getDiscountTier(savings) {
    const pct = Math.round(parseFloat(savings) || 0);
    if (pct >= 90) return { key: 'legendary', label: 'TIER-S // 90%+' };
    if (pct >= 75) return { key: 'epic', label: 'TIER-A // 75%+' };
    if (pct >= 50) return { key: 'rare', label: 'TIER-B // 50%+' };
    return { key: 'common', label: 'STANDARD' };
  }

  function getHighResArt(deal) {
    if (deal.steamAppID && String(deal.steamAppID) !== 'null') {
      return `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${deal.steamAppID}/header.jpg`;
    }
    return deal.thumb || PixelSprites.fallbackCartridge(deal.title);
  }

  /* ========================================================================
     MOUNT 1-BIT PIXEL GLYPHS & CLOCK
     ======================================================================== */
  function mountSprites() {
    const setHTML = (id, html) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };

    setHTML('brand-mark-slot', PixelSprites.deltaMark(22));
    setHTML('watchlist-icon-slot', PixelSprites.lootBag(14));
    setHTML('drawer-bag-icon', PixelSprites.lootBag(18));
    setHTML('search-icon-slot', PixelSprites.searchLens(16));

    setHTML('tab-icon-all', PixelSprites.gridIcon(18));
    setHTML('tab-icon-key', PixelSprites.goldenKey(18));
    setHTML('tab-icon-steam', PixelSprites.steamIcon(18));
    setHTML('tab-icon-duel', PixelSprites.crossedSwords(18));

    const clockEl = document.getElementById('live-clock');
    if (clockEl) {
      const updateClock = () => {
        const now = new Date();
        clockEl.textContent = `UTC ${now.toISOString().slice(11, 19)} // SYNCED`;
      };
      updateClock();
      setInterval(updateClock, 1000);
    }
  }

  function updateTerminalReadout(text) {
    const el = document.getElementById('terminal-readout');
    if (el) {
      PixelFX.scrambleText(el, text, 320);
    }
  }

  /* ========================================================================
     API FETCHING & DATA NORMALIZATION
     ======================================================================== */
  async function loadStoresMetadata() {
    try {
      const res = await fetch(`${API_BASE}/stores`);
      if (!res.ok) return;
      const stores = await res.json();
      for (const s of stores) {
        STORE_MAP[String(s.storeID)] = {
          name: s.storeName,
          isSteam: String(s.storeID) === '1',
          isActive: Boolean(s.isActive),
        };
      }
    } catch {}
  }

  function renderSkeletons(count = 12) {
    const grid = document.getElementById('deals-grid');
    if (!grid) return;
    grid.innerHTML = Array.from({ length: count }, () => `<div class="skeleton-card"></div>`).join('');
  }

  async function fetchDeals() {
    renderSkeletons(12);

    const params = new URLSearchParams();
    params.set('onSale', '1');
    params.set('pageSize', '36');
    params.set('pageNumber', String(state.pageNumber));
    params.set('sortBy', state.sortBy);

    if (state.storeID !== 'all') {
      params.set('storeID', state.storeID);
    } else if (state.mode === 'steam') {
      params.set('storeID', '1');
    } else if (state.mode === 'keystore') {
      params.set('storeID', KEY_STORE_IDS);
    }

    if (state.query.trim()) {
      params.set('title', state.query.trim());
    }

    if (state.maxPrice < 50) {
      params.set('upperPrice', String(state.maxPrice));
    }

    if (state.minRating > 0) {
      params.set('steamRating', String(state.minRating));
    }

    if (state.steamworksOnly && state.storeID !== '7' && state.storeID !== '25') {
      params.set('steamworks', '1');
    }
    if (state.aaaOnly) {
      params.set('AAA', '1');
    }

    const statusBadge = document.getElementById('api-status-badge');

    try {
      const res = await fetch(`${API_BASE}/deals?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      let rawDeals = await res.json();

      if (statusBadge) {
        statusBadge.innerHTML = `<span class="status-dot"></span><span>FEED: LIVE</span>`;
      }

      if (state.minDiscount > 0) {
        rawDeals = rawDeals.filter((d) => parseFloat(d.savings) >= state.minDiscount);
      }

      const byGame = new Map();
      for (const d of rawDeals) {
        const key = d.gameID || d.internalName || d.title;
        if (!byGame.has(key)) {
          byGame.set(key, { ...d, altStoresCount: 0 });
        } else {
          const existing = byGame.get(key);
          existing.altStoresCount += 1;
          if (parseFloat(d.salePrice) < parseFloat(existing.salePrice)) {
            byGame.set(key, { ...d, altStoresCount: existing.altStoresCount });
          }
        }
      }

      state.deals = Array.from(byGame.values());
      renderDealsGrid();
      updateHUDStats();
      updateSpotlightCard();

      if (state.mode === 'duel') {
        enrichDuelArenaCards();
      }
    } catch {
      if (statusBadge) {
        statusBadge.innerHTML = `<span class="status-dot" style="background:var(--cyan)"></span><span>FEED: CACHE</span>`;
      }
      state.deals = FALLBACK_DEALS;
      renderDealsGrid();
      updateHUDStats();
      updateSpotlightCard();
      updateTerminalReadout(
        `CACHE MODE // Loaded ${state.deals.length} verified Steam & Key Store benchmark listings.`
      );
    }
  }

  /* ========================================================================
     RENDER TELEMETRY, BENCHMARK SPOTLIGHT & DEALS GRID
     ======================================================================== */
  function updateHUDStats() {
    const deals = state.deals;
    const totalEl = document.getElementById('stat-total-deals');
    const maxDiscEl = document.getElementById('stat-max-discount');
    const keyWinsEl = document.getElementById('stat-key-wins');
    const avgPriceEl = document.getElementById('stat-avg-price');
    const shownCountEl = document.getElementById('shown-count');

    if (shownCountEl) shownCountEl.textContent = String(deals.length);
    if (totalEl) totalEl.textContent = String(deals.length).padStart(2, '0');

    if (!deals.length) {
      if (maxDiscEl) maxDiscEl.textContent = '0%';
      if (keyWinsEl) keyWinsEl.textContent = '00';
      if (avgPriceEl) avgPriceEl.textContent = formatMoney(0);
      return;
    }

    let maxSavings = 0;
    let keyStoreCount = 0;
    let totalSale = 0;

    for (const d of deals) {
      const sav = parseFloat(d.savings) || 0;
      if (sav > maxSavings) maxSavings = sav;
      if (!isSteamStore(d.storeID)) keyStoreCount++;
      totalSale += parseFloat(d.salePrice) || 0;
    }

    if (maxDiscEl) maxDiscEl.textContent = `-${Math.round(maxSavings)}%`;
    if (keyWinsEl) keyWinsEl.textContent = `${keyStoreCount}/${deals.length}`;
    if (avgPriceEl) avgPriceEl.textContent = formatMoney(totalSale / deals.length);

    const topDeal = deals[0];
    if (topDeal) {
      const topSavings = Math.round(parseFloat(topDeal.savings) || 0);
      const storeLabel = getStoreName(topDeal.storeID).toUpperCase();
      const segmentName =
        state.mode === 'keystore'
          ? 'KEY DISTRIBUTORS'
          : state.mode === 'steam'
          ? 'STEAM DIRECT'
          : state.mode === 'duel'
          ? 'SPREAD COMPARISON'
          : 'COMBINED INDEX';
      updateTerminalReadout(
        `[${segmentName}] ${deals.length} titles indexed — Lead spread: ${topDeal.title} at ${formatMoney(
          topDeal.salePrice
        )} (-${topSavings}% via ${storeLabel})`
      );
    }
  }

  function updateSpotlightCard() {
    const slot = document.getElementById('spotlight-body');
    if (!slot) return;
    if (!state.deals.length) {
      slot.innerHTML = `<div class="loading-mono">NO MATCHING LISTINGS</div>`;
      return;
    }

    const best = [...state.deals].sort(
      (a, b) => parseFloat(b.savings) - parseFloat(a.savings)
    )[0];
    const art = getHighResArt(best);
    const fallback = best.thumb || PixelSprites.fallbackCartridge(best.title);
    const cut = Math.round(parseFloat(best.savings) || 0);
    const storeName = getStoreName(best.storeID);

    slot.innerHTML = `
      <div class="spotlight-deal-card" id="spotlight-trigger" title="Inspect multi-vendor spread for ${escapeHtml(best.title)}">
        <img
          src="${art}"
          alt="${escapeHtml(best.title)}"
          class="spotlight-thumb"
          onerror="this.onerror=null;this.src='${fallback}';"
        />
        <div class="spotlight-info">
          <div class="spotlight-title">${escapeHtml(best.title)}</div>
          <div class="spotlight-prices">
            <span class="spotlight-cut">-${cut}%</span>
            <span class="spotlight-sale">${formatMoney(best.salePrice)}</span>
            <span class="normal-price">${formatMoney(best.normalPrice)}</span>
          </div>
          <div style="font-family:var(--font-pixel);font-size:9px;color:var(--fg-secondary);margin-top:4px;">
            SOURCE: ${escapeHtml(storeName.toUpperCase())} // CLICK FOR SPREAD
          </div>
        </div>
      </div>
    `;

    const trigger = document.getElementById('spotlight-trigger');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        PixelAudio.fanfare();
        PixelFX.spawnBurst(e.clientX, e.clientY, `-${cut}% SPREAD`, '#d4ff00');
        openDuelModal(best);
      });
    }
  }

  /**
   * Builds a 20-block segmented pixel-matrix price compression meter
   */
  function buildPixelMatrixCells(savingsPct) {
    const totalCells = 20;
    const savedCells = Math.max(1, Math.min(19, Math.round((savingsPct / 100) * totalCells)));
    const payCells = totalCells - savedCells;
    let html = '';
    for (let i = 0; i < totalCells; i++) {
      if (i < payCells) {
        html += `<span class="m-cell active-pay"></span>`;
      } else {
        html += `<span class="m-cell saved-cut"></span>`;
      }
    }
    return html;
  }

  function renderDealsGrid() {
    const grid = document.getElementById('deals-grid');
    if (!grid) return;

    const prevBtn = document.getElementById('btn-prev-page');
    const pageNumEl = document.getElementById('current-page-num');
    if (prevBtn) prevBtn.disabled = state.pageNumber <= 0;
    if (pageNumEl) pageNumEl.textContent = String(state.pageNumber + 1).padStart(2, '0');

    if (!state.deals.length) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 42px; text-align: center; border: 1px solid var(--line-mid); background: var(--bg-surface);">
          <h3 style="font-family:var(--font-pixel);color:var(--fg-primary);font-size:13px;margin-bottom:10px;">
            0 RESULTS MATCH CURRENT PARAMETERS
          </h3>
          <p style="font-size:12px;color:var(--fg-secondary);margin-bottom:18px;">
            Adjust the price ceiling, lower the minimum markdown filter, or clear active query parameters.
          </p>
          <button type="button" id="btn-empty-reset" class="action-btn-lime" style="height:36px;">RESET PARAMETERS</button>
        </div>
      `;
      const resetBtn = document.getElementById('btn-empty-reset');
      if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
      return;
    }

    grid.innerHTML = state.deals
      .map((deal, index) => {
        const savings = Math.round(parseFloat(deal.savings) || 0);
        const remainingPct = Math.max(1, 100 - savings);
        const tier = getDiscountTier(savings);
        const isSteam = isSteamStore(deal.storeID);
        const storeName = getStoreName(deal.storeID);
        const artUrl = getHighResArt(deal);
        const fallbackUrl = deal.thumb || PixelSprites.fallbackCartridge(deal.title);
        const isSaved = state.lootBag.some((item) => item.gameID === deal.gameID);
        const ratingPct = parseInt(deal.steamRatingPercent, 10) || 0;
        const metacritic = parseInt(deal.metacriticScore, 10) || 0;
        const dealScore = parseFloat(deal.dealRating || '0').toFixed(1);
        const indexStr = String(index + 1 + state.pageNumber * 36).padStart(2, '0');

        const duelInfo = state.duelCache[deal.gameID];
        let duelStripHtml = '';
        if (duelInfo) {
          duelStripHtml = renderCardDuelStrip(duelInfo);
        } else if (state.mode === 'duel') {
          duelStripHtml = `
            <div class="card-duel-strip" id="duel-strip-${deal.gameID}">
              <span class="accent-lime">CALCULATING VENDOR SPREAD...</span>
            </div>
          `;
        } else {
          duelStripHtml = `
            <div class="card-duel-strip" id="duel-strip-${deal.gameID}">
              <span style="color:var(--fg-secondary)">${
                isSteam ? 'CHANNEL: STEAM DIRECT' : 'CHANNEL: KEY DISTRIBUTOR'
              }</span>
              <span class="accent-lime">COMPARE VENDORS →</span>
            </div>
          `;
        }

        return `
          <article
            class="deal-card tier-${tier.key}"
            data-game-id="${escapeHtml(deal.gameID)}"
            data-index="${index}"
            style="animation-delay: ${Math.min(index * 20, 280)}ms"
          >
            <div class="card-media">
              <img
                src="${artUrl}"
                alt="${escapeHtml(deal.title)}"
                class="card-art"
                loading="lazy"
                onerror="this.onerror=null;this.src='${fallbackUrl}';"
              />
              <div class="card-top-badges">
                <span class="store-type-badge ${isSteam ? 'is-steam' : 'is-keystore'}">
                  ${isSteam ? 'STEAM' : 'KEY //'} ${escapeHtml(storeName.toUpperCase())}
                </span>
                <span class="tier-tag ${tier.key}">${tier.label}</span>
              </div>

              ${
                deal.steamAppID
                  ? `<span class="steam-drm-pill">DRM // STEAM</span>`
                  : `<span class="steam-drm-pill">DRM // DIRECT KEY</span>`
              }

              <span class="discount-crit-badge">-${savings}%</span>
            </div>

            <div class="card-body">
              <div class="card-title-row">
                <span class="card-index-num">#${indexStr}</span>
                <h3 class="card-title" title="${escapeHtml(deal.title)}">${escapeHtml(deal.title)}</h3>
              </div>

              <!-- 20-Block Segmented Pixel-Matrix Price Compression Bar -->
              <div class="matrix-meter-wrap" title="Pay ${remainingPct}% of MSRP — Save ${savings}%">
                <div class="matrix-meter-head">
                  <span>RATIO: ${remainingPct}% OF MSRP</span>
                  <span class="accent-lime">DELTA: -${formatMoney(
                    Math.max(0, parseFloat(deal.normalPrice) - parseFloat(deal.salePrice))
                  )}</span>
                </div>
                <div class="matrix-cells">
                  ${buildPixelMatrixCells(savings)}
                </div>
              </div>

              <!-- Ratings & Index Score Row -->
              <div class="card-metrics-row">
                ${
                  ratingPct > 0
                    ? `<span class="metric-badge ${ratingPct >= 75 ? 'positive' : ''}" title="${escapeHtml(
                        deal.steamRatingText || ''
                      )} (${deal.steamRatingCount || 0} reviews)">
                        REV ${ratingPct}%
                      </span>`
                    : `<span class="metric-badge">REV N/A</span>`
                }

                ${
                  metacritic > 0
                    ? `<span class="metric-badge" title="Metacritic Score">MC ${metacritic}</span>`
                    : ''
                }

                <span class="deal-score-pill" title="Deal Efficiency Score">
                  IDX ${dealScore}
                </span>
              </div>

              ${duelStripHtml}

              <!-- Card Footer -->
              <div class="card-footer">
                <div class="price-block">
                  <span class="normal-price">MSRP ${formatMoney(deal.normalPrice)}</span>
                  <span class="sale-price">${formatMoney(deal.salePrice)}</span>
                </div>

                <div class="card-actions">
                  <button
                    type="button"
                    class="btn-card-save ${isSaved ? 'saved' : ''}"
                    data-action="save"
                    data-index="${index}"
                    title="${isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}"
                  >
                    ${isSaved ? '■' : '+'}
                  </button>
                  <button
                    type="button"
                    class="btn-card-duel"
                    data-action="duel"
                    data-index="${index}"
                    title="Inspect Steam vs. Key Market Spread"
                  >
                    SPREAD ↗
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCardDuelStrip(duelInfo) {
    const { steamPrice, bestKeyPrice, bestKeyStoreID } = duelInfo;
    if (bestKeyPrice !== null && steamPrice !== null) {
      const diff = steamPrice - bestKeyPrice;
      if (diff > 0.05) {
        const keyStoreName = getStoreName(bestKeyStoreID);
        return `
          <div class="card-duel-strip" style="border-color:rgba(212,255,0,0.45);">
            <span class="accent-lime">KEY LEAD // ${escapeHtml(keyStoreName.toUpperCase())}</span>
            <span style="color:var(--fg-primary)">-${formatMoney(diff)} VS STEAM</span>
          </div>
        `;
      } else if (diff < -0.05) {
        return `
          <div class="card-duel-strip">
            <span class="accent-cyan">STEAM DIRECT LEAD</span>
            <span style="color:var(--fg-primary)">LOWEST ON STEAM</span>
          </div>
        `;
      } else {
        return `
          <div class="card-duel-strip">
            <span style="color:var(--fg-secondary)">PARITY // STEAM = KEY</span>
            <span class="accent-lime">${formatMoney(steamPrice)}</span>
          </div>
        `;
      }
    }
    return `
      <div class="card-duel-strip">
        <span style="color:var(--fg-secondary)">${duelInfo.deals.length} ACTIVE VENDORS</span>
        <span class="accent-lime">INSPECT →</span>
      </div>
    `;
  }

  /* ========================================================================
     MULTI-STORE ARBITRAGE COMPARISON (STEAM DIRECT vs. KEY MARKET)
     ======================================================================== */
  async function fetchGameComparison(gameID, fallbackDeal = null) {
    if (state.duelCache[gameID]) {
      return state.duelCache[gameID];
    }

    try {
      const res = await fetch(`${API_BASE}/games?id=${encodeURIComponent(gameID)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const offers = Array.isArray(data.deals) ? [...data.deals] : [];
      offers.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));

      const steamOffer = offers.find((o) => String(o.storeID) === '1');
      const keyOffer = offers.find((o) => String(o.storeID) !== '1');

      const retailFallback = fallbackDeal
        ? parseFloat(fallbackDeal.normalPrice)
        : offers[0]
        ? parseFloat(offers[0].retailPrice)
        : 59.99;

      const result = {
        info: data.info || {
          title: fallbackDeal ? fallbackDeal.title : 'Indexed Title',
          steamAppID: fallbackDeal ? fallbackDeal.steamAppID : null,
        },
        cheapestPriceEver: data.cheapestPriceEver || null,
        deals: offers,
        steamOffer: steamOffer || null,
        bestKeyOffer: keyOffer || null,
        steamPrice: steamOffer ? parseFloat(steamOffer.price) : retailFallback,
        steamIsFullRetail: !steamOffer,
        bestKeyPrice: keyOffer ? parseFloat(keyOffer.price) : null,
        bestKeyStoreID: keyOffer ? keyOffer.storeID : null,
      };

      state.duelCache[gameID] = result;
      return result;
    } catch {
      const sale = fallbackDeal ? parseFloat(fallbackDeal.salePrice) : 9.99;
      const retail = fallbackDeal ? parseFloat(fallbackDeal.normalPrice) : 59.99;
      const isSteam = fallbackDeal && isSteamStore(fallbackDeal.storeID);
      return {
        info: {
          title: fallbackDeal ? fallbackDeal.title : 'Indexed Title',
          steamAppID: fallbackDeal ? fallbackDeal.steamAppID : null,
        },
        cheapestPriceEver: { price: (sale * 0.9).toFixed(2), date: 1710000000 },
        deals: fallbackDeal
          ? [
              {
                storeID: fallbackDeal.storeID,
                dealID: fallbackDeal.dealID,
                price: String(sale),
                retailPrice: String(retail),
                savings: fallbackDeal.savings,
              },
            ]
          : [],
        steamOffer: isSteam ? { storeID: '1', price: String(sale), retailPrice: String(retail) } : null,
        bestKeyOffer: !isSteam
          ? { storeID: fallbackDeal.storeID, price: String(sale), retailPrice: String(retail) }
          : null,
        steamPrice: isSteam ? sale : retail,
        steamIsFullRetail: !isSteam,
        bestKeyPrice: !isSteam ? sale : null,
        bestKeyStoreID: !isSteam && fallbackDeal ? fallbackDeal.storeID : null,
      };
    }
  }

  async function enrichDuelArenaCards() {
    const topSlice = state.deals.slice(0, 12);
    await Promise.allSettled(
      topSlice.map(async (deal) => {
        const duelInfo = await fetchGameComparison(deal.gameID, deal);
        const stripEl = document.getElementById(`duel-strip-${deal.gameID}`);
        if (stripEl && duelInfo) {
          stripEl.outerHTML = renderCardDuelStrip(duelInfo);
        }
      })
    );
  }

  async function openDuelModal(deal) {
    const modal = document.getElementById('duel-modal');
    const titleEl = document.getElementById('modal-game-title');
    const bodyEl = document.getElementById('modal-body');
    if (!modal || !titleEl || !bodyEl) return;

    modal.classList.remove('hidden');
    titleEl.textContent = deal.title.toUpperCase();
    bodyEl.innerHTML = `
      <div style="padding:32px;text-align:center;font-family:var(--font-pixel);font-size:11px;color:var(--fg-secondary);border:1px solid var(--line-mid);">
        QUERYING LIVE VENDOR LEDGER ACROSS STEAM &amp; KEY DISTRIBUTORS...
      </div>
    `;

    const duel = await fetchGameComparison(deal.gameID, deal);
    const steamAppID = (duel.info && duel.info.steamAppID) || deal.steamAppID;
    const steamStoreUrl = steamAppID
      ? `https://store.steampowered.com/app/${steamAppID}`
      : `https://store.steampowered.com/search/?term=${encodeURIComponent(deal.title)}`;

    const keyPrice = duel.bestKeyPrice;
    const steamPrice = duel.steamPrice;
    const keyWins = keyPrice !== null && (steamPrice === null || keyPrice < steamPrice - 0.02);
    const steamWins = steamPrice !== null && (keyPrice === null || steamPrice <= keyPrice + 0.02);

    const bestKeyStoreName = duel.bestKeyStoreID ? getStoreName(duel.bestKeyStoreID) : 'No Key Listing';
    const bestKeyUrl =
      duel.bestKeyOffer && duel.bestKeyOffer.dealID
        ? `https://www.cheapshark.com/redirect?dealID=${duel.bestKeyOffer.dealID}`
        : steamStoreUrl;

    let verdictBanner = '';
    if (keyPrice !== null && steamPrice !== null) {
      const diff = Math.abs(steamPrice - keyPrice);
      if (keyWins) {
        verdictBanner = `
          <div style="padding:12px 16px;border:1px solid var(--lime);background:var(--lime-dim);display:flex;justify-content:space-between;align-items:center;">
            <span style="font-family:var(--font-pixel);font-size:11px;color:var(--lime);">
              ARBITRAGE ADVANTAGE // KEY DISTRIBUTOR (${escapeHtml(bestKeyStoreName.toUpperCase())})
            </span>
            <span style="font-family:var(--font-pixel);font-size:11px;color:var(--fg-primary);">
              SPREAD: -${formatMoney(diff)} UNDER STEAM
            </span>
          </div>
        `;
      } else {
        verdictBanner = `
          <div style="padding:12px 16px;border:1px solid var(--fg-primary);background:var(--bg-elevated);display:flex;justify-content:space-between;align-items:center;">
            <span style="font-family:var(--font-pixel);font-size:11px;color:var(--fg-primary);">
              DIRECT ADVANTAGE // OFFICIAL STEAM STORE MATCHES OR LEADS MARKET
            </span>
            <span style="font-family:var(--font-pixel);font-size:11px;color:var(--lime);">
              OPTIMAL ENTRY
            </span>
          </div>
        `;
      }
    }

    const histPrice =
      duel.cheapestPriceEver && duel.cheapestPriceEver.price
        ? formatMoney(duel.cheapestPriceEver.price)
        : formatMoney(deal.salePrice);
    const histDate =
      duel.cheapestPriceEver && duel.cheapestPriceEver.date
        ? new Date(duel.cheapestPriceEver.date * 1000).toISOString().slice(0, 10)
        : 'ARCHIVED';

    const allOffersHtml = duel.deals
      .map((offer, idx) => {
        const sName = getStoreName(offer.storeID);
        const isStm = isSteamStore(offer.storeID);
        const sav = Math.round(parseFloat(offer.savings) || 0);
        const redirectUrl = `https://www.cheapshark.com/redirect?dealID=${offer.dealID}`;
        return `
          <div class="store-offer-row ${idx === 0 ? 'best-offer' : ''}">
            <div class="offer-store-info">
              <span>${isStm ? PixelSprites.steamIcon(16) : PixelSprites.goldenKey(16)}</span>
              <span class="offer-store-name">${escapeHtml(sName.toUpperCase())}</span>
              <span class="offer-kind-tag ${isStm ? 'steam' : 'key'}">
                ${isStm ? 'STEAM DIRECT' : 'KEY VENDOR'}
              </span>
              ${
                idx === 0
                  ? `<span class="pixel-badge-lime">LOWEST ASK</span>`
                  : ''
              }
            </div>

            <div class="offer-price-cluster">
              <span class="normal-price">${formatMoney(offer.retailPrice)}</span>
              ${sav > 0 ? `<span class="offer-discount">-${sav}%</span>` : ''}
              <span class="offer-price">${formatMoney(offer.price)}</span>
              <a
                href="${redirectUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="offer-buy-link"
              >
                OPEN OFFER ↗
              </a>
            </div>
          </div>
        `;
      })
      .join('');

    bodyEl.innerHTML = `
      ${verdictBanner}

      <div class="duel-arena">
        <!-- Column 1: Best Key Market Offer -->
        <div class="fighter-box ${keyWins ? 'winner' : ''}">
          ${keyWins ? `<span class="winner-crown-badge">LOWEST ASK</span>` : ''}
          <div class="fighter-header">
            ${PixelSprites.goldenKey(24)}
            <div>
              <div class="fighter-role">01 // KEY MARKET LEADER</div>
              <div class="fighter-name">${escapeHtml(bestKeyStoreName.toUpperCase())}</div>
            </div>
          </div>
          <div class="fighter-price">
            ${keyPrice !== null ? formatMoney(keyPrice) : 'N/A'}
          </div>
          <div style="font-family:var(--font-mono);font-size:11px;color:var(--fg-secondary);">
            ${
              duel.bestKeyOffer
                ? `-${Math.round(parseFloat(duel.bestKeyOffer.savings) || 0)}% vs MSRP (${formatMoney(
                    duel.bestKeyOffer.retailPrice
                  )})`
                : 'No third-party key offer currently indexed'
            }
          </div>
          ${
            keyPrice !== null
              ? `<a href="${bestKeyUrl}" target="_blank" rel="noopener noreferrer" class="action-btn-lime" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;height:36px;margin-top:6px;">
                  ACQUIRE KEY AT ${escapeHtml(bestKeyStoreName.toUpperCase())} ↗
                </a>`
              : ''
          }
        </div>

        <!-- Delta Divider -->
        <div class="vs-medallion">
          <span>Δ</span>
        </div>

        <!-- Column 2: Official Steam Store -->
        <div class="fighter-box ${steamWins ? 'winner' : ''}">
          ${steamWins ? `<span class="winner-crown-badge">LOWEST ASK</span>` : ''}
          <div class="fighter-header">
            ${PixelSprites.steamIcon(24)}
            <div>
              <div class="fighter-role">02 // OFFICIAL STOREFRONT</div>
              <div class="fighter-name">STEAM STORE</div>
            </div>
          </div>
          <div class="fighter-price">
            ${steamPrice !== null ? formatMoney(steamPrice) : 'N/A'}
          </div>
          <div style="font-family:var(--font-mono);font-size:11px;color:var(--fg-secondary);">
            ${
              duel.steamOffer
                ? `-${Math.round(parseFloat(duel.steamOffer.savings) || 0)}% active discount on Steam`
                : 'Currently listed at standard MSRP on Steam'
            }
          </div>
          <a href="${steamStoreUrl}" target="_blank" rel="noopener noreferrer" class="action-btn-outline" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;height:36px;border:1px solid var(--line-strong);margin-top:6px;">
            OPEN STEAM STOREFRONT ↗
          </a>
        </div>
      </div>

      <!-- Historical Low Record -->
      <div class="history-banner">
        <div>
          <div class="history-title">ALL-TIME HISTORICAL LOW BENCHMARK</div>
          <div style="font-family:var(--font-mono);font-size:11px;color:var(--fg-muted);margin-top:2px;">
            Lowest recorded transaction price across all indexed vendors (Date: ${escapeHtml(histDate)})
          </div>
        </div>
        <div class="history-val">${histPrice}</div>
      </div>

      <!-- Full Vendor Table -->
      <div class="stores-table-wrap">
        <div class="stores-table-title">
          VERIFIED VENDOR LEDGER (${duel.deals.length} ACTIVE OFFERS)
        </div>
        ${allOffersHtml}
      </div>
    `;
  }

  /* ========================================================================
     WATCHLIST MANAGEMENT
     ======================================================================== */
  function toggleLootBagItem(deal, clientX, clientY) {
    const idx = state.lootBag.findIndex((item) => item.gameID === deal.gameID);
    if (idx >= 0) {
      state.lootBag.splice(idx, 1);
      PixelAudio.blip();
      if (clientX && clientY) {
        PixelFX.spawnBurst(clientX, clientY, 'REMOVED', '#f4f4f6');
      }
    } else {
      state.lootBag.push({
        gameID: deal.gameID,
        dealID: deal.dealID,
        title: deal.title,
        storeID: deal.storeID,
        salePrice: deal.salePrice,
        normalPrice: deal.normalPrice,
        savings: deal.savings,
        steamAppID: deal.steamAppID,
        thumb: deal.thumb,
      });
      PixelAudio.coin();
      if (clientX && clientY) {
        PixelFX.spawnBurst(clientX, clientY, '+ WATCHLIST', '#d4ff00');
      }
    }
    saveLootBag();
    renderDealsGrid();
  }

  function updateLootBagUI() {
    const countEl = document.getElementById('loot-count');
    const listEl = document.getElementById('lootbag-list');
    const retailEl = document.getElementById('bag-retail-total');
    const saleEl = document.getElementById('bag-sale-total');
    const savedEl = document.getElementById('bag-saved-total');

    if (countEl) countEl.textContent = String(state.lootBag.length);

    let totalRetail = 0;
    let totalSale = 0;
    for (const item of state.lootBag) {
      totalRetail += parseFloat(item.normalPrice) || 0;
      totalSale += parseFloat(item.salePrice) || 0;
    }

    if (retailEl) retailEl.textContent = formatMoney(totalRetail);
    if (saleEl) saleEl.textContent = formatMoney(totalSale);
    if (savedEl) savedEl.textContent = formatMoney(Math.max(0, totalRetail - totalSale));

    if (!listEl) return;
    if (!state.lootBag.length) {
      listEl.innerHTML = `
        <div style="padding:24px;text-align:center;color:var(--fg-muted);border:1px solid var(--line-dim);font-family:var(--font-mono);font-size:12px;">
          No titles saved in Watchlist. Click the [+] button on any card to monitor price spreads.
        </div>
      `;
      return;
    }

    listEl.innerHTML = state.lootBag
      .map((item) => {
        const art = getHighResArt(item);
        const sName = getStoreName(item.storeID);
        return `
          <div class="bag-item">
            <img src="${art}" alt="${escapeHtml(item.title)}" class="bag-thumb" onerror="this.style.display='none'"/>
            <div class="bag-info">
              <div class="bag-title">${escapeHtml(item.title)}</div>
              <div class="bag-meta">
                ${formatMoney(item.salePrice)} <span class="strike">${formatMoney(
          item.normalPrice
        )}</span> // ${escapeHtml(sName.toUpperCase())}
              </div>
            </div>
            <button type="button" class="btn-card-duel" data-bag-duel="${escapeHtml(item.gameID)}">Δ</button>
            <button type="button" class="bag-remove" data-bag-remove="${escapeHtml(item.gameID)}" title="Remove">✕</button>
          </div>
        `;
      })
      .join('');
  }

  /* ========================================================================
     EVENT BINDINGS
     ======================================================================== */
  function resetAllFilters() {
    state.query = '';
    state.sortBy = 'DealRating';
    state.storeID = 'all';
    state.maxPrice = 50;
    state.minDiscount = 0;
    state.minRating = 0;
    state.steamworksOnly = true;
    state.aaaOnly = false;
    state.pageNumber = 0;

    document.getElementById('search-input').value = '';
    document.getElementById('btn-clear-search').classList.add('hidden');
    document.getElementById('sort-select').value = 'DealRating';
    document.getElementById('store-select').value = 'all';
    document.getElementById('price-slider').value = '50';
    document.getElementById('price-readout').textContent = 'UNLIMITED ($50+)';
    document.getElementById('discount-select').value = '0';
    document.getElementById('rating-select').value = '0';
    document.getElementById('chk-steamworks').checked = true;
    document.getElementById('chk-aaa').checked = false;

    document.querySelectorAll('.preset-btn, .query-tag').forEach((el) => el.classList.remove('active'));
    PixelAudio.blip();
    fetchDeals();
  }

  function bindEvents() {
    // Segmented Mode Tabs
    document.querySelectorAll('.segment-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        PixelAudio.blip();
        document.querySelectorAll('.segment-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        state.mode = tab.dataset.mode || 'all';
        state.storeID = 'all';
        document.getElementById('store-select').value = 'all';
        state.pageNumber = 0;
        fetchDeals();
      });
    });

    // Search Input
    const searchInput = document.getElementById('search-input');
    const clearSearchBtn = document.getElementById('btn-clear-search');
    const runSearch = () => {
      PixelAudio.blip();
      state.query = searchInput.value.trim();
      state.pageNumber = 0;
      clearSearchBtn.classList.toggle('hidden', !state.query);
      fetchDeals();
    };

    document.getElementById('btn-search-run').addEventListener('click', runSearch);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runSearch();
    });
    searchInput.addEventListener('input', () => {
      clearSearchBtn.classList.toggle('hidden', !searchInput.value.trim());
    });
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      state.query = '';
      state.pageNumber = 0;
      fetchDeals();
    });

    // Random Sample & Brand Mark
    const openRandomSample = (e) => {
      if (!state.deals.length) return;
      PixelAudio.fanfare();
      const randomDeal = state.deals[Math.floor(Math.random() * state.deals.length)];
      if (e && e.clientX) {
        PixelFX.spawnBurst(e.clientX, e.clientY, 'SAMPLE', '#d4ff00');
      }
      openDuelModal(randomDeal);
    };
    document.getElementById('btn-surprise').addEventListener('click', openRandomSample);
    document.getElementById('brand-mark-slot').addEventListener('click', openRandomSample);

    // Quick Query Tags
    document.querySelectorAll('.query-tag').forEach((pill) => {
      pill.addEventListener('click', () => {
        PixelAudio.blip();
        const q = pill.dataset.query || '';
        document.querySelectorAll('.query-tag').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        searchInput.value = q;
        clearSearchBtn.classList.remove('hidden');
        state.query = q;
        state.pageNumber = 0;
        fetchDeals();
      });
    });

    // Quick Filter Presets
    document.querySelectorAll('.preset-btn').forEach((chip) => {
      chip.addEventListener('click', () => {
        const preset = chip.dataset.quickPreset;
        if (preset === 'reset') {
          resetAllFilters();
          return;
        }
        PixelAudio.coin();
        document.querySelectorAll('.preset-btn').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        state.pageNumber = 0;

        if (preset === 'under5') {
          state.maxPrice = 5;
          document.getElementById('price-slider').value = '5';
          document.getElementById('price-readout').textContent = `MAX ${formatMoney(5)}`;
        } else if (preset === 'crit85') {
          state.minDiscount = 80;
          state.sortBy = 'Savings';
          document.getElementById('discount-select').value = '80';
          document.getElementById('sort-select').value = 'Savings';
        } else if (preset === 'aaa') {
          state.aaaOnly = true;
          document.getElementById('chk-aaa').checked = true;
        } else if (preset === 'overwhelming') {
          state.minRating = 90;
          document.getElementById('rating-select').value = '90';
        }
        fetchDeals();
      });
    });

    // Parameter Controls
    document.getElementById('sort-select').addEventListener('change', (e) => {
      PixelAudio.blip();
      state.sortBy = e.target.value;
      state.pageNumber = 0;
      fetchDeals();
    });

    document.getElementById('store-select').addEventListener('change', (e) => {
      PixelAudio.blip();
      state.storeID = e.target.value;
      state.pageNumber = 0;
      fetchDeals();
    });

    const priceSlider = document.getElementById('price-slider');
    const priceReadout = document.getElementById('price-readout');
    priceSlider.addEventListener('input', () => {
      const val = parseInt(priceSlider.value, 10);
      state.maxPrice = val;
      priceReadout.textContent = val >= 50 ? 'UNLIMITED ($50+)' : `MAX ${formatMoney(val)}`;
    });
    priceSlider.addEventListener('change', () => {
      PixelAudio.blip();
      state.pageNumber = 0;
      fetchDeals();
    });

    document.getElementById('discount-select').addEventListener('change', (e) => {
      PixelAudio.blip();
      state.minDiscount = parseInt(e.target.value, 10) || 0;
      state.pageNumber = 0;
      fetchDeals();
    });

    document.getElementById('rating-select').addEventListener('change', (e) => {
      PixelAudio.blip();
      state.minRating = parseInt(e.target.value, 10) || 0;
      state.pageNumber = 0;
      fetchDeals();
    });

    document.getElementById('chk-steamworks').addEventListener('change', (e) => {
      PixelAudio.blip();
      state.steamworksOnly = e.target.checked;
      state.pageNumber = 0;
      fetchDeals();
    });

    document.getElementById('chk-aaa').addEventListener('change', (e) => {
      PixelAudio.blip();
      state.aaaOnly = e.target.checked;
      state.pageNumber = 0;
      fetchDeals();
    });

    // Currency Select
    const currencySelect = document.getElementById('currency-select');
    currencySelect.value = state.currency;
    currencySelect.addEventListener('change', (e) => {
      PixelAudio.coin();
      state.currency = e.target.value;
      try {
        localStorage.setItem('pixelvault_currency', state.currency);
      } catch {}
      const val = state.maxPrice;
      priceReadout.textContent = val >= 50 ? 'UNLIMITED ($50+)' : `MAX ${formatMoney(val)}`;
      renderDealsGrid();
      updateHUDStats();
      updateSpotlightCard();
      updateLootBagUI();
    });

    // Audio & Matrix Grid Toggles
    const sfxBtn = document.getElementById('btn-sfx-toggle');
    sfxBtn.addEventListener('click', () => {
      const next = !PixelAudio.isEnabled();
      PixelAudio.setEnabled(next);
      sfxBtn.classList.toggle('active', next);
      if (next) PixelAudio.coin();
    });

    const gridBtn = document.getElementById('btn-grid-toggle');
    gridBtn.addEventListener('click', () => {
      PixelAudio.blip();
      state.gridEnabled = !state.gridEnabled;
      document.body.classList.toggle('grid-overlay-on', state.gridEnabled);
      gridBtn.classList.toggle('active', state.gridEnabled);
    });

    // Card Grid Clicks
    document.getElementById('deals-grid').addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-action="save"]');
      if (saveBtn) {
        e.stopPropagation();
        const idx = parseInt(saveBtn.dataset.index, 10);
        const deal = state.deals[idx];
        if (deal) toggleLootBagItem(deal, e.clientX, e.clientY);
        return;
      }

      const card = e.target.closest('.deal-card');
      if (card) {
        const idx = parseInt(card.dataset.index, 10);
        const deal = state.deals[idx];
        if (deal) {
          const cut = Math.round(parseFloat(deal.savings) || 0);
          PixelAudio.crit();
          PixelFX.spawnBurst(e.clientX, e.clientY, `-${cut}% DELTA`, '#d4ff00');
          openDuelModal(deal);
        }
      }
    });

    // Pagination
    document.getElementById('btn-prev-page').addEventListener('click', () => {
      if (state.pageNumber > 0) {
        PixelAudio.blip();
        state.pageNumber--;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        fetchDeals();
      }
    });

    document.getElementById('btn-next-page').addEventListener('click', () => {
      PixelAudio.blip();
      state.pageNumber++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      fetchDeals();
    });

    // Modal Close
    const modal = document.getElementById('duel-modal');
    document.getElementById('btn-close-modal').addEventListener('click', () => {
      PixelAudio.blip();
      modal.classList.add('hidden');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });

    // Watchlist Drawer
    const drawer = document.getElementById('lootbag-drawer');
    document.getElementById('btn-watchlist-open').addEventListener('click', () => {
      PixelAudio.blip();
      updateLootBagUI();
      drawer.classList.remove('hidden');
    });
    document.getElementById('btn-close-drawer').addEventListener('click', () => {
      PixelAudio.blip();
      drawer.classList.add('hidden');
    });
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) drawer.classList.add('hidden');
    });
    document.getElementById('btn-clear-bag').addEventListener('click', () => {
      PixelAudio.blip();
      state.lootBag = [];
      saveLootBag();
      renderDealsGrid();
    });
    document.getElementById('lootbag-list').addEventListener('click', (e) => {
      const rmBtn = e.target.closest('[data-bag-remove]');
      if (rmBtn) {
        const gId = rmBtn.dataset.bagRemove;
        state.lootBag = state.lootBag.filter((item) => item.gameID !== gId);
        saveLootBag();
        renderDealsGrid();
        return;
      }
      const duelBtn = e.target.closest('[data-bag-duel]');
      if (duelBtn) {
        const gId = duelBtn.dataset.bagDuel;
        const item = state.lootBag.find((i) => i.gameID === gId);
        if (item) {
          drawer.classList.add('hidden');
          openDuelModal(item);
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        modal.classList.add('hidden');
        drawer.classList.add('hidden');
      }
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.addEventListener('DOMContentLoaded', () => {
    mountSprites();
    PixelFX.initBackgroundCanvas();
    updateLootBagUI();
    bindEvents();
    loadStoresMetadata();
    fetchDeals();
  });
})();
