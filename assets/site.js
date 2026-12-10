// Manap Agro — общий скрипт внутренних страниц. Без библиотек.
(() => {
  const TG = "https://t.me/Kisowssbot";
  document.querySelectorAll(".js-tg").forEach(a => { a.href = TG; a.target = "_blank"; a.rel = "noopener"; });
  const y = document.getElementById("y"); if (y) y.textContent = new Date().getFullYear();

  // Меню на телефоне
  const burger = document.getElementById("burger");
  if (burger) {
    const close = () => { document.body.classList.remove("menu-open"); burger.setAttribute("aria-expanded", "false"); };
    burger.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".site-nav a").forEach(a => a.addEventListener("click", close));
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  }

  // Полоса прогресса (если браузер не умеет scroll-timeline) и кнопка Telegram после первого экрана
  const prog = document.querySelector(".progress"), fabs = document.querySelectorAll(".fab");
  const cssTimeline = CSS.supports && CSS.supports("animation-timeline: scroll()");
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    if (prog && !cssTimeline) prog.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0);
    fabs.forEach(f => f.classList.toggle("show", scrollY > innerHeight * 0.6));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Оглавление статьи (собирается при сборке): подсвечиваем текущий раздел
  const links = [...document.querySelectorAll(".toc a")];
  if (links.length) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle("on", l.hash === "#" + e.target.id));
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    links.forEach(l => { const h = document.getElementById(decodeURIComponent(l.hash.slice(1))); if (h) io.observe(h); });
  }

  // Карта доставки: маршруты «рисуются», когда карта видна
  const map = document.querySelector(".map");
  if (map && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const paths = [...map.querySelectorAll(".route-draw")];
    paths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    new IntersectionObserver((es, o) => {
      if (es[0].isIntersecting) {
        paths.forEach((p, i) => { p.style.transition = `stroke-dashoffset 1.6s ${0.15 * i}s cubic-bezier(.2,.8,.2,1)`; p.style.strokeDashoffset = 0; });
        o.disconnect();
      }
    }, { threshold: 0.3 }).observe(map);
  }

  // 3D-наклон карточек и курсор-спутник — только мышь и без «уменьшить движение»
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach(c => {
      c.classList.add("tilt");
      c.addEventListener("pointermove", e => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transition = "transform .1s"; c.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg) translateY(-6px)`;
      });
      c.addEventListener("pointerleave", () => { c.style.transition = ""; c.style.transform = ""; });
    });
    const cur = document.querySelector(".cursor");
    if (cur) {
      let mx = 0, my = 0, cx = 0, cy = 0, run = false;
      const loop = () => { cx += (mx - cx) * .2; cy += (my - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; if (Math.abs(mx - cx) + Math.abs(my - cy) > .3) requestAnimationFrame(loop); else run = false; };
      addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; cur.classList.add("on"); if (!run) { run = true; requestAnimationFrame(loop); } }, { passive: true });
      document.addEventListener("pointerover", e => cur.classList.toggle("big", !!e.target.closest("a, button, summary, input, select")));
      document.addEventListener("pointerleave", () => cur.classList.remove("on"));
    }
  }
})();
