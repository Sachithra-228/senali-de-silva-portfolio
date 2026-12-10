(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v) => Math.min(1, Math.max(0, v));

  /* lightbox */
  const box = $(".lightbox");
  $$("[data-zoom]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const src = btn.querySelector("img");
      const big = box.querySelector("img");
      big.src = src.src;
      big.alt = src.alt;
      box.showModal();
    })
  );
  box.addEventListener("click", (e) => { if (e.target.tagName !== "IMG") box.close(); });

  /* counters */
  const count = (el) => {
    const end = +el.dataset.count;
    const dec = +(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";
    if (calm) { el.textContent = end.toFixed(dec) + suffix; return; }
    const start = performance.now();
    const tick = (now) => {
      const t = clamp((now - start) / 1500);
      el.textContent = (end * (1 - Math.pow(1 - t, 3))).toFixed(dec) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* reveal on scroll */
  document.documentElement.classList.add("js");
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      entry.target.querySelectorAll("[data-count]").forEach(count);
      seen.unobserve(entry.target);
    });
  }, { threshold: 0.2 });
  $$("[data-rise]").forEach((el) => seen.observe(el));

  /* split about text into words */
  const para = $(".reveal-words");
  para.innerHTML = para.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" ");
  const words = [...para.children];
  if (calm) words.forEach((w) => w.classList.add("on"));

  const bar = $(".progress");
  const hero = $("[data-pin]");
  const diary = $("[data-horizontal]");
  const rail = $(".rail");
  const track = $("[data-marquee]");
  const record = $("[data-spin]");
  const slabs = $$(".slab");
  const floaters = $$("[data-speed]");

  /* the diary section is as tall as the distance the rail travels sideways */
  let travel = 0;
  const measure = () => {
    if (calm) return;
    travel = Math.max(0, rail.scrollWidth - innerWidth);
    diary.style.height = `${travel + innerHeight}px`;
  };

  const update = () => {
    const y = scrollY;
    const vh = innerHeight;
    bar.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - vh))})`;
    if (calm) return;

    hero.style.setProperty("--p", clamp(y / (hero.offsetHeight - vh)).toFixed(4));
    track.style.transform = `translateX(${-((y * 0.4) % (track.scrollWidth / 2))}px)`;

    const pr = para.getBoundingClientRect();
    const lit = clamp((vh * 0.85 - pr.top) / (pr.height + vh * 0.3)) * words.length;
    words.forEach((w, i) => w.classList.toggle("on", i < lit));

    floaters.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      el.style.setProperty("--shift", `${(r.top + r.height / 2 - vh / 2) * +el.dataset.speed}px`);
    });

    const dr = diary.getBoundingClientRect();
    rail.style.transform = `translateX(${-clamp(-dr.top / (travel || 1)) * travel}px)`;

    slabs.forEach((slab, i) => {
      const next = slabs[i + 1];
      if (!next) return;
      const covered = clamp(1 - (next.getBoundingClientRect().top - slab.getBoundingClientRect().top) / slab.offsetHeight);
      slab.style.transform = `scale(${1 - covered * 0.06})`;
    });

    record.style.rotate = `${y * 0.25}deg`;
  };

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { measure(); update(); });
  addEventListener("load", () => { measure(); update(); });
  measure();
  update();

  /* mouse: hero photos drift, brand cards tilt */
  if (!calm && matchMedia("(pointer: fine)").matches) {
    const flies = $$(".fly");
    $(".stage").addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      flies.forEach((f, i) => {
        const depth = 14 + (i % 3) * 12;
        f.style.setProperty("--mx", `${x * depth}px`);
        f.style.setProperty("--my", `${y * depth}px`);
      });
    });
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
        card.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }
})();
