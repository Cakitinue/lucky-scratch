(() => {
  "use strict";

  const FALLBACK_CARDS = [
    {
      title: "第一份小惊喜",
      code: "12-6-2742",
      location: "贤信副食自选隔壁",
      note: "妈妈的快乐，正在派送中"
    },
    {
      title: "第二份小惊喜",
      code: "708396",
      location: "韵达快递超市2区",
      note: "另一份快乐，也马上到家"
    }
  ];

  const COVER_THEMES = [
    {
      start: "#fceab0",
      middle: "#f9df96",
      end: "#f3cd7a",
      stripe: "#fff7df",
      ink: "#8e4050",
      halo: "#fffaf0",
      header: "#914656",
      sub: "#8d4453",
      border: "rgba(255, 253, 242, .82)",
      doodles: [
        { type: "flower", color: "rgba(255, 252, 240, .66)", center: "rgba(208, 115, 138, .55)" },
        { type: "heart", color: "rgba(255, 251, 238, .68)" },
        { type: "sparkle", color: "rgba(255, 253, 243, .92)" },
        { type: "heart", color: "rgba(190, 86, 113, .36)" }
      ]
    },
    {
      start: "#f8dce4",
      middle: "#f4c5d3",
      end: "#f0adc0",
      stripe: "#fff3f6",
      ink: "#874052",
      halo: "#fff9f4",
      header: "#884253",
      sub: "#884253",
      border: "rgba(255, 250, 244, .84)",
      doodles: [
        { type: "flower", color: "rgba(255, 249, 238, .68)", center: "rgba(198, 92, 116, .5)" },
        { type: "heart", color: "rgba(255, 249, 238, .64)" },
        { type: "sparkle", color: "rgba(255, 252, 244, .95)" },
        { type: "flower", color: "rgba(255, 239, 192, .76)", center: "rgba(180, 82, 104, .35)" }
      ]
    }
  ];

  const BIRTHDAY_COPY = {
    kicker: "HAPPY BIRTHDAY, MOM",
    title: "妈妈生日快乐",
    copyParts: ["愿您被岁月温柔以待，", "天天都有好心情"],
    sectionTitle: "给妈妈的两份小惊喜",
    footerScript: "Happy Birthday, Mom",
    footerWish: "愿妈妈平安、健康，永远被爱包围",
    progress: "两个快递取件码都找到啦，妈妈生日快乐！",
    prizeLabel: "快递取件码",
    cardHint: "取件码出现啦",
    pageTitle: "妈妈生日快乐",
    description: "妈妈生日快乐！这里藏着两份给妈妈的小惊喜。",
    ogTitle: "妈妈生日快乐",
    ogDescription: "给妈妈准备了两份小惊喜，刮开卡片看看取件码吧。",
    favicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='88'%3E%F0%9F%8E%82%3C/text%3E%3C/svg%3E"
  };

  const SCRATCH_CARD_TITLES = ["第一张刮刮卡", "第二张刮刮卡"];
  const SCRATCH_CARD_LABEL = "幸运号码";
  const SCRATCH_CARD_NOTE = "号码已找到";
  const SCRATCH_CARD_HINT = "号码出现啦";
  const TITLE_TILTS = [-3.2, 2.4, -2.2, 1.7, -1.8, 3, -2.6, 2.1];

  const CONFETTI_COLORS = ["#e98ea7", "#f1c961", "#fff0b5", "#f5b6c7", "#c9607c", "#fffaf0"];
  const FONT_STACK = '"KuaiLe", "YouYuan", "幼圆", "Microsoft YaHei", sans-serif';
  const TAU = Math.PI * 2;
  const REVEAL_THRESHOLD = 0.30;

  const cardElements = Array.from(document.querySelectorAll(".gift-card"));
  const confettiLayer = document.getElementById("confettiLayer");
  const toast = document.getElementById("toast");
  const progressEl = document.getElementById("surprisesProgress");
  const heroTitleEl = document.querySelector(".hero-title");
  const kickerEl = document.querySelector("[data-kicker]");
  const copyPartEls = Array.from(document.querySelectorAll("[data-copy-part]"));
  const sectionTitleEl = document.getElementById("surprises-title");
  const footerScriptEl = document.querySelector("[data-footer-script]");
  const footerWishEl = document.querySelector("[data-footer-wish]");
  const faviconEl = document.querySelector('link[rel="icon"]');
  const bgm = document.getElementById("bgm");
  const musicToggle = document.getElementById("musicToggle");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const configCards = getConfigCards();
  const cardsData = cardElements.map((_, index) => {
    const custom = configCards[index] || {};
    const fallback = FALLBACK_CARDS[index] || FALLBACK_CARDS[0];
    return {
      title: cleanText(custom.title) || fallback.title,
      code: cleanText(custom.code) || fallback.code,
      location: cleanText(custom.location) || fallback.location || "",
      note: cleanText(custom.note) || fallback.note
    };
  });

  let solvedCount = 0;
  let celebrating = false;

  function getConfigCards() {
    const config = window.BIRTHDAY_CONFIG;
    if (config && Array.isArray(config.cards)) {
      return config.cards;
    }
    return [];
  }

  function cleanText(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function padNumber(number) {
    return String(number).padStart(2, "0");
  }

  function roundedRectPath(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function mulberry32(seed) {
    let value = seed >>> 0;
    return () => {
      value += 0x6d2b79f5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // --------------------------------------------------------------------------
  //  封面绘制
  // --------------------------------------------------------------------------

  function drawHeart(ctx, x, y, size, color, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.38);
    ctx.bezierCurveTo(-size * 0.95, -size * 0.12, -size * 0.58, -size * 0.92, 0, -size * 0.28);
    ctx.bezierCurveTo(size * 0.58, -size * 0.92, size * 0.95, -size * 0.12, 0, size * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFlower(ctx, x, y, size, color, centerColor, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 5) * TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * size * 0.52, Math.sin(angle) * size * 0.52, size * 0.34, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.27, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(ctx, x, y, size, color, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    const waist = size * 0.25;
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(waist * 0.45, -waist * 0.45, size, 0);
    ctx.quadraticCurveTo(waist * 0.45, waist * 0.45, 0, size);
    ctx.quadraticCurveTo(-waist * 0.45, waist * 0.45, -size, 0);
    ctx.quadraticCurveTo(-waist * 0.45, -waist * 0.45, 0, -size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTrackedText(ctx, text, centerX, y, tracking, { fill, stroke = "", lineWidth = 0 } = {}) {
    const characters = Array.from(text);
    if (!characters.length) return;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const widths = characters.map((character) => ctx.measureText(character).width);
    const totalWidth = widths.reduce((sum, width) => sum + width, 0) + tracking * (characters.length - 1);
    const centers = [];
    let left = centerX - totalWidth / 2;
    widths.forEach((width) => {
      centers.push(left + width / 2);
      left += width + tracking;
    });

    if (stroke && lineWidth > 0) {
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      characters.forEach((character, index) => {
        ctx.strokeText(character, centers[index], y);
      });
    }

    if (fill) {
      ctx.fillStyle = fill;
      characters.forEach((character, index) => {
        ctx.fillText(character, centers[index], y);
      });
    }
    ctx.restore();
  }

  function drawCoverDoodles(ctx, width, height, theme, index) {
    const random = mulberry32(202601 + index * 977);
    const shapes = [];
    const unit = Math.min(width, height);

    const corners = [
      { x: 0.12, y: 0.27, kind: 0, size: 0.055, rotation: -0.2 },
      { x: 0.88, y: 0.23, kind: 1, size: 0.042, rotation: 0.28 },
      { x: 0.11, y: 0.75, kind: 1, size: 0.036, rotation: -0.35 },
      { x: 0.88, y: 0.77, kind: 0, size: 0.048, rotation: 0.2 },
      { x: 0.71, y: 0.14, kind: 2, size: 0.024, rotation: 0.1 },
      { x: 0.3, y: 0.86, kind: 2, size: 0.019, rotation: 0.4 }
    ];

    corners.forEach((shape) => shapes.push(shape));

    for (let count = 0; count < 16; count += 1) {
      const x = 0.06 + random() * 0.88;
      const y = 0.14 + random() * 0.72;
      const inTextArea = x > 0.22 && x < 0.78 && y > 0.18 && y < 0.76;
      if (inTextArea) continue;
      shapes.push({
        x,
        y,
        kind: Math.floor(random() * 3),
        size: 0.012 + random() * 0.021,
        rotation: random() * 1.2 - 0.6,
        alpha: 0.55 + random() * 0.35
      });
    }

    shapes.forEach((shape) => {
      const style = theme.doodles[shape.kind % theme.doodles.length];
      ctx.save();
      ctx.globalAlpha = shape.alpha || 0.82;
      const x = shape.x * width;
      const y = shape.y * height;
      const size = shape.size * unit;
      if (style.type === "heart") {
        drawHeart(ctx, x, y, size, style.color, shape.rotation || 0);
      } else if (style.type === "flower") {
        drawFlower(ctx, x, y, size, style.color, style.center, shape.rotation || 0);
      } else {
        drawSparkle(ctx, x, y, size, style.color, shape.rotation || 0);
      }
      ctx.restore();
    });
  }

  function drawCover(ctx, width, height, theme, index) {
    ctx.save();
    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, theme.start);
    gradient.addColorStop(0.56, theme.middle);
    gradient.addColorStop(1, theme.end);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 糖果纸一样的斜条纹
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-Math.PI / 7.5);
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = theme.stripe;
    const stripeGap = Math.max(22, width * 0.062);
    for (let x = -height * 2; x < width + height * 2; x += stripeGap) {
      ctx.fillRect(x, -height * 2.2, stripeGap * 0.34, height * 4.4);
    }
    ctx.restore();

    // 柔和的圆形光斑
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#fffdf4";
    ctx.beginPath();
    ctx.arc(width * 0.02, height * 0.02, height * 0.66, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(width * 1.02, height * 1.05, height * 0.74, 0, TAU);
    ctx.fill();
    ctx.restore();

    drawCoverDoodles(ctx, width, height, theme, index);

    // 内圈虚线，像一小块糖果纸
    ctx.save();
    const inset = Math.max(10, Math.min(14, width * 0.028));
    roundedRectPath(ctx, inset, inset, width - inset * 2, height - inset * 2, 13);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5.5]);
    ctx.stroke();
    ctx.restore();

    const headerSize = clamp(width * 0.022, 8, 10.5);
    ctx.font = `700 ${headerSize}px "Trebuchet MS", "Segoe UI", sans-serif`;
    drawTrackedText(ctx, `SCRATCH  ${padNumber(index + 1)}`, width / 2, height * 0.255, headerSize * 0.19, {
      fill: theme.header
    });

    const bigSize = clamp(Math.min(width * 0.095, height * 0.2), 26, 42);
    ctx.font = `400 ${bigSize}px ${FONT_STACK}`;
    drawTrackedText(ctx, "刮一刮", width / 2, height * 0.475, bigSize * 0.14, {
      fill: theme.ink,
      stroke: theme.halo,
      lineWidth: Math.max(2.5, bigSize * 0.115)
    });

    const subSize = clamp(width * 0.031, 10, 13.5);
    ctx.font = `400 ${subSize}px ${FONT_STACK}`;
    drawTrackedText(ctx, "轻轻刮开，揭晓幸运号码", width / 2, height * 0.655, subSize * 0.02, {
      fill: theme.sub
    });

    // 标题两侧的小星芒
    drawSparkle(ctx, width * 0.225, height * 0.47, clamp(width * 0.015, 5, 8), theme.halo, 0.18);
    drawSparkle(ctx, width * 0.775, height * 0.47, clamp(width * 0.015, 5, 8), theme.halo, -0.18);

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  //  刮刮卡
  // --------------------------------------------------------------------------

  function setupCard(card, index) {
    const item = cardsData[index] || FALLBACK_CARDS[0];
    const scratchWrap = card.querySelector(".scratch-wrap");
    const canvas = card.querySelector(".scratch-canvas");
    const prize = card.querySelector(".prize");
    const titleEl = card.querySelector("[data-card-title]");
    const labelEl = card.querySelector("[data-prize-label]");
    const codeEl = card.querySelector("[data-card-code]");
    const noteEl = card.querySelector("[data-card-note]");
    const tagEl = card.querySelector("[data-card-tag]");
    const hintEl = card.querySelector("[data-card-hint]");
    const scratchTitle = SCRATCH_CARD_TITLES[index] || "刮刮卡";

    if (!scratchWrap || !canvas || !prize) return;

    if (titleEl) {
      titleEl.textContent = scratchTitle;
      titleEl.title = scratchTitle;
    }
    if (labelEl) labelEl.textContent = SCRATCH_CARD_LABEL;
    if (codeEl) codeEl.textContent = item.code;
    if (noteEl) noteEl.textContent = SCRATCH_CARD_NOTE;
    if (tagEl) tagEl.textContent = "刮刮乐";
    if (hintEl) {
      const dot = document.createElement("span");
      dot.className = "card-hint__dot";
      dot.setAttribute("aria-hidden", "true");
      hintEl.replaceChildren(dot, document.createTextNode("按住轻轻刮开"));
    }

    const context = canvas.getContext("2d");
    if (!context || !context.getImageData) {
      card.classList.add("is-revealed");
      return;
    }

    canvas.setAttribute(
      "aria-label",
      `${scratchTitle}。用鼠标或手指刮开，也可以按回车键直接揭晓里面的号码。`
    );

    // 先不把答案暴露给读屏软件；刮开后再恢复。
    prize.setAttribute("inert", "");

    const sampler = document.createElement("canvas");
    sampler.width = 96;
    sampler.height = 60;
    const samplerContext = sampler.getContext("2d", { willReadFrequently: true });
    const theme = COVER_THEMES[index % COVER_THEMES.length];

    const state = {
      revealed: false,
      drawing: false,
      pointerId: null,
      lastPoint: null,
      cssWidth: 0,
      cssHeight: 0,
      dpr: 1,
      lastProgressCheck: 0,
      revealTimer: 0
    };

    function syncCanvas() {
      if (state.revealed) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width < 20 || height < 20) return;

      const dpr = clamp(window.devicePixelRatio || 1, 1, 2.5);
      const changed =
        Math.abs(width - state.cssWidth) > 1 ||
        Math.abs(height - state.cssHeight) > 1 ||
        Math.abs(dpr - state.dpr) > 0.01;

      if (!changed && card.classList.contains("is-ready")) return;

      state.cssWidth = width;
      state.cssHeight = height;
      state.dpr = dpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawCover(context, width, height, theme, index);
      card.classList.add("is-ready");
    }

    function currentPoint(event) {
      return {
        x: Number.isFinite(event.offsetX) ? event.offsetX : 0,
        y: Number.isFinite(event.offsetY) ? event.offsetY : 0
      };
    }

    function scratchLine(from, to) {
      const brush = clamp(state.cssWidth * 0.083, 20, 34);
      context.save();
      context.globalCompositeOperation = "destination-out";
      context.strokeStyle = "rgba(0,0,0,1)";
      context.fillStyle = "rgba(0,0,0,1)";
      context.lineCap = "round";
      context.lineJoin = "round";
      context.lineWidth = brush;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
      context.stroke();

      // 边缘加一点不规则的小缺口，更像真的手刮。
      for (let count = 0; count < 3; count += 1) {
        const angle = Math.random() * TAU;
        const offset = brush * (0.34 + Math.random() * 0.2);
        context.beginPath();
        context.arc(to.x + Math.cos(angle) * offset, to.y + Math.sin(angle) * offset, brush * 0.22, 0, TAU);
        context.fill();
      }
      context.restore();
    }

    function scratchPatch(point) {
      const brush = clamp(state.cssWidth * 0.083, 20, 34);
      context.save();
      context.globalCompositeOperation = "destination-out";
      context.fillStyle = "rgba(0,0,0,1)";
      context.beginPath();
      context.arc(point.x, point.y, brush * 0.52, 0, TAU);
      context.fill();
      context.restore();
    }

    function calculateProgress() {
      if (!samplerContext) return 0;
      samplerContext.clearRect(0, 0, sampler.width, sampler.height);
      samplerContext.drawImage(canvas, 0, 0, sampler.width, sampler.height);
      const pixels = samplerContext.getImageData(0, 0, sampler.width, sampler.height).data;
      let clearPixels = 0;
      for (let pixel = 3; pixel < pixels.length; pixel += 4) {
        if (pixels[pixel] < 48) clearPixels += 1;
      }
      return clearPixels / (sampler.width * sampler.height);
    }

    function maybeReveal(force = false) {
      if (state.revealed) return;
      const now = performance.now();
      if (!force && now - state.lastProgressCheck < 95) return;
      state.lastProgressCheck = now;
      if (calculateProgress() >= REVEAL_THRESHOLD) {
        revealCard();
      }
    }

    function revealCard() {
      if (state.revealed) return;
      state.revealed = true;
      state.drawing = false;
      scratchWrap.classList.remove("is-scratching");
      card.classList.add("is-revealed");
      prize.removeAttribute("inert");

      if (tagEl) tagEl.textContent = "找到啦";
      if (hintEl) {
        const dot = document.createElement("span");
        dot.className = "card-hint__dot";
        dot.setAttribute("aria-hidden", "true");
        hintEl.replaceChildren(dot, document.createTextNode(SCRATCH_CARD_HINT));
      }

      canvas.setAttribute("tabindex", "-1");
      canvas.setAttribute("aria-hidden", "true");
      canvas.blur();

      solvedCount += 1;
      updateProgress();
      const isFinalReveal = solvedCount === cardElements.length;
      playRevealSound(isFinalReveal);
      if (isFinalReveal) {
        enterBirthdayPhase();
      }
      showToast(
        isFinalReveal
          ? "两个快递取件码都找到啦，妈妈，生日快乐！"
          : `找到啦！${index === 0 ? "第一个" : "第二个"}幸运号码是 ${item.code}`
      );

      if (!prefersReducedMotion) {
        const rect = scratchWrap.getBoundingClientRect();
        burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, isFinalReveal ? 42 : 22);
      }
    }

    function stopDrawing(event) {
      if (!state.drawing) return;
      if (event && state.pointerId !== null && event.pointerId !== state.pointerId) return;
      state.drawing = false;
      state.lastPoint = null;
      scratchWrap.classList.remove("is-scratching");
      if (canvas.hasPointerCapture && event && canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      state.pointerId = null;
      maybeReveal(true);
    }

    canvas.addEventListener("pointerdown", (event) => {
      if (state.revealed) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (state.drawing) return;

      event.preventDefault();
      state.drawing = true;
      state.pointerId = event.pointerId;
      const point = currentPoint(event);
      state.lastPoint = point;
      scratchWrap.classList.add("is-scratching");
      scratchPatch(point);
      playScratchSound(0.75);

      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (error) {
        // 不支持指针捕获的浏览器仍然可以通过 pointerup 正常结束。
      }
    });

    canvas.addEventListener("pointermove", (event) => {
      if (!state.drawing || event.pointerId !== state.pointerId) return;
      event.preventDefault();

      const coalesced = typeof event.getCoalescedEvents === "function" ? event.getCoalescedEvents() : [];
      const events = coalesced.length ? coalesced : [event];
      events.forEach((pointerEvent) => {
        const point = currentPoint(pointerEvent);
        if (state.lastPoint) {
          scratchLine(state.lastPoint, point);
        } else {
          scratchPatch(point);
        }
        state.lastPoint = point;
      });
      playScratchSound(1);
      maybeReveal();
    });

    canvas.addEventListener("pointerup", stopDrawing);
    canvas.addEventListener("pointercancel", stopDrawing);
    canvas.addEventListener("lostpointercapture", () => {
      if (state.drawing) stopDrawing();
    });
    window.addEventListener("pointerup", stopDrawing);

    canvas.addEventListener("keydown", (event) => {
      if (state.revealed) return;
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        revealCard();
      }
    });

    canvas.addEventListener("dragstart", (event) => event.preventDefault());

    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(() => syncCanvas());
      observer.observe(scratchWrap);
    }
    window.addEventListener("resize", () => {
      window.clearTimeout(state.revealTimer);
      state.revealTimer = window.setTimeout(syncCanvas, 120);
    });

    requestAnimationFrame(syncCanvas);
  }

  // --------------------------------------------------------------------------
  //  两张都刮开后，切到生日阶段
  // --------------------------------------------------------------------------

  function renderTitle(text) {
    if (!heroTitleEl) return;
    const characters = Array.from(text);
    const spans = characters.map((character, index) => {
      const span = document.createElement("span");
      span.textContent = character;
      span.style.setProperty("--i", String(index));
      span.style.setProperty("--tilt", `${TITLE_TILTS[index % TITLE_TILTS.length]}deg`);
      return span;
    });
    heroTitleEl.replaceChildren(...spans);
    heroTitleEl.setAttribute("aria-label", text);
  }

  function setMetaContent(selector, content) {
    const element = document.querySelector(selector);
    if (element) element.setAttribute("content", content);
  }

  function enterBirthdayPhase() {
    if (celebrating) return;
    celebrating = true;

    if (kickerEl) kickerEl.textContent = BIRTHDAY_COPY.kicker;
    copyPartEls.forEach((element, index) => {
      element.textContent = BIRTHDAY_COPY.copyParts[index] || "";
    });
    if (sectionTitleEl) sectionTitleEl.textContent = BIRTHDAY_COPY.sectionTitle;
    if (footerScriptEl) footerScriptEl.textContent = BIRTHDAY_COPY.footerScript;
    if (footerWishEl) footerWishEl.textContent = BIRTHDAY_COPY.footerWish;

    cardElements.forEach((card, index) => {
      const item = cardsData[index] || FALLBACK_CARDS[0];
      const titleEl = card.querySelector("[data-card-title]");
      const labelEl = card.querySelector("[data-prize-label]");
      const locationEl = card.querySelector("[data-card-location]");
      const noteEl = card.querySelector("[data-card-note]");
      const hintEl = card.querySelector("[data-card-hint]");
      if (titleEl) {
        titleEl.textContent = item.title;
        titleEl.title = item.title;
      }
      if (labelEl) labelEl.textContent = BIRTHDAY_COPY.prizeLabel;
      if (locationEl) locationEl.textContent = item.location;
      if (noteEl) noteEl.textContent = item.note;
      if (hintEl) {
        const dot = document.createElement("span");
        dot.className = "card-hint__dot";
        dot.setAttribute("aria-hidden", "true");
        hintEl.replaceChildren(dot, document.createTextNode(BIRTHDAY_COPY.cardHint));
      }
    });

    document.title = BIRTHDAY_COPY.pageTitle;
    setMetaContent('meta[name="description"]', BIRTHDAY_COPY.description);
    setMetaContent('meta[property="og:title"]', BIRTHDAY_COPY.ogTitle);
    setMetaContent('meta[property="og:description"]', BIRTHDAY_COPY.ogDescription);
    if (faviconEl) faviconEl.setAttribute("href", BIRTHDAY_COPY.favicon);

    // 先换文案，再触发整页的生日入场动画。
    document.body.classList.add("is-celebrating");
    renderTitle(BIRTHDAY_COPY.title);

    // 两张都刮开后，一定回到最上面，让妈妈看到标题和祝福的变化。
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }, 420);
  }

  // --------------------------------------------------------------------------
  //  页面反馈
  // --------------------------------------------------------------------------

  function updateProgress() {
    if (!progressEl) return;
    if (solvedCount <= 0) {
      progressEl.textContent = "刮开卡片，揭晓幸运号码";
      progressEl.classList.remove("is-complete");
    } else if (solvedCount === 1) {
      progressEl.textContent = "找到一个幸运号码啦，还有一张卡片";
      progressEl.classList.remove("is-complete");
    } else {
      progressEl.textContent = BIRTHDAY_COPY.progress;
      progressEl.classList.add("is-complete");
    }
  }

  function showToast(message) {
    if (!toast) return;
    // 这是一个只给读屏软件播报的提示；页面里的卡片状态和进度文字也会同步变化。
    toast.textContent = message;
  }

  function burstConfetti(originX, originY, amount) {
    if (!confettiLayer) return;
    const width = window.innerWidth;
    const reach = width < 640 ? 140 : 290;

    for (let index = 0; index < amount; index += 1) {
      const piece = document.createElement("span");
      const glyphs = ["♥", "✦", "❀", "♥", "✦"];
      const angle = Math.random() * Math.PI - Math.PI;
      const distanceX = Math.max(-reach, Math.min(reach, Math.cos(angle) * reach * (0.35 + Math.random() * 0.75)));
      const distanceY = -35 + Math.random() * (width < 640 ? 210 : 280);
      const duration = 1.35 + Math.random() * 0.85;
      const delay = Math.random() * 0.12;
      const scale = 0.6 + Math.random() * 0.7;

      piece.className = "confetti-piece";
      piece.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      piece.style.left = `${originX}px`;
      piece.style.top = `${originY}px`;
      piece.style.setProperty("--dx", `${distanceX}px`);
      piece.style.setProperty("--dy", `${distanceY}px`);
      piece.style.setProperty("--rotation", `${Math.round(Math.random() * 460 - 230)}deg`);
      piece.style.setProperty("--duration", `${duration}s`);
      piece.style.setProperty("--delay", `${delay}s`);
      piece.style.setProperty("--scale", scale.toFixed(2));
      piece.style.setProperty("--piece-size", `${10 + Math.round(Math.random() * 12)}px`);
      piece.style.setProperty("--piece-color", CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]);

      piece.addEventListener("animationend", () => piece.remove(), { once: true });
      confettiLayer.appendChild(piece);
      window.setTimeout(() => piece.remove(), 3200);
    }
  }

  // --------------------------------------------------------------------------
  //  刮卡与揭晓音效
  // --------------------------------------------------------------------------

  let sfxContext = null;
  let sfxMasterGain = null;
  let sfxNoiseBuffer = null;
  let lastScratchSoundAt = 0;

  function ensureSoundContext() {
    if (sfxContext) {
      if (sfxContext.state !== "running") {
        try {
          const resuming = sfxContext.resume();
          if (resuming && typeof resuming.catch === "function") {
            resuming.catch(() => {});
          }
        } catch (error) {
          // 某些浏览器不允许在非手势中恢复，下一次手势会再试。
        }
      }
      return sfxContext;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    try {
      sfxContext = new AudioContextClass();
      sfxMasterGain = sfxContext.createGain();
      sfxMasterGain.gain.value = 0.75;
      sfxMasterGain.connect(sfxContext.destination);
    } catch (error) {
      sfxContext = null;
      sfxMasterGain = null;
      return null;
    }

    if (sfxContext.state !== "running") {
      try {
        const resuming = sfxContext.resume();
        if (resuming && typeof resuming.catch === "function") {
          resuming.catch(() => {});
        }
      } catch (error) {
        // 忽略：下一次用户手势会再次尝试恢复。
      }
    }
    return sfxContext;
  }

  function initSoundUnlock() {
    const unlock = () => {
      ensureSoundContext();
    };
    ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((type) => {
      window.addEventListener(type, unlock, { capture: true, passive: true });
    });
  }

  function getScratchNoiseBuffer(context) {
    if (sfxNoiseBuffer) return sfxNoiseBuffer;
    const length = Math.floor(context.sampleRate * 0.28);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      data[index] = Math.random() * 2 - 1;
    }
    sfxNoiseBuffer = buffer;
    return sfxNoiseBuffer;
  }

  function playScratchSound(intensity = 1) {
    const context = ensureSoundContext();
    if (!context || !sfxMasterGain) return;
    if (context.state !== "running") return;

    const nowMs = performance.now();
    if (nowMs - lastScratchSoundAt < 38) return;
    lastScratchSoundAt = nowMs;

    try {
      const now = context.currentTime;
      const source = context.createBufferSource();
      source.buffer = getScratchNoiseBuffer(context);
      source.playbackRate.value = 0.78 + Math.random() * 0.55;

      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1100 + Math.random() * 1600;
      filter.Q.value = 0.85;

      const gain = context.createGain();
      const peak = 0.06 + 0.04 * Math.max(0, Math.min(1, intensity));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(sfxMasterGain);
      source.start(now);
      source.stop(now + 0.085);
    } catch (error) {
      // 音效失败不影响刮卡。
    }
  }

  function playRevealSound(isFinal) {
    const context = ensureSoundContext();
    if (!context || !sfxMasterGain) return;

    const schedule = () => {
      try {
        const now = context.currentTime;
        const notes = isFinal ? [523.25, 659.25, 783.99, 1046.5, 1318.51] : [783.99, 1046.5];
        const step = isFinal ? 0.085 : 0.13;

        notes.forEach((frequency, index) => {
          const start = now + index * step;
          const duration = isFinal ? 0.52 : 0.4;
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = "triangle";
          oscillator.frequency.setValueAtTime(frequency, start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(isFinal ? 0.11 : 0.13, start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
          oscillator.connect(gain);
          gain.connect(sfxMasterGain);
          oscillator.start(start);
          oscillator.stop(start + duration + 0.02);
        });

        if (isFinal) {
          const sparkle = context.createOscillator();
          const sparkleGain = context.createGain();
          const start = now + 0.42;
          sparkle.type = "sine";
          sparkle.frequency.setValueAtTime(1567.98, start);
          sparkleGain.gain.setValueAtTime(0.0001, start);
          sparkleGain.gain.linearRampToValueAtTime(0.055, start + 0.02);
          sparkleGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
          sparkle.connect(sparkleGain);
          sparkleGain.connect(sfxMasterGain);
          sparkle.start(start);
          sparkle.stop(start + 0.52);
        }
      } catch (error) {
        // 音效失败不影响揭晓。
      }
    };

    if (context.state === "running") {
      schedule();
      return;
    }

    // 如果声音还没被浏览器允许，等用户手势把音频上下文恢复后再响。
    try {
      const resuming = context.resume();
      if (resuming && typeof resuming.then === "function") {
        resuming
          .then(() => {
            if (context.state === "running") schedule();
          })
          .catch(() => {});
      }
    } catch (error) {
      // 某些浏览器不允许此时恢复，忽略。
    }
  }

  // --------------------------------------------------------------------------
  //  背景音乐
  // --------------------------------------------------------------------------

  const audioGestureEvents = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
  let audioFallbackArmed = false;
  let audioStartPending = false;

  function setMusicButtonState(state) {
    if (!musicToggle) return;
    const playing = state === "playing";
    const waiting = state === "waiting";
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.classList.toggle("is-waiting", waiting);
    musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    const label = playing ? "暂停背景音乐" : "播放背景音乐";
    musicToggle.setAttribute("aria-label", label);
    musicToggle.title = label;
  }

  function disarmAudioFallback() {
    if (!audioFallbackArmed) return;
    audioFallbackArmed = false;
    audioGestureEvents.forEach((type) => {
      window.removeEventListener(type, handleFirstAudioGesture, true);
    });
  }

  function handleFirstAudioGesture(event) {
    if (!bgm || !bgm.paused) {
      disarmAudioFallback();
      return;
    }
    if (event.target && typeof event.target.closest === "function" && event.target.closest("#musicToggle")) {
      return;
    }
    startMusic();
  }

  function armAudioFallback() {
    if (!bgm || audioFallbackArmed) return;
    audioFallbackArmed = true;
    audioGestureEvents.forEach((type) => {
      window.addEventListener(type, handleFirstAudioGesture, { capture: true, passive: true });
    });
  }

  function startMusic() {
    if (!bgm) return Promise.resolve(false);

    if (!bgm.paused) {
      setMusicButtonState("playing");
      disarmAudioFallback();
      return Promise.resolve(true);
    }

    if (audioStartPending) return Promise.resolve(false);
    audioStartPending = true;

    let attempt;
    try {
      attempt = bgm.play();
    } catch (error) {
      audioStartPending = false;
      setMusicButtonState("waiting");
      armAudioFallback();
      return Promise.resolve(false);
    }

    if (!attempt || typeof attempt.then !== "function") {
      audioStartPending = false;
      const playing = !bgm.paused;
      setMusicButtonState(playing ? "playing" : "paused");
      if (playing) disarmAudioFallback();
      return Promise.resolve(playing);
    }

    return attempt
      .then(() => {
        audioStartPending = false;
        setMusicButtonState("playing");
        disarmAudioFallback();
        return true;
      })
      .catch(() => {
        audioStartPending = false;
        if (bgm.paused) {
          setMusicButtonState("waiting");
          armAudioFallback();
        }
        return false;
      });
  }

  function initMusic() {
    if (!bgm) return;
    bgm.volume = 0.55;

    bgm.addEventListener("playing", () => {
      setMusicButtonState("playing");
      disarmAudioFallback();
    });
    bgm.addEventListener("pause", () => {
      setMusicButtonState(audioFallbackArmed ? "waiting" : "paused");
    });
    bgm.addEventListener("error", () => {
      if (musicToggle) {
        musicToggle.classList.remove("is-playing", "is-waiting");
        musicToggle.setAttribute("aria-label", "背景音乐加载失败");
        musicToggle.title = "背景音乐加载失败";
      }
      disarmAudioFallback();
    });

    if (musicToggle) {
      musicToggle.addEventListener("click", () => {
        if (!bgm) return;
        if (bgm.paused) {
          startMusic();
        } else {
          bgm.pause();
        }
      });
    }

    setMusicButtonState("paused");
    armAudioFallback();
    startMusic();
  }

  // --------------------------------------------------------------------------
  //  启动
  // --------------------------------------------------------------------------

  async function boot() {
    if (!cardElements.length) return;

    if (document.fonts && document.fonts.load) {
      try {
        await Promise.all([
          document.fonts.ready,
          document.fonts.load('400 40px "KuaiLe"')
        ]);
      } catch (error) {
        // 字体加载失败时退回系统字体，刮刮卡仍然可以正常使用。
      }
    }

    cardElements.forEach((card, index) => setupCard(card, index));
  }

  initMusic();
  initSoundUnlock();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
