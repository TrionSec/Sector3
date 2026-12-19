(() => {
  const CFG = window.SEKTOR_CONFIG;
  const STORY = window.SEKTOR_STORY;
  const STORAGE_KEY = "sektor3_campaign_v1";

  let state = {
    fed: { w: 0, l: 0 },
    ul: { w: 0, l: 0 },
    str: { w: 0, l: 0 }
  };

  let historyStack = [];
  let activeFilter = "all";
  let highlightedKey = null;
  let resetArmed = false;
  let resetTimer = null;
  let soundEnabled = true;

  // --- SYNTHESIZED AUDIO FEEDBACK (Web Audio API) ---
  function playChime(type) {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = type === "victory" ? [523.25, 659.25, 783.99, 1046.5] : [440, 587.33];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.35);
      });
    } catch {
      // Audio playback blocked or unavailable
    }
  }

  // --- 1. HVĚZDNÉ POZADÍ ---
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let stars = [];

  function resizeStars() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    stars = Array.from({ length: 115 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.35 + 0.3,
      v: Math.random() * 0.18 + 0.04,
      a: Math.random() * 0.55 + 0.25
    }));
  }

  function drawStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      if (!reducedMotion) {
        s.y += s.v;
        if (s.y > canvas.height) {
          s.y = 0;
          s.x = Math.random() * canvas.width;
        }
      }
      ctx.fillStyle = `rgba(226, 232, 240, ${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reducedMotion) {
      requestAnimationFrame(drawStars);
    }
  }

  resizeStars();
  drawStars();
  window.addEventListener("resize", () => {
    resizeStars();
    if (reducedMotion) drawStars();
  });

  // --- 2. INTERAKTIVNÍ UKÁZKY MECHANIK ---
  // 01: Lehání 2HP
  const laydownStage = document.getElementById("laydown-stage");
  const laydownStatus = document.getElementById("laydown-status");
  const btnToggleLaydown = document.getElementById("btn-toggle-laydown");
  if (laydownStage && btnToggleLaydown) {
    btnToggleLaydown.addEventListener("click", () => {
      const isProne = laydownStage.dataset.state === "prone";
      laydownStage.dataset.state = isProne ? "standing" : "prone";
      laydownStatus.textContent = isProne ? "2 / 2 HP · Figurka stojí" : "1 / 2 HP · Figurka leží (zraněná)";
      btnToggleLaydown.textContent = isProne ? "Simulovat zásah" : "Vyléčit / postavit";
    });
  }

  // 02: Hod houbičkou + dětská dlaň
  const spongeImpact = document.getElementById("sponge-impact");
  const spongeStatus = document.getElementById("sponge-status");
  const btnTossSponge = document.getElementById("btn-toss-sponge");
  const spongeUnits = Array.from(document.querySelectorAll(".sponge-unit"));
  const tossTargets = [
    { x: 116, y: 56 },
    { x: 174, y: 58 },
    { x: 68, y: 48 },
    { x: 140, y: 46 },
    { x: 158, y: 66 }
  ];
  let tossIndex = 0;

  function updateSpongeHits(cx, cy) {
    let hits = 0;
    spongeUnits.forEach(u => {
      const ux = Number(u.dataset.x);
      const uy = Number(u.dataset.y);
      const dist = Math.hypot(ux - cx, uy - cy);
      const hit = dist <= 38;
      if (hit) hits++;
      u.setAttribute("opacity", hit ? "1" : "0.45");
      u.setAttribute("stroke", hit ? "#ffffff" : "none");
      u.setAttribute("stroke-width", hit ? "2" : "0");
    });
    if (spongeStatus) {
      spongeStatus.textContent = `Zasaženo v dosahu dlaně: ${hits}`;
    }
  }

  if (spongeImpact && btnTossSponge) {
    updateSpongeHits(116, 56);
    btnTossSponge.addEventListener("click", () => {
      tossIndex = (tossIndex + 1) % tossTargets.length;
      const t = tossTargets[tossIndex];
      spongeImpact.setAttribute("transform", `translate(${t.x}, ${t.y})`);
      updateSpongeHits(t.x, t.y);
    });
  }

  // 03: Speciální balíček 11 + 5
  const btnDrawCard = document.getElementById("btn-draw-card");
  const cardTypeEl = document.getElementById("drawn-card-type");
  const cardNameEl = document.getElementById("drawn-card-name");
  const cardEffectEl = document.getElementById("drawn-card-effect");
  let lastCardIdx = 0;

  if (btnDrawCard && CFG.specialDeck?.length) {
    btnDrawCard.addEventListener("click", () => {
      let nextIdx = Math.floor(Math.random() * CFG.specialDeck.length);
      if (nextIdx === lastCardIdx) nextIdx = (nextIdx + 1) % CFG.specialDeck.length;
      lastCardIdx = nextIdx;
      const card = CFG.specialDeck[nextIdx];
      cardTypeEl.textContent = card.type;
      cardNameEl.textContent = card.name;
      cardEffectEl.textContent = card.effect;
    });
  }

  // --- 3. PŘEPÍNAČ FRAKCÍ ---
  function getUnitFallbackSvg(color) {
    return `
      <div class="unit-fallback">
        <svg viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="32" stroke="${color}" stroke-opacity="0.32" stroke-width="1.5" stroke-dasharray="4 4"/>
          <path d="M22 54 L31 28 L40 42 L49 22 L58 54 Z" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
          <line x1="16" y1="58" x2="64" y2="58" stroke="${color}" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <span>3D STL podzemní jednotka · náhled v přípravě</span>
      </div>
    `;
  }

  function renderFaction(id) {
    const f = CFG.factions[id];
    if (!f) return;

    document.documentElement.style.setProperty("--accent", f.color);
    document.documentElement.style.setProperty("--accent-glow", f.glow);

    document.querySelectorAll(".tab").forEach(b => {
      const isActive = b.dataset.faction === id;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-selected", String(isActive));
    });

    document.getElementById("faction-title").textContent = f.name;
    document.getElementById("faction-sub").textContent = f.subtitle;
    document.getElementById("faction-lore").textContent = f.lore;

    const banner = document.getElementById("faction-banner");
    if (banner && f.bannerImg) {
      banner.src = f.bannerImg;
      banner.alt = `Náhled 3D miniatur frakce ${f.name}`;
    }

    const grid = document.getElementById("unit-grid");
    grid.innerHTML = f.units.map(u => `
      <article class="unit-card">
        <div class="unit-preview">
          ${
            u.img
              ? `<img src="${u.img}" alt="3D miniatura ${u.name} (${f.name})" loading="lazy" referrerpolicy="no-referrer" />`
              : getUnitFallbackSvg(f.color)
          }
        </div>
        <div class="unit-top">
          <strong>${u.name}</strong>
          <span class="unit-hp">${u.hp}</span>
        </div>
        <p class="unit-role">${u.role}</p>
      </article>
    `).join("");
  }

  document.querySelectorAll(".tab").forEach(btn => {
    btn.addEventListener("click", () => renderFaction(btn.dataset.faction));
  });

  // --- 4. KAPITÁNSKÝ KÓD, NOTIFIKACE & ULOŽENÍ ---
  const noticeEl = document.getElementById("logbook-notice");
  let noticeTimer = null;

  function showNotice(message, tone = "info") {
    if (!noticeEl) return;
    clearTimeout(noticeTimer);
    noticeEl.textContent = message;
    noticeEl.className = `notice ${tone === "error" ? "is-error" : tone === "success" ? "is-success" : ""}`;
    noticeTimer = setTimeout(() => {
      noticeEl.classList.add("hidden");
    }, 4500);
  }

  function encodeState(s) {
    return `S3-F${s.fed.w}${s.fed.l}-U${s.ul.w}${s.ul.l}-S${s.str.w}${s.str.l}`;
  }

  function decodeState(code) {
    const m = /^S3-F([0-5])([0-5])-U([0-5])([0-5])-S([0-5])([0-5])$/i.exec(code.trim());
    if (!m) return null;
    return {
      fed: { w: +m[1], l: +m[2] },
      ul:  { w: +m[3], l: +m[4] },
      str: { w: +m[5], l: +m[6] }
    };
  }

  function cloneState(s) {
    return {
      fed: { w: s.fed.w, l: s.fed.l },
      ul:  { w: s.ul.w,  l: s.ul.l },
      str: { w: s.str.w, l: s.str.l }
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage unavailable
    }
    document.getElementById("captain-code").value = encodeState(state);
    const undoBtn = document.getElementById("btn-undo-battle");
    if (undoBtn) undoBtn.disabled = historyStack.length === 0;
    renderMap();
    renderStoryFeed();
  }

  // --- 5. HVĚZDNÁ MAPA (SVG) ---
  function renderMap() {
    const svg = document.getElementById("starmap");
    const rows = [
      { key: "fed", label: "FEDERACE", y: 52, color: CFG.factions.fed.color },
      { key: "ul",  label: "ÚL",       y: 122, color: CFG.factions.ul.color },
      { key: "str", label: "STRÁŽCI",  y: 192, color: CFG.factions.str.color }
    ];

    const anyWinner = rows.find(r => state[r.key].w === 5);

    let html = `
      <defs>
        <radialGradient id="trionGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${anyWinner ? anyWinner.color : "#fbbf24"}" stop-opacity="${anyWinner ? "0.42" : "0.18"}" />
          <stop offset="100%" stop-color="#070c18" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle cx="756" cy="122" r="64" fill="url(#trionGlow)" />
      <circle cx="756" cy="122" r="40" fill="rgba(13,20,36,0.9)" stroke="${anyWinner ? anyWinner.color : "#fbbf24"}" stroke-width="${anyWinner ? "2.5" : "1.8"}" stroke-dasharray="${anyWinner ? "none" : "5 4"}" />
      <text x="756" y="117" text-anchor="middle" fill="${anyWinner ? anyWinner.color : "#fbbf24"}" font-family="Outfit, sans-serif" font-size="11" font-weight="700" letter-spacing="0.06em">SRDCE</text>
      <text x="756" y="132" text-anchor="middle" fill="${anyWinner ? anyWinner.color : "#fbbf24"}" font-family="Outfit, sans-serif" font-size="11" font-weight="700" letter-spacing="0.06em">TRIONU</text>
    `;

    for (const r of rows) {
      const wins = state[r.key].w;
      const losses = state[r.key].l;

      html += `<text x="16" y="${r.y - 2}" fill="${r.color}" font-family="Outfit, sans-serif" font-size="13" font-weight="700">${r.label}</text>`;
      html += `<text x="16" y="${r.y + 14}" fill="#94a3b8" font-family="JetBrains Mono, monospace" font-size="10">${wins}/5 · Tajemství ${losses}/5</text>`;

      // Track line
      html += `<line x1="158" y1="${r.y}" x2="646" y2="${r.y}" stroke="rgba(148,163,184,0.22)" stroke-width="2" />`;

      // Progress beam
      if (wins > 0) {
        const endX = 158 + (wins - 1) * 122;
        html += `<line x1="158" y1="${r.y}" x2="${endX}" y2="${r.y}" stroke="${r.color}" stroke-width="2.5" />`;
      }

      // Final link to Srdce Trionu
      if (wins === 5) {
        html += `<line x1="646" y1="${r.y}" x2="716" y2="122" stroke="${r.color}" stroke-width="2.5" />`;
      } else {
        html += `<line x1="646" y1="${r.y}" x2="716" y2="122" stroke="rgba(148,163,184,0.12)" stroke-width="1.5" stroke-dasharray="4 4" />`;
      }

      // 5 Coordinate Nodes
      for (let i = 1; i <= 5; i++) {
        const cx = 158 + (i - 1) * 122;
        const active = i <= wins;
        const entryId = `${r.key}-w-${i - 1}`;
        html += `
          <g class="map-node ${active ? "is-unlocked" : ""}" data-entry="${active ? entryId : ""}">
            <circle cx="${cx}" cy="${r.y}" r="${active ? 13 : 9}"
              fill="${active ? r.color : "#0d1424"}"
              stroke="${r.color}" stroke-opacity="${active ? "1" : "0.45"}" stroke-width="2" />
            <text x="${cx}" y="${r.y + 4}" text-anchor="middle"
              fill="${active ? "#050914" : "#94a3b8"}"
              font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">${i}</text>
          </g>
        `;
      }
    }

    svg.innerHTML = html;

    svg.querySelectorAll(".map-node.is-unlocked").forEach(node => {
      node.addEventListener("click", () => {
        const targetId = node.getAttribute("data-entry");
        if (!targetId) return;
        activeFilter = "all";
        updateFilterButtons();
        highlightedKey = targetId;
        renderStoryFeed();
        const card = document.querySelector(`[data-card-id="${targetId}"]`);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });
  }

  // --- 6. PŘÍBĚHOVÝ FEED & FILTRY ---
  function updateFilterButtons() {
    document.querySelectorAll(".filter-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.filter === activeFilter);
    });
  }

  function renderStoryFeed() {
    const feed = document.getElementById("story-feed");
    const countEl = document.getElementById("chronicle-count");
    const entries = [];

    for (const key of ["fed", "ul", "str"]) {
      const f = CFG.factions[key];
      for (let i = state[key].w - 1; i >= 0; i--) {
        const item = STORY[key].wins[i];
        entries.push({
          id: `${key}-w-${i}`,
          faction: key,
          factionName: f.name,
          color: f.color,
          kind: "win",
          kindLabel: `Vítězná souřadnice ${i + 1}/5`,
          title: item.title,
          text: item.text
        });
      }
      for (let i = state[key].l - 1; i >= 0; i--) {
        const item = STORY[key].losses[i];
        entries.push({
          id: `${key}-l-${i}`,
          faction: key,
          factionName: f.name,
          color: f.color,
          kind: "myth",
          kindLabel: `Tajemství z prohry #${i + 1}`,
          title: item.title,
          text: item.text
        });
      }
    }

    if (countEl) {
      countEl.textContent = `(${entries.length}/30)`;
    }

    const visible = entries.filter(e => {
      if (activeFilter === "all") return true;
      if (activeFilter === "myth") return e.kind === "myth";
      return e.faction === activeFilter;
    });

    if (!visible.length) {
      feed.innerHTML = `<p class="story-empty">${
        entries.length
          ? "Pro zvolený filtr zatím nemáš žádný odemčený záznam."
          : "Zatím nebyla zapsána žádná bitva. Odehrajte první kolo na stole a zapište výsledek výše."
      }</p>`;
      return;
    }

    feed.innerHTML = visible.map(e => `
      <article class="log-entry ${highlightedKey === e.id ? "is-highlighted" : ""}" data-card-id="${e.id}">
        <div class="log-meta">
          <span class="log-faction-name" style="color:${e.color}">${e.factionName}</span>
          <span aria-hidden="true">·</span>
          <span>${e.kindLabel}</span>
        </div>
        <h4>${e.title}</h4>
        <p>${e.text}</p>
      </article>
    `).join("");
  }

  function renderLatestUnlock(winnerKey, winIdx, loserKey, lossIdx) {
    const box = document.getElementById("latest-unlock");
    if (!box) return;
    const wf = CFG.factions[winnerKey];
    const lf = CFG.factions[loserKey];
    const winItem = winIdx !== null ? STORY[winnerKey].wins[winIdx] : null;
    const lossItem = lossIdx !== null ? STORY[loserKey].losses[lossIdx] : null;

    if (!winItem && !lossItem) {
      box.classList.add("hidden");
      return;
    }

    box.classList.remove("hidden");
    box.innerHTML = `
      <div class="latest-head">
        <span>Nově odemčeno po poslední bitvě</span>
        <button type="button" id="btn-close-latest" class="btn-link">Skrýt</button>
      </div>
      <div class="latest-grid">
        ${
          winItem
            ? `<div class="latest-item">
                 <div class="log-meta"><span class="log-faction-name" style="color:${wf.color}">${wf.name}</span><span>·</span><span>Nová souřadnice</span></div>
                 <h4>${winItem.title}</h4>
                 <p>${winItem.text}</p>
               </div>`
            : `<div class="latest-item"><p class="muted">${wf.name} již dosáhla maxima 5/5 souřadnic.</p></div>`
        }
        ${
          lossItem
            ? `<div class="latest-item">
                 <div class="log-meta"><span class="log-faction-name" style="color:${lf.color}">${lf.name}</span><span>·</span><span>Nové tajemství</span></div>
                 <h4>${lossItem.title}</h4>
                 <p>${lossItem.text}</p>
               </div>`
            : `<div class="latest-item"><p class="muted">${lf.name} již odemkla všech 5 tajných záznamů.</p></div>`
        }
      </div>
    `;

    document.getElementById("btn-close-latest")?.addEventListener("click", () => {
      box.classList.add("hidden");
    });
  }

  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      updateFilterButtons();
      renderStoryFeed();
    });
  });

  // --- 7. UDÁLOSTI DENÍKU ---
  const winnerSelect = document.getElementById("winner-select");
  const loserSelect = document.getElementById("loser-select");

  // Keep winner & loser distinct automatically on change
  winnerSelect.addEventListener("change", () => {
    if (winnerSelect.value === loserSelect.value) {
      const alt = ["fed", "ul", "str"].find(k => k !== winnerSelect.value);
      loserSelect.value = alt;
    }
  });

  loserSelect.addEventListener("change", () => {
    if (loserSelect.value === winnerSelect.value) {
      const alt = ["fed", "ul", "str"].find(k => k !== loserSelect.value);
      winnerSelect.value = alt;
    }
  });

  document.getElementById("btn-record-battle").addEventListener("click", () => {
    const w = winnerSelect.value;
    const l = loserSelect.value;
    if (w === l) {
      showNotice("Vyber dvě různé frakce (vítěze a poraženého).", "error");
      return;
    }

    historyStack.push(cloneState(state));
    let winIdx = null;
    let lossIdx = null;

    if (state[w].w < 5) {
      winIdx = state[w].w;
      state[w].w++;
    }
    if (state[l].l < 5) {
      lossIdx = state[l].l;
      state[l].l++;
    }

    highlightedKey = winIdx !== null ? `${w}-w-${winIdx}` : lossIdx !== null ? `${l}-l-${lossIdx}` : null;
    saveState();
    renderLatestUnlock(w, winIdx, l, lossIdx);
    playChime(state[w].w === 5 ? "victory" : "unlock");

    if (winIdx === 4) {
      showNotice(`${CFG.factions[w].name} odemkla 5. souřadnici a našla Srdce Trionu!`, "success");
    } else if (winIdx !== null || lossIdx !== null) {
      showNotice(`Bitva zapsána. Kapitánský kód aktualizován na ${encodeState(state)}.`, "success");
    } else {
      showNotice("Obě zvolené frakce již mají odemčené všechny kapitoly.", "info");
    }
  });

  document.getElementById("btn-undo-battle").addEventListener("click", () => {
    if (!historyStack.length) return;
    state = historyStack.pop();
    highlightedKey = null;
    document.getElementById("latest-unlock")?.classList.add("hidden");
    saveState();
    showNotice("Poslední zápis bitvy byl vrácen zpět.", "info");
  });

  document.getElementById("btn-load-code").addEventListener("click", () => {
    const raw = document.getElementById("captain-code").value;
    const parsed = decodeState(raw);
    if (!parsed) {
      showNotice("Neplatný Kapitánský kód. Použij formát např. S3-F21-U12-S00.", "error");
      return;
    }
    historyStack.push(cloneState(state));
    state = parsed;
    highlightedKey = null;
    document.getElementById("latest-unlock")?.classList.add("hidden");
    saveState();
    showNotice(`Kampaň úspěšně načtena z kódu ${encodeState(state)}.`, "success");
  });

  document.getElementById("btn-copy-code").addEventListener("click", async () => {
    const code = document.getElementById("captain-code").value;
    try {
      await navigator.clipboard.writeText(code);
      showNotice(`Kapitánský kód zkopírován do schránky: ${code}`, "success");
    } catch {
      document.getElementById("captain-code").select();
      showNotice(`Zkopíruj kód ručně (Ctrl+C): ${code}`, "info");
    }
  });

  const resetBtn = document.getElementById("btn-reset-campaign");
  resetBtn.addEventListener("click", () => {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.textContent = "Potvrdit reset?";
      resetBtn.classList.add("btn-confirm-danger");
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        resetArmed = false;
        resetBtn.textContent = "Nová kampaň";
        resetBtn.classList.remove("btn-confirm-danger");
      }, 4000);
      return;
    }

    clearTimeout(resetTimer);
    resetArmed = false;
    resetBtn.textContent = "Nová kampaň";
    resetBtn.classList.remove("btn-confirm-danger");
    historyStack.push(cloneState(state));
    state = { fed: { w: 0, l: 0 }, ul: { w: 0, l: 0 }, str: { w: 0, l: 0 } };
    highlightedKey = null;
    document.getElementById("latest-unlock")?.classList.add("hidden");
    saveState();
    showNotice("Nová kampaň připravena (všechny souřadnice vynulovány).", "info");
  });

  const soundBtn = document.getElementById("btn-toggle-sound");
  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      soundBtn.textContent = soundEnabled ? "Zvuk: Zap" : "Zvuk: Vyp";
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    });
  }

  // --- 8. E-SHOP PROPOJENÍ Z CONFIG.JS & MODAL ---
  if (CFG.media?.heroImg) {
    const heroImg = document.getElementById("hero-img");
    if (heroImg) heroImg.src = CFG.media.heroImg;
  }
  if (CFG.media?.collectorImg) {
    const collectorImg = document.getElementById("collector-img");
    if (collectorImg) collectorImg.src = CFG.media.collectorImg;
  }

  document.getElementById("price-basic").textContent = CFG.shop.basicPrice;
  document.getElementById("link-basic").href = CFG.shop.basicUrl;
  document.getElementById("price-collector").textContent = CFG.shop.collectorPrice;
  document.getElementById("link-collector").href = CFG.shop.collectorUrl;

  const preorderForm = document.getElementById("preorder-form");
  const preorderFeedback = document.getElementById("preorder-feedback");
  preorderForm.action = CFG.shop.printFormAction;

  // Helpful notice when clicking unconfigured placeholder shop links
  [document.getElementById("link-basic"), document.getElementById("link-collector")].forEach(link => {
    link.addEventListener("click", e => {
      const href = link.getAttribute("href") || "";
      if (href.startsWith("#simpleshop-")) {
        e.preventDefault();
        link.textContent = "Doplň URL v config.js";
        setTimeout(() => {
          link.textContent = link.id === "link-basic" ? "Koupit Základní sadu" : "Koupit Sběratelskou sadu";
        }, 2600);
      }
    });
  });

  const modal = document.getElementById("preorder-modal");
  function openModal() {
    modal.classList.remove("hidden");
    document.getElementById("preorder-email")?.focus();
  }
  function closeModal() {
    modal.classList.add("hidden");
    preorderFeedback.classList.add("hidden");
  }

  document.getElementById("btn-open-preorder").addEventListener("click", openModal);
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
  });

  preorderForm.addEventListener("submit", async e => {
    e.preventDefault();
    const emailInput = document.getElementById("preorder-email");
    const email = emailInput.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      preorderFeedback.textContent = "Zadej prosím platnou e-mailovou adresu.";
      preorderFeedback.className = "notice is-error";
      emailInput.focus();
      return;
    }

    const action = CFG.shop.printFormAction || "";
    if (action.includes("TVUJ_KOD")) {
      preorderFeedback.textContent = "Zájem uložen v náhledu. Pro ostrý provoz vlož své Formspree ID do config.js.";
      preorderFeedback.className = "notice is-success";
      preorderForm.reset();
      return;
    }

    const submitBtn = document.getElementById("btn-submit-preorder");
    submitBtn.disabled = true;
    try {
      const res = await fetch(action, {
        method: "POST",
        body: new FormData(preorderForm),
        headers: { Accept: "application/json" }
      });
      if (res.ok) {
        preorderFeedback.textContent = "Díky! Tvůj nezávazný zájem jsme zaznamenali a ozveme se, jakmile spustíme tisk.";
        preorderFeedback.className = "notice is-success";
        preorderForm.reset();
      } else {
        preorderFeedback.textContent = "Odeslání se nepodařilo. Zkus to prosím za chvíli znovu.";
        preorderFeedback.className = "notice is-error";
      }
    } catch {
      preorderFeedback.textContent = "Nepodařilo se spojit se serverem formuláře. Zkontroluj připojení.";
      preorderFeedback.className = "notice is-error";
    } finally {
      submitBtn.disabled = false;
    }
  });

  // --- START ---
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.fed && saved?.ul && saved?.str) {
      state = saved;
    }
  } catch {
    // Use fresh state
  }

  renderFaction("fed");
  saveState();
})();
