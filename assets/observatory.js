(() => {
  const root = document.querySelector("[data-observatory]");
  if (!root) return;

  const ITEMS = {
    "domain": {
      state: "verified",
      badge: "Source-backed",
      title: "Verified domain: hitower.institute",
      desc: "Domain spelling confirmed by MISSION.md and baseline CNAME; hosted separately from lab.ngo with no deployment authorized.",
      src: "MISSION.md · baseline/source/CNAME",
      angle: -58,
      x: 132,
      y: 76
    },
    "leader": {
      state: "verified",
      badge: "Source-backed",
      title: "Jack Knight — Director of Research Programs",
      desc: "Confirmed role across MISSION.md and LAB deployed /hitower; unverified alternate leadership titles remain excluded.",
      src: "CLAIM-PROVENANCE.json",
      angle: -74,
      x: 216,
      y: 132
    },
    "separate": {
      state: "verified",
      badge: "Negative disclosure",
      title: "Distinct from Lodestar Atlas Bridge (LAB)",
      desc: "Separate governance and public identity from LAB; zero nonprofit recognition, fiscal sponsor, or grant eligibility claimed.",
      src: "CLAIM-PROVENANCE.json · MISSION.md",
      angle: -94,
      x: 118,
      y: 190
    },
    "muse-kit": {
      state: "gap",
      badge: "SOURCE_BYTES_MISSING",
      title: "Tabletop exercise kit and disclosure policy",
      desc: "SOURCE_BYTES_MISSING: unretrieved across local project roots; no program or policy copy may be invented before source drop.",
      src: "workspace/hitower-critical-infrastructure/09-TABLETOP-KIT-AND-DISCLOSURE.md",
      angle: -116,
      x: 228,
      y: 246
    },
    "muse-papers": {
      state: "gap",
      badge: "SOURCE_BYTES_MISSING",
      title: "Four Defensive Cybersecurity Agents papers",
      desc: "SOURCE_BYTES_MISSING: papers 812, 826, 830, and 836 remain unretrieved locally; unapproved HITOWER Planning drafts stay excluded.",
      src: "workspace/nebius-grant-project/papers/paper-{812,826,830,836}.md",
      angle: -134,
      x: 112,
      y: 304
    },
    "legal-audit": {
      state: "gap",
      badge: "Held gate",
      title: "Legal formation, mailbox, and external audit gates",
      desc: "Held: no incorporation, EIN, ORCID/CV, or secoya@hitower.institute delivery test; PageSpeed Insights, Lighthouse, and axe-core unrun.",
      src: "SEO-A11Y-READINESS-CHECKLIST.md",
      angle: -150,
      x: 220,
      y: 360
    },
    "t-base": {
      state: "verified",
      badge: "Verified frozen",
      title: "Baseline snapshot (commit 2ed7a235)",
      desc: "77 of 77 tracked files match BASELINE-MANIFEST.json; preserved read-only while retired placeholder copy was quarantined.",
      src: "baseline/source/ (77/77)",
      angle: 146,
      x: 584,
      y: 386
    },
    "t-hold": {
      state: "verified",
      badge: "Verified frozen",
      title: "Placeholder retirement and hold (Dec 22)",
      desc: "Retired legacy site placeholders; froze 87 candidate files pending verified source bytes.",
      src: "candidate/HOLD-CORRECTION-NOTE.md",
      angle: 132,
      x: 650,
      y: 375
    },
    "t-corr": {
      state: "verified",
      badge: "Verified frozen",
      title: "Neutral holding pages (Dec 23)",
      desc: "26 of 26 review-correction files and 33 of 33 Dec 23 RC files match digests with retired placeholder terms excluded.",
      src: "review-correction-20261223/",
      angle: 118,
      x: 716,
      y: 365
    },
    "t-rcb": {
      state: "verified",
      badge: "Verified preserved",
      title: "Parchment B candidate (Dec 24)",
      desc: "33 of 33 files match RC-B-RECEIPT.json; fixed deep-404 base defect and established Parchment B palette and wordmark.",
      src: "release-candidate-20261224-b/",
      angle: 102,
      x: 782,
      y: 355
    },
    "t-b1": {
      state: "verified",
      badge: "Verified current",
      title: "404-Noindex B1 & Observatory candidate",
      desc: "Preserves 404.html noindex without self-canonical, removes legacy crosshair icons, and stages this code-native Observatory.",
      src: "review-rc-b1-20261225/404.html",
      angle: 86,
      x: 848,
      y: 345
    },
    "t-muse": {
      state: "gap",
      badge: "SOURCE_BYTES_MISSING",
      title: "Muse corpus integration gate (held)",
      desc: "SOURCE_BYTES_MISSING: real program taxonomy, research folios, and funding disclosures wait until verified Muse source bytes arrive.",
      src: "DEEP-INDEX/RESEARCH-SHORTLIST.md",
      angle: 68,
      x: 914,
      y: 334
    }
  };

  const toolbar = root.querySelector(".observatory-toolbar");
  const mobileNodesWrap = root.querySelector(".obs-mobile-nodes");
  if (toolbar) toolbar.hidden = false;
  if (mobileNodesWrap) mobileNodesWrap.hidden = false;
  root.setAttribute("data-interactive", "true");

  const svg = root.querySelector(".observatory-svg");
  const canvas = root.querySelector(".observatory-sky");
  const hasStyledCanvas = Boolean(canvas && getComputedStyle(canvas).position === "absolute");
  if (canvas) canvas.hidden = !hasStyledCanvas;
  const nodes = Array.from(root.querySelectorAll("[data-obs-node]"));
  nodes.forEach((g) => {
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
  });
  const mobileBtns = Array.from(root.querySelectorAll("[data-obs-mobile-node]"));
  const rays = Array.from(root.querySelectorAll("[data-obs-ray]"));
  const filterBtns = Array.from(root.querySelectorAll("[data-obs-filter]"));
  const motionBtn = root.querySelector("[data-obs-motion]");
  const hand = root.querySelector("[data-obs-hand]");
  const badgeEl = root.querySelector("[data-obs-badge]");
  const titleEl = root.querySelector("[data-obs-title]");
  const descEl = root.querySelector("[data-obs-desc]");
  const srcEl = root.querySelector("[data-obs-src]");

  const motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const mobileQuery = window.matchMedia ? window.matchMedia("(max-width: 719px)") : null;
  const forcedColorsQuery = window.matchMedia ? window.matchMedia("(forced-colors: active)") : null;

  let state = {
    selected: "t-b1",
    filter: "all",
    reducedMotion: Boolean(motionQuery && motionQuery.matches)
  };
  let rafId = 0;

  function syncViewportBox() {
    if (!svg || !mobileQuery) return;
    svg.setAttribute("viewBox", mobileQuery.matches ? "280 12 360 365" : "0 0 960 470");
  }

  function render() {
    const item = ITEMS[state.selected] || ITEMS["t-b1"];
    root.setAttribute("data-reduced", state.reducedMotion ? "true" : "false");
    if (motionBtn) motionBtn.setAttribute("aria-pressed", state.reducedMotion ? "true" : "false");

    filterBtns.forEach((b) => {
      b.setAttribute("aria-pressed", b.getAttribute("data-obs-filter") === state.filter ? "true" : "false");
    });

    nodes.forEach((g) => {
      const id = g.getAttribute("data-obs-node");
      const kind = g.getAttribute("data-kind");
      const visible = state.filter === "all" || state.filter === kind;
      const active = id === state.selected;
      g.style.opacity = visible ? "1" : "0.2";
      g.setAttribute("aria-pressed", active ? "true" : "false");
      const ring = g.querySelector("circle.obs-ring-hit");
      if (ring) {
        const token = kind === "gap" ? "var(--gap, #7A4712)" : "var(--signal, #176152)";
        ring.setAttribute("stroke", active ? token : "transparent");
        ring.setAttribute("stroke-width", active ? "1.8" : "0");
        ring.setAttribute("fill", token);
        ring.setAttribute("fill-opacity", active ? "0.22" : "0.08");
      }
    });

    mobileBtns.forEach((btn) => {
      const id = btn.getAttribute("data-obs-mobile-node");
      const kind = btn.getAttribute("data-kind");
      const visible = state.filter === "all" || state.filter === kind;
      btn.setAttribute("aria-pressed", id === state.selected ? "true" : "false");
      btn.classList.toggle("is-dimmed", !visible);
    });

    rays.forEach((r) => {
      const id = r.getAttribute("data-obs-ray");
      const active = id === state.selected;
      const kind = ITEMS[id] ? ITEMS[id].state : "verified";
      const visible = state.filter === "all" || state.filter === kind;
      r.setAttribute("stroke-opacity", !visible ? "0.1" : (active ? "0.95" : "0.35"));
      r.setAttribute("stroke-width", active ? "2.4" : "1.2");
    });

    if (hand) {
      hand.style.transform = state.reducedMotion ? "rotate(0deg)" : `rotate(${item.angle}deg)`;
    }
    if (badgeEl) {
      badgeEl.textContent = item.badge;
      badgeEl.setAttribute("data-state", item.state);
    }
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
    if (srcEl) srcEl.textContent = item.src;
  }

  function shouldAnimate() {
    if (state.reducedMotion || !canvas || canvas.hidden || !svg) return false;
    if (forcedColorsQuery && forcedColorsQuery.matches) return false;
    return getComputedStyle(canvas).display !== "none" && getComputedStyle(canvas).position === "absolute";
  }

  function drawSky(ts) {
    if (!canvas || canvas.hidden || !svg) return;
    if (getComputedStyle(canvas).position !== "absolute") {
      canvas.hidden = true;
      return;
    }
    if (getComputedStyle(canvas).display === "none") return;
    const rect = svg.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const vb = (svg.getAttribute("viewBox") || "0 0 960 470").split(/\s+/).map(Number);
    const scale = Math.min(rect.width / vb[2], rect.height / vb[3]);
    const ox = (rect.width - vb[2] * scale) / 2 - vb[0] * scale;
    const oy = (rect.height - vb[3] * scale) / 2 - vb[1] * scale;

    const toPx = (sx, sy) => [ox + sx * scale, oy + sy * scale];
    const [cx, cy] = toPx(460, 158);
    const [sx, sy] = toPx(460, 26);
    const phase = state.reducedMotion ? 0 : ts * 0.00028;

    // Astrolabe construction rings around the clock dial
    ctx.save();
    ctx.strokeStyle = "rgba(107,76,34,0.16)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 2; i += 1) {
      const r = (92 + i * 44) * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, r, phase + i * 1.1, phase + i * 1.1 + Math.PI * 1.35);
      ctx.stroke();
    }

    // Subtle beacon halo around spire finial
    const pulse = state.reducedMotion ? 0.35 : 0.28 + 0.16 * Math.sin(ts * 0.0022);
    const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, 28 * scale);
    grad.addColorStop(0, `rgba(23,97,82,${pulse.toFixed(3)})`);
    grad.addColorStop(1, "rgba(23,97,82,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, 28 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Active node beacon ring
    const item = ITEMS[state.selected];
    if (item && (!mobileQuery || !mobileQuery.matches)) {
      const [nx, ny] = toPx(item.x, item.y);
      const ringR = (11 + (state.reducedMotion ? 0 : 3 * Math.sin(ts * 0.003))) * scale;
      ctx.strokeStyle = item.state === "gap" ? "rgba(122,71,18,0.42)" : "rgba(23,97,82,0.45)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(nx, ny, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function updateMotionLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (!shouldAnimate()) {
      drawSky(0);
      return;
    }
    const tick = (ts) => {
      if (!shouldAnimate()) {
        rafId = 0;
        return;
      }
      drawSky(ts);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function selectNode(id) {
    if (!ITEMS[id]) return;
    state.selected = id;
    render();
    if (state.reducedMotion) drawSky(0);
  }

  nodes.forEach((g, idx) => {
    const id = g.getAttribute("data-obs-node");
    g.addEventListener("click", () => selectNode(id));
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectNode(id);
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        const next = nodes[(idx + 1) % nodes.length];
        next.focus();
        selectNode(next.getAttribute("data-obs-node"));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        const prev = nodes[(idx - 1 + nodes.length) % nodes.length];
        prev.focus();
        selectNode(prev.getAttribute("data-obs-node"));
      }
    });
  });

  mobileBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectNode(btn.getAttribute("data-obs-mobile-node")));
  });

  filterBtns.forEach((b) => {
    b.addEventListener("click", () => {
      state.filter = b.getAttribute("data-obs-filter");
      if (state.filter !== "all" && ITEMS[state.selected].state !== state.filter) {
        state.selected = state.filter === "gap" ? "muse-kit" : "t-b1";
      }
      render();
      if (state.reducedMotion) drawSky(0);
    });
  });

  if (motionBtn) {
    motionBtn.addEventListener("click", () => {
      state.reducedMotion = !state.reducedMotion;
      render();
      updateMotionLoop();
    });
  }

  if (motionQuery && typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", (e) => {
      state.reducedMotion = e.matches;
      render();
      updateMotionLoop();
    });
  }

  if (mobileQuery && typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", () => {
      syncViewportBox();
      drawSky(0);
    });
  }

  if (forcedColorsQuery && typeof forcedColorsQuery.addEventListener === "function") {
    forcedColorsQuery.addEventListener("change", () => {
      updateMotionLoop();
    });
  }

  window.addEventListener("resize", () => {
    syncViewportBox();
    drawSky(0);
  });

  syncViewportBox();
  render();
  updateMotionLoop();
})();
