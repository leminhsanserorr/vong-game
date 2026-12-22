/* Vọng – Bên kia mặt nước · MINSON STUDIO
 * Client-side interactivity (works on https://, http://, and file:///)
 */
(function () {
  "use strict";

  // 1. Sync secondary download buttons with the Hero VONG_BTN marker link
  function syncDownloadLinks() {
    var primary = document.querySelector("#heroDownloadSlot a");
    if (!primary) return;
    var href = primary.getAttribute("href");
    var fileName = primary.getAttribute("download") || "";
    if (!fileName && href) {
      var clean = href.split("?")[0].split("#")[0];
      fileName = clean.substring(clean.lastIndexOf("/") + 1);
    }
    var label = primary.textContent.trim();
    var synced = document.querySelectorAll("[data-sync-download]");
    for (var i = 0; i < synced.length; i++) {
      synced[i].setAttribute("href", href);
      if (fileName) {
        synced[i].setAttribute("download", fileName);
      } else {
        synced[i].setAttribute("download", "");
      }
      if (synced[i].hasAttribute("data-sync-label")) {
        synced[i].textContent = label;
      }
    }
    var badge = document.querySelector("#heroVersionBadge");
    if (badge) {
      var ver = badge.textContent.trim();
      var verTargets = document.querySelectorAll("[data-sync-version]");
      for (var j = 0; j < verTargets.length; j++) {
        verTargets[j].textContent = ver;
      }
    }
  }

  // 1b. Detect iOS or Android in-app browsers (Zalo/Facebook/Messenger/TikTok) where APK downloads fail
  function initMobileDownloadHint() {
    var box = document.getElementById("mobileDownloadHint");
    if (!box) return;
    var ua = navigator.userAgent || "";
    var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    var isInApp = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|TikTok|BytedanceWebview|MicroMessenger|\bwv\b/i.test(ua);

    if (isIOS) {
      box.hidden = false;
      box.innerHTML =
        "<strong>Lưu ý cho iPhone / iPad (iOS):</strong> Tệp cài đặt <code>.apk</code> chỉ dùng cho điện thoại <strong>Android 7.0 trở lên</strong> nên Safari/iOS sẽ báo định dạng tệp không được hỗ trợ. Bạn có thể gửi đường dẫn này cho máy Android để tải và chơi thử nhé!";
      return;
    }

    if (isAndroid && isInApp) {
      var pageUrl = window.location.href;
      var intentUrl = "intent://" + window.location.host + window.location.pathname + window.location.search + "#Intent;scheme=https;package=com.android.chrome;end";
      box.hidden = false;
      box.innerHTML =
        "<strong>Bạn đang mở bằng trình duyệt trong ứng dụng (Zalo / Facebook / Messenger).</strong> Các ứng dụng này thường chặn tải tệp <code>.apk</code> và báo <em>“định dạng tệp không được hỗ trợ”</em>." +
        '<div class="dl-alert-actions">' +
        '<a class="btn btn-gold btn-sm" href="' + intentUrl + '">Mở bằng Chrome để tải</a>' +
        '<button class="btn btn-secondary btn-sm" type="button" id="copyPageUrlBtn">Sao chép link trang</button>' +
        "</div>";
      var copyPageBtn = document.getElementById("copyPageUrlBtn");
      if (copyPageBtn) {
        copyPageBtn.addEventListener("click", function () {
          var done = function () {
            copyPageBtn.textContent = "✓ Đã sao chép link";
            window.setTimeout(function () { copyPageBtn.textContent = "Sao chép link trang"; }, 2200);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(pageUrl).then(done, function () { fallbackCopy(pageUrl); done(); });
          } else {
            fallbackCopy(pageUrl);
            done();
          }
        });
      }
    }
  }

  // 2. Sticky header shadow + Mobile drawer
  function initNavigation() {
    var header = document.querySelector(".site-header");
    var toggle = document.getElementById("navToggle");
    var drawer = document.getElementById("mobileDrawer");

    function onScroll() {
      if (header) header.classList.toggle("scrolled", window.scrollY > 18);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && drawer) {
      toggle.addEventListener("click", function () {
        var isOpen = drawer.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
      var links = drawer.querySelectorAll("a");
      for (var i = 0; i < links.length; i++) {
        links[i].addEventListener("click", function () {
          drawer.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      }
    }
  }

  // 3. Subtle hero twilight canvas (moon haze & lantern embers)
  function initHeroCanvas() {
    var canvas = document.getElementById("heroCanvas");
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var ctx = canvas.getContext("2d");
    var width = 0, height = 0, dpr = 1;
    var particles = [];
    var rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(320, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seedParticles() {
      particles = [];
      var count = Math.min(34, Math.max(16, Math.floor(width / 40)));
      for (var i = 0; i < count; i++) {
        var isCyan = i % 5 === 0;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 2 + 0.9,
          vy: -(Math.random() * 0.28 + 0.1),
          vx: (Math.random() - 0.5) * 0.22,
          alpha: Math.random() * 0.45 + 0.18,
          phase: Math.random() * Math.PI * 2,
          color: isCyan ? "105, 255, 237" : (i % 3 === 0 ? "255, 118, 92" : "255, 214, 130")
        });
      }
    }

    var t = 0;
    function draw() {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Soft twilight moon glow top-right
      var gx = width * 0.78, gy = height * 0.24;
      var rad = Math.min(width, 900) * 0.34;
      var grad = ctx.createRadialGradient(gx, gy, rad * 0.06, gx, gy, rad);
      grad.addColorStop(0, "rgba(255, 224, 152, 0.11)");
      grad.addColorStop(0.5, "rgba(255, 140, 102, 0.045)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();

      // Subtle rising embers
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx + Math.sin(t + p.phase) * 0.08;
        p.y += p.vy;
        if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        var a = p.alpha * (0.7 + 0.3 * Math.sin(t * 2 + p.phase));
        ctx.fillStyle = "rgba(" + p.color + "," + a.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(draw);
    }

    resize();
    seedParticles();
    draw();
    window.addEventListener("resize", function () { resize(); seedParticles(); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }

  // 4. Scroll reveal observer
  function initReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < nodes.length; i++) nodes[i].classList.add("visible");
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("visible");
          io.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.12 });
    for (var j = 0; j < nodes.length; j++) io.observe(nodes[j]);
  }

  // 5. Hero interactive showcase switcher
  function initHeroShowcase() {
    var mainImg = document.getElementById("heroMainImg");
    var caption = document.getElementById("heroCaption");
    var zoomBtn = document.getElementById("heroZoomBtn");
    var thumbs = document.querySelectorAll(".thumb-btn");
    if (!mainImg || !thumbs.length) return;

    function activate(btn) {
      for (var i = 0; i < thumbs.length; i++) {
        thumbs[i].classList.remove("active");
        thumbs[i].setAttribute("aria-pressed", "false");
      }
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      var src = btn.getAttribute("data-src");
      var cap = btn.getAttribute("data-cap") || "";
      mainImg.style.opacity = "0.25";
      window.setTimeout(function () {
        mainImg.src = src;
        mainImg.alt = cap;
        if (caption) caption.textContent = cap;
        mainImg.style.opacity = "1";
      }, 110);
    }

    for (var i = 0; i < thumbs.length; i++) {
      thumbs[i].addEventListener("click", function () { activate(this); });
    }
    if (zoomBtn) {
      zoomBtn.addEventListener("click", function () {
        openLightboxBySrc(mainImg.getAttribute("src"), caption ? caption.textContent : mainImg.alt);
      });
    }
  }

  // 6. Interactive Weapon Armory (exact data from Combat.java, Panels.java, Shop.java)
  var WEAPONS = [
    {
      index: "VŨ KHÍ 01 / 05",
      name: "Hồng Nguyệt",
      ult: "Nhất Niệm Đoạn Nguyệt",
      quote: "“Một đường cắt trăng — Đoạn Nguyệt!”",
      unlock: "Miễn phí ngay từ đầu",
      paid: false,
      vip: "CƠ BẢN",
      trait: "Phản chuẩn khắc ấn, chém kết nổ ấn và hồi Phản.",
      perk: "Chuỗi kiếm 4 nhịp linh hoạt • Dễ làm quen, rất mạnh khi phản đòn đúng nhịp.",
      img: "assets/weapon-0.png",
      accent: "#ff5668",
      glow: "rgba(231, 86, 96, 0.36)",
      stats: [2, 4, 3, 3]
    },
    {
      index: "VŨ KHÍ 02 / 05",
      name: "Song Ảnh",
      ult: "Vạn Ảnh Liên Hoa",
      quote: "“Đếm kịp bóng ta không? — Liên Hoa!”",
      unlock: "Mở miễn phí: Hạ Boss 1 Trống Đồng",
      paid: false,
      vip: "MỞ TRONG GAME",
      trait: "Chém đan chéo siêu tốc, nhát thứ sáu hồi Lướt.",
      perk: "Chuỗi song đao 6 nhịp áp sát liên hoàn • Đánh bay nhịp tấn công của quái nhỏ.",
      img: "assets/weapon-1.png",
      accent: "#b78cff",
      glow: "rgba(179, 155, 216, 0.36)",
      stats: [3, 5, 3, 2]
    },
    {
      index: "VŨ KHÍ 03 / 05",
      name: "Thiên Trụ",
      ult: "Thiên Băng",
      quote: "“Đất nứt trời nghiêng — Thiên Băng!”",
      unlock: "Hạ Boss 2 Nhện Đèn miễn phí • Hoặc mở sớm 9.000đ",
      paid: true,
      vip: "VIP I • LÔI ĐÌNH",
      trait: "Giáng búa phá khiên siêu giáp, phóng sóng lôi chấn.",
      perk: "Nếu mở sớm tại Bảo Các: Sẵn Cấp 2 + vệt lôi vàng khi chạy • Rèn Cấp 3 chỉ 6 Ngọc Rèn.",
      img: "assets/weapon-2.png",
      accent: "#ffba55",
      glow: "rgba(229, 165, 83, 0.36)",
      stats: [5, 3, 4, 5]
    },
    {
      index: "VŨ KHÍ 04 / 05",
      name: "Liên Tinh",
      ult: "Tinh Tú Giáng Lâm",
      quote: "“Ngàn sao giáng thế — Giáng Lâm!”",
      unlock: "Bảo Các 19.000đ • Có thử Free tại Phòng tập",
      paid: true,
      vip: "VIP II • NGÂN HÀ",
      trait: "Bắn tầm trung khắc 3 Tinh Ấn nổ lan, mũi cuối xuyên mục tiêu.",
      perk: "Sẵn Cấp 2 + vệt sao băng, nhảy & lướt Ngân Hà • Rèn Cấp 3 chỉ 6 Ngọc Rèn.",
      img: "assets/weapon-3.png",
      accent: "#69ffed",
      glow: "rgba(105, 255, 237, 0.3)",
      stats: [3, 3, 5, 2]
    },
    {
      index: "VŨ KHÍ 05 / 05",
      name: "Hắc Liêm",
      ult: "Nhật Thực",
      quote: "“Tắt hết đèn đi — Nhật Thực!”",
      unlock: "Bảo Các 29.000đ • Có thử Free tại Phòng tập",
      paid: true,
      vip: "VIP III • NHẬT THỰC",
      trait: "Xoáy liềm nổ Vực Ấn, chém tan đạn & Hút Hồn hồi tim.",
      perk: "Sẵn Cấp 2 + vệt trăng tím, nhảy & lướt Nhật Thực • Gom quái & kiểm soát sân cực mạnh.",
      img: "assets/weapon-4.png",
      accent: "#c985ff",
      glow: "rgba(195, 118, 255, 0.34)",
      stats: [5, 4, 5, 5]
    }
  ];

  var STAT_LABELS = ["Sát thương", "Tốc độ", "Tầm đánh", "Phá thế"];

  function initArmory() {
    var tabs = document.querySelectorAll(".wpn-tab");
    var panel = document.getElementById("armoryPanel");
    var stage = document.getElementById("armoryStage");
    var img = document.getElementById("wpnImg");
    var idxEl = document.getElementById("wpnIndex");
    var vipEl = document.getElementById("wpnVip");
    var nameEl = document.getElementById("wpnName");
    var ultEl = document.getElementById("wpnUlt");
    var quoteEl = document.getElementById("wpnQuote");
    var unlockEl = document.getElementById("wpnUnlock");
    var traitEl = document.getElementById("wpnTrait");
    var perkEl = document.getElementById("wpnPerk");
    var statsBox = document.getElementById("wpnStats");
    if (!tabs.length || !panel) return;

    function renderWeapon(i) {
      var w = WEAPONS[i] || WEAPONS[0];
      for (var t = 0; t < tabs.length; t++) {
        var active = t === i;
        tabs[t].classList.toggle("active", active);
        tabs[t].setAttribute("aria-selected", String(active));
      }
      panel.style.setProperty("--wpn-accent", w.accent);
      panel.style.setProperty("--wpn-glow", w.glow);
      if (stage) stage.style.setProperty("--wpn-glow", w.glow);
      if (img) {
        img.style.opacity = "0.2";
        window.setTimeout(function () {
          img.src = w.img;
          img.alt = "Vũ khí " + w.name;
          img.style.opacity = "1";
        }, 90);
      }
      if (idxEl) idxEl.textContent = w.index;
      if (vipEl) vipEl.textContent = w.vip;
      if (nameEl) nameEl.textContent = w.name;
      if (ultEl) ultEl.textContent = "Tuyệt kỹ: " + w.ult;
      if (quoteEl) quoteEl.textContent = w.quote;
      if (unlockEl) {
        unlockEl.textContent = w.unlock;
        unlockEl.classList.toggle("paid", w.paid);
      }
      if (traitEl) traitEl.textContent = w.trait;
      if (perkEl) perkEl.textContent = w.perk;
      if (statsBox) {
        var html = "";
        for (var s = 0; s < STAT_LABELS.length; s++) {
          var val = w.stats[s];
          html += '<div class="stat-row"><div class="stat-row-top"><span>' + STAT_LABELS[s] + '</span><span>' + val + '/5</span></div><div class="stat-pips">';
          for (var p = 1; p <= 5; p++) {
            html += '<span class="stat-pip' + (p <= val ? " filled" : "") + '"></span>';
          }
          html += "</div></div>";
        }
        statsBox.innerHTML = html;
      }
    }

    for (var k = 0; k < tabs.length; k++) {
      (function (idx) {
        tabs[idx].addEventListener("click", function () { renderWeapon(idx); });
      })(k);
    }
    renderWeapon(0);
  }

  // 7. Shop category filter
  function initShopFilters() {
    var btns = document.querySelectorAll(".filter-btn");
    var cards = document.querySelectorAll(".sku-card");
    if (!btns.length || !cards.length) return;

    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var filter = this.getAttribute("data-filter");
        for (var j = 0; j < btns.length; j++) {
          var on = btns[j] === this;
          btns[j].classList.toggle("active", on);
          btns[j].setAttribute("aria-pressed", String(on));
        }
        for (var c = 0; c < cards.length; c++) {
          var cat = cards[c].getAttribute("data-category");
          var show = filter === "all" || cat === filter;
          cards[c].classList.toggle("hidden", !show);
        }
      });
    }
  }

  // 8. Lightbox gallery viewer
  var lbItems = [];
  var lbIndex = 0;

  function openLightbox(idx) {
    var box = document.getElementById("lightbox");
    var img = document.getElementById("lbImg");
    var cap = document.getElementById("lbCaption");
    if (!box || !img || !lbItems.length) return;
    lbIndex = (idx + lbItems.length) % lbItems.length;
    img.src = lbItems[lbIndex].src;
    img.alt = lbItems[lbIndex].cap;
    if (cap) cap.textContent = lbItems[lbIndex].cap;
    box.classList.add("open");
    document.body.classList.add("no-scroll");
  }

  function openLightboxBySrc(src, caption) {
    for (var i = 0; i < lbItems.length; i++) {
      if (lbItems[i].src === src) { openLightbox(i); return; }
    }
    lbItems.push({ src: src, cap: caption || "" });
    openLightbox(lbItems.length - 1);
  }

  function closeLightbox() {
    var box = document.getElementById("lightbox");
    if (!box) return;
    box.classList.remove("open");
    document.body.classList.remove("no-scroll");
  }

  function initLightbox() {
    var triggers = document.querySelectorAll("[data-lightbox]");
    for (var i = 0; i < triggers.length; i++) {
      var el = triggers[i];
      var src = el.getAttribute("data-src") || (el.querySelector("img") && el.querySelector("img").getAttribute("src"));
      var cap = el.getAttribute("data-cap") || (el.querySelector("figcaption") && el.querySelector("figcaption").textContent.trim()) || (el.querySelector("img") && el.querySelector("img").alt) || "";
      if (!src) continue;
      (function (itemIdx) {
        el.addEventListener("click", function () { openLightbox(itemIdx); });
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(itemIdx); }
        });
      })(lbItems.length);
      lbItems.push({ src: src, cap: cap });
    }

    var box = document.getElementById("lightbox");
    var closeBtn = document.getElementById("lbClose");
    var prevBtn = document.getElementById("lbPrev");
    var nextBtn = document.getElementById("lbNext");
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", function () { openLightbox(lbIndex - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { openLightbox(lbIndex + 1); });
    if (box) {
      box.addEventListener("click", function (e) {
        if (e.target === box) closeLightbox();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (!box || !box.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") openLightbox(lbIndex - 1);
      else if (e.key === "ArrowRight") openLightbox(lbIndex + 1);
    });
  }

  // 9. Pure-JS SHA-256 fallback (FIPS 180-4) for file:/// contexts without SubtleCrypto
  var K256 = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];

  function sha256Pure(bytes) {
    var h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    var h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    var len = bytes.length;
    var bitLenHi = Math.floor((len * 8) / 0x100000000);
    var bitLenLo = (len * 8) >>> 0;
    var padLen = ((len + 9 + 63) & ~63);
    var padded = new Uint8Array(padLen);
    padded.set(bytes);
    padded[len] = 0x80;
    padded[padLen - 8] = (bitLenHi >>> 24) & 255;
    padded[padLen - 7] = (bitLenHi >>> 16) & 255;
    padded[padLen - 6] = (bitLenHi >>> 8) & 255;
    padded[padLen - 5] = bitLenHi & 255;
    padded[padLen - 4] = (bitLenLo >>> 24) & 255;
    padded[padLen - 3] = (bitLenLo >>> 16) & 255;
    padded[padLen - 2] = (bitLenLo >>> 8) & 255;
    padded[padLen - 1] = bitLenLo & 255;

    var w = new Int32Array(64);
    for (var offset = 0; offset < padLen; offset += 64) {
      for (var i = 0; i < 16; i++) {
        var idx = offset + i * 4;
        w[i] = (padded[idx] << 24) | (padded[idx + 1] << 16) | (padded[idx + 2] << 8) | padded[idx + 3];
      }
      for (var j = 16; j < 64; j++) {
        var x = w[j - 15], y = w[j - 2];
        var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        var s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (var k = 0; k < 64; k++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ ((~e) & g);
        var temp1 = (h + S1 + ch + K256[k] + w[k]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }
    var out = [h0, h1, h2, h3, h4, h5, h6, h7];
    var hex = "";
    for (var m = 0; m < out.length; m++) {
      hex += ((out[m] >>> 0).toString(16)).padStart(8, "0");
    }
    return hex.toUpperCase();
  }

  function bufferToHex(buf) {
    var view = new Uint8Array(buf);
    var hex = "";
    for (var i = 0; i < view.length; i++) {
      hex += view[i].toString(16).padStart(2, "0");
    }
    return hex.toUpperCase();
  }

  function computeSha256(arrayBuffer) {
    if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
      return window.crypto.subtle.digest("SHA-256", arrayBuffer).then(bufferToHex, function () {
        return sha256Pure(new Uint8Array(arrayBuffer));
      });
    }
    return Promise.resolve(sha256Pure(new Uint8Array(arrayBuffer)));
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  function initCopyEmail() {
    var emailEl = document.getElementById("officialEmail");
    var copyBtn = document.getElementById("copyEmailBtn");
    if (!emailEl || !copyBtn) return;
    copyBtn.addEventListener("click", function () {
      var email = emailEl.textContent.trim();
      var done = function () {
        var prev = copyBtn.textContent;
        copyBtn.textContent = "✓ Đã sao chép email";
        window.setTimeout(function () { copyBtn.textContent = prev; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { fallbackCopy(email); done(); });
      } else {
        fallbackCopy(email);
        done();
      }
    });
  }

  function initShaVerifier() {
    var expectedEl = document.getElementById("officialSha");
    var copyBtn = document.getElementById("copyShaBtn");
    var dropZone = document.getElementById("apkDropZone");
    var fileInput = document.getElementById("apkFileInput");
    var resultEl = document.getElementById("verifyResult");
    if (!expectedEl) return;

    function getExpected() {
      return expectedEl.textContent.replace(/\s+/g, "").toUpperCase();
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var sha = getExpected();
        var done = function () {
          var prev = copyBtn.textContent;
          copyBtn.textContent = "✓ Đã sao chép SHA-256";
          window.setTimeout(function () { copyBtn.textContent = prev; }, 2000);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(sha).then(done, function () { fallbackCopy(sha); done(); });
        } else {
          fallbackCopy(sha);
          done();
        }
      });
    }

    function fallbackCopy(text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }

    function showResult(kind, htmlMsg) {
      if (!resultEl) return;
      resultEl.className = "verify-result show " + kind;
      resultEl.innerHTML = htmlMsg;
    }

    function handleFile(file) {
      if (!file) return;
      showResult("loading", "Đang tính toán mã SHA-256 cục bộ cho <strong>" + escapeHtml(file.name) + "</strong>…");
      var reader = new FileReader();
      reader.onload = function (ev) {
        computeSha256(ev.target.result).then(function (hash) {
          var expected = getExpected();
          if (hash === expected) {
            showResult(
              "ok",
              "<strong>✓ KHỚP 100% — Tệp APK chính chủ MINSON STUDIO!</strong><br>Tệp chưa bị chỉnh sửa, an toàn để cài đặt." +
              '<span class="verify-hash">SHA-256: ' + hash + "</span>"
            );
          } else {
            showResult(
              "bad",
              "<strong>⚠ CẢNH BÁO: Mã SHA-256 không khớp!</strong><br>Tệp có thể bị lỗi khi tải, khác phiên bản, hoặc đã bị chỉnh sửa. Vui lòng không cài đặt và tải lại từ trang chính thức." +
              '<span class="verify-hash">Tệp của bạn: ' + hash + "<br>Chính thức:   " + expected + "</span>"
            );
          }
        }).catch(function () {
          showResult("bad", "Không thể đọc tệp trên trình duyệt này. Bạn có thể so sánh thủ công với <code>SHA256SUMS.txt</code>.");
        });
      };
      reader.onerror = function () {
        showResult("bad", "Đã xảy ra lỗi khi đọc tệp cục bộ.");
      };
      reader.readAsArrayBuffer(file);
    }

    function escapeHtml(s) {
      return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    if (fileInput) {
      fileInput.addEventListener("change", function () {
        if (this.files && this.files[0]) handleFile(this.files[0]);
      });
    }
    if (dropZone) {
      ["dragenter", "dragover"].forEach(function (evName) {
        dropZone.addEventListener(evName, function (e) {
          e.preventDefault(); e.stopPropagation();
          dropZone.classList.add("dragover");
        });
      });
      ["dragleave", "drop"].forEach(function (evName) {
        dropZone.addEventListener(evName, function (e) {
          e.preventDefault(); e.stopPropagation();
          dropZone.classList.remove("dragover");
        });
      });
      dropZone.addEventListener("drop", function (e) {
        var dt = e.dataTransfer;
        if (dt && dt.files && dt.files[0]) handleFile(dt.files[0]);
      });
    }
  }

  // Boot
  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", function () {
      syncDownloadLinks();
      initMobileDownloadHint();
      initNavigation();
      initHeroCanvas();
      initReveal();
      initHeroShowcase();
      initArmory();
      initShopFilters();
      initLightbox();
      initShaVerifier();
      initCopyEmail();
    });
  }

  // Expose pure helper for automated Node verification only
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { sha256Pure: sha256Pure };
  }
})();
