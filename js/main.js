// ============================================================
// Kasa Nativa — Carrusel
// ============================================================
(function () {
  const track = document.getElementById("carousel-track");
  const prev = document.getElementById("carousel-prev");
  const next = document.getElementById("carousel-next");
  const dotsWrap = document.getElementById("carousel-dots");
  if (!track || !prev || !next || !dotsWrap) return;

  const slides = track.children;
  const total = slides.length;
  let index = 0;
  let timer = null;
  let hovering = false;
  let focused = false;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Puntos de navegación
  const dots = [];
  for (let i = 0; i < total; i++) {
    const d = document.createElement("button");
    d.setAttribute("aria-label", `Foto ${i + 1} de ${total}`);
    d.addEventListener("click", () => { go(i); d.focus({ preventScroll: true }); });
    dotsWrap.appendChild(d);
    dots.push(d);
  }

  function go(i) {
    index = (i + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
    // Solo la slide activa queda visible para lectores de pantalla
    Array.from(slides).forEach((s, k) => {
      if (k === index) s.removeAttribute("aria-hidden");
      else s.setAttribute("aria-hidden", "true");
    });
    dots.forEach((d, k) => {
      if (k === index) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
  }

  function nextSlide() { go(index + 1); }
  function prevSlide() { go(index - 1); }

  function start() {
    if (reduceMotion || total < 2 || hovering || focused) return;
    stop();
    timer = setInterval(nextSlide, 4500);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  prev.addEventListener("click", () => prevSlide());
  next.addEventListener("click", () => nextSlide());

  // Pausa al pasar el cursor o al enfocar (incluye los dots)
  const carousel = document.getElementById("carousel");
  if (!carousel) return;
  const pausable = [carousel, dotsWrap];
  pausable.forEach((el) => {
    el.addEventListener("mouseenter", () => { hovering = true; stop(); });
    el.addEventListener("mouseleave", () => { hovering = false; start(); });
    el.addEventListener("focusin", () => { focused = true; stop(); });
    el.addEventListener("focusout", () => { focused = false; start(); });
  });

  // Swipe táctil
  let x0 = null;
  carousel.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  carousel.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 48) { dx < 0 ? nextSlide() : prevSlide(); }
    x0 = null;
    start();
  }, { passive: true });

  go(0);
  start();
})();

// ============================================================
// Kasa Nativa — Nav móvil
// ============================================================
const toggle = document.getElementById("nav-toggle");
const menu = document.getElementById("nav-menu");

if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const abierto = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!abierto));
    menu.hidden = abierto;
    menu.classList.toggle("open", !abierto);
    toggle.setAttribute("aria-label", abierto ? "Abrir menú" : "Cerrar menú");
  });

  // Cerrar menú al navegar
  menu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      menu.hidden = true;
      menu.classList.remove("open");
    })
  );
}

// Nav con sombra al hacer scroll
const nav = document.getElementById("nav");
if (nav) {
  const onScroll = () => {
    nav.style.boxShadow = window.scrollY > 8 ? "0 1px 0 rgba(28,35,31,0.08)" : "none";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// Revelado al entrar al viewport
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-in"));
}

// Año del footer
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
