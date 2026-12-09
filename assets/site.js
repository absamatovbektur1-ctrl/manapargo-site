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
  const prog = document.querySelector(".progress"), fab = document.querySelector(".fab");
  const cssTimeline = CSS.supports && CSS.supports("animation-timeline: scroll()");
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const h = document.documentElement.scrollHeight - innerHeight;
    if (prog && !cssTimeline) prog.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0);
    if (fab) fab.classList.toggle("show", scrollY > innerHeight * 0.6);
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
})();
