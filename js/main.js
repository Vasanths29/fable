/* ============================================================
   BEACON INDIA — concept redesign
   Dependency-free interactions
   ============================================================ */
(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById("preloader");
  const preloaderCount = document.getElementById("preloaderCount");
  {
    let n = 0;
    const tick = () => {
      n = Math.min(100, n + Math.ceil(Math.random() * 18));
      preloaderCount.textContent = n;
      if (n < 100) {
        setTimeout(tick, 60);
      } else {
        setTimeout(() => preloader.classList.add("is-done"), 250);
        setTimeout(() => preloader.remove(), 1400);
      }
    };
    if (prefersReducedMotion) {
      preloader.remove();
    } else {
      tick();
    }
  }

  /* ---------- Custom cursor ---------- */
  const cursor = document.getElementById("cursor");
  const cursorDot = document.getElementById("cursorDot");
  if (window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
    let mx = 0, my = 0, cx = 0, cy = 0;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorDot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });
    const follow = () => {
      cx += (mx - cx) * 0.14;
      cy += (my - cy) * 0.14;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(follow);
    };
    follow();
    document.querySelectorAll("[data-hover], a, button").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* ---------- Nav: hide on scroll down, progress bar ---------- */
  const nav = document.getElementById("nav");
  const progress = document.getElementById("scrollProgress");
  let lastY = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    if (y > 300 && y > lastY && !document.getElementById("mobileMenu").classList.contains("is-open")) {
      nav.classList.add("is-hidden");
    } else {
      nav.classList.remove("is-hidden");
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${(y / max) * 100}%`;
  }, { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById("burger");
  const mobileMenu = document.getElementById("mobileMenu");
  burger.addEventListener("click", () => {
    burger.classList.toggle("is-open");
    mobileMenu.classList.toggle("is-open");
    document.body.style.overflow = mobileMenu.classList.contains("is-open") ? "hidden" : "";
  });
  mobileMenu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      burger.classList.remove("is-open");
      mobileMenu.classList.remove("is-open");
      document.body.style.overflow = "";
    })
  );

  /* ---------- Scroll reveals ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -5% 0px" }
  );
  document.querySelectorAll(".reveal, .reveal-lines").forEach((el) => io.observe(el));

  /* ---------- Animated counters ---------- */
  const counterIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        counterIO.unobserve(entry.target);
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const dur = 1800;
        const t0 = performance.now();
        const fmt = (v) => v.toLocaleString("en-IN");
        const step = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = fmt(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
        };
        if (prefersReducedMotion) {
          el.textContent = fmt(target);
        } else {
          requestAnimationFrame(step);
        }
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll("[data-count]").forEach((el) => counterIO.observe(el));

  /* ---------- Testimonial slider ---------- */
  const slider = document.getElementById("quoteSlider");
  const quotes = slider.querySelectorAll(".quote");
  const dotsWrap = document.getElementById("quoteDots");
  let active = 0;
  let timer;
  quotes.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `Testimonial ${i + 1}`);
    if (i === 0) b.classList.add("is-active");
    b.addEventListener("click", () => {
      goTo(i);
      restart();
    });
    dotsWrap.appendChild(b);
  });
  const dots = dotsWrap.querySelectorAll("button");
  const goTo = (i) => {
    quotes[active].classList.remove("is-active");
    dots[active].classList.remove("is-active");
    active = i;
    quotes[active].classList.add("is-active");
    dots[active].classList.add("is-active");
  };
  const restart = () => {
    clearInterval(timer);
    if (!prefersReducedMotion) {
      timer = setInterval(() => goTo((active + 1) % quotes.length), 6000);
    }
  };
  restart();

  /* ---------- Card tilt ---------- */
  if (window.matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ---------- Hero canvas: rotating wireframe icosahedron + particles ---------- */
  const heroCanvas = document.getElementById("heroCanvas");
  if (heroCanvas && !prefersReducedMotion) {
    const ctx = heroCanvas.getContext("2d");
    let w, h, dpr;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = heroCanvas.clientWidth;
      h = heroCanvas.clientHeight;
      heroCanvas.width = w * dpr;
      heroCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Icosahedron vertices
    const phi = (1 + Math.sqrt(5)) / 2;
    const V = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ].map((v) => {
      const m = Math.hypot(...v);
      return v.map((c) => c / m);
    });
    const E = [];
    for (let i = 0; i < V.length; i++) {
      for (let j = i + 1; j < V.length; j++) {
        const d = Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]);
        if (d < 1.2) E.push([i, j]);
      }
    }

    // Drifting particles
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.0004,
      vy: (Math.random() - 0.5) * 0.0004,
    }));

    let t = 0;
    let mouseX = 0.5;
    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX / window.innerWidth;
    });

    const rotate = ([x, y, z], ax, ay) => {
      let c = Math.cos(ax), s = Math.sin(ax);
      [y, z] = [y * c - z * s, y * s + z * c];
      c = Math.cos(ay); s = Math.sin(ay);
      [x, z] = [x * c + z * s, -x * s + z * c];
      return [x, y, z];
    };

    const draw = () => {
      t += 0.0035;
      ctx.clearRect(0, 0, w, h);

      // particles
      ctx.fillStyle = "rgba(244, 242, 238, 0.35)";
      particles.forEach((p) => {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.s, 0, Math.PI * 2);
        ctx.fill();
      });

      // wireframe solid, top-right of hero
      const cx = w * 0.74;
      const cy = h * 0.34;
      const R = Math.min(w, h) * 0.3;
      const ay = t + (mouseX - 0.5) * 0.6;
      const pts = V.map((v) => {
        const [x, y, z] = rotate(v, t * 0.7, ay);
        const persp = 1 / (1.9 - z * 0.55);
        return [cx + x * R * persp, cy + y * R * persp, z];
      });

      E.forEach(([a, b]) => {
        const depth = (pts[a][2] + pts[b][2]) / 2;
        const alpha = 0.08 + (depth + 1) * 0.14;
        ctx.strokeStyle = `rgba(255, 77, 46, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.stroke();
      });
      pts.forEach(([x, y, z]) => {
        ctx.fillStyle = `rgba(244, 242, 238, ${(0.25 + (z + 1) * 0.3).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(draw);
    };
    draw();
  }

  /* ---------- CTA canvas: converging beams ---------- */
  const ctaCanvas = document.getElementById("ctaCanvas");
  if (ctaCanvas && !prefersReducedMotion) {
    const ctx = ctaCanvas.getContext("2d");
    let w, h, dpr;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = ctaCanvas.clientWidth;
      h = ctaCanvas.clientHeight;
      ctaCanvas.width = w * dpr;
      ctaCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    const N = 14;
    const draw = () => {
      t += 0.004;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < N; i++) {
        const p = i / N;
        const y = h * 0.5 + Math.sin(t * 2 + p * Math.PI * 2) * h * 0.32 * Math.sin(p * Math.PI);
        const alpha = 0.03 + 0.05 * Math.abs(Math.sin(t + p * Math.PI));
        ctx.strokeStyle = `rgba(255, 77, 46, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h * p);
        ctx.bezierCurveTo(w * 0.33, y, w * 0.66, h - y, w, h * (1 - p));
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    };
    draw();
  }

  /* ---------- Image parallax ---------- */
  const parallaxImgs = document.querySelectorAll("[data-parallax]");
  if (parallaxImgs.length && !prefersReducedMotion) {
    let ticking = false;
    const applyParallax = () => {
      const vh = window.innerHeight;
      parallaxImgs.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const progress = (r.top + r.height / 2 - vh / 2) / vh; // -0.5..0.5-ish
        img.style.transform = `translateY(${(-progress * 6).toFixed(2)}%) scale(1.12)`;
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(applyParallax);
      }
    }, { passive: true });
    applyParallax();
  }

  /* ---------- Back to top ---------- */
  const toTop = document.getElementById("toTop");
  window.addEventListener("scroll", () => {
    toTop.classList.toggle("is-visible", window.scrollY > window.innerHeight);
  }, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" }));

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
