// Site configuration
const siteConfig = {
  businessName: "Pappa D's Pub and Grill Market",
  location: "Sasolburg, South Africa",
  phone: "",
  email: "",
  facebookUrl: "https://www.facebook.com/p/Pappa-Ds-Pub-and-Grill-Market-61581486640838/",
  address: "Pappa D's Pub and Grill, Minaar, Vaalpark, Sasolburg, 1911",
  openingHours: "Follow Facebook for current updates",
  verifiedNote: "Food, family, market days and good times in Vaalpark."
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// DOM element references
const body = document.body;
const header = document.querySelector("#siteHeader");
const menuToggle = document.querySelector("#menuToggle");
const mobilePanel = document.querySelector("#mobilePanel");
const loader = document.querySelector("#loader");
const loaderPercent = document.querySelector("#loaderPercent");

// Loader
function initLoader() {
  if (!loader) return;
  const heroImage = document.querySelector(".hero-bg img") || document.querySelector(".loader-logo");
  let progress = 0;
  const duration = prefersReducedMotion ? 200 : 1100;
  const start = performance.now();
  let loaderDone = false;

  const finish = () => {
    if (loaderDone) return;
    loaderDone = true;
    loaderPercent.textContent = "100";
    setTimeout(() => {
      loader.classList.add("is-done");
      body.classList.remove("is-loading");
      document.querySelector(".hero")?.classList.add("hero-ready");
      setTimeout(() => loader.setAttribute("aria-hidden", "true"), 900);
    }, prefersReducedMotion ? 50 : 350);
  };

  const tick = (now) => {
    if (loaderDone) return;
    const elapsed = Math.min(1, (now - start) / duration);
    progress = Math.min(98, Math.floor(elapsed * 100));
    loaderPercent.textContent = progress.toString();
    if (elapsed < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
  if (heroImage?.complete) finish();
  else {
    heroImage?.addEventListener("load", finish, { once: true });
    heroImage?.addEventListener("error", finish, { once: true });
    setTimeout(finish, 1800);
  }
}

// Navigation
function initNavigation() {
  const links = [...document.querySelectorAll('a[href^="#"]')];
  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  });

  const sections = [...document.querySelectorAll(".section-observe")];
  const navLinks = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  sections.forEach((section) => observer.observe(section));
}

// Mobile menu
function openMenu() {
  menuToggle?.setAttribute("aria-expanded", "true");
  menuToggle?.setAttribute("aria-label", "Close menu");
  mobilePanel?.classList.add("is-open");
  body.classList.add("menu-open");
}

function closeMenu() {
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open menu");
  mobilePanel?.classList.remove("is-open");
  body.classList.remove("menu-open");
}

function initMobileMenu() {
  menuToggle?.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    expanded ? closeMenu() : openMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      closeLightbox();
    }
  });
}

// Scroll-based navbar state
function initNavbarState() {
  const update = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

// IntersectionObserver reveals
function initRevealAnimations() {
  if (prefersReducedMotion) {
    document.querySelectorAll(".reveal-image, .reveal-up, .section").forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal-image, .reveal-up, .section").forEach((el) => observer.observe(el));
}

// Gallery lightbox
let galleryItems = [];
let activeGalleryIndex = 0;

function setLightboxImage(index) {
  const lightbox = document.querySelector("#lightbox");
  const image = lightbox?.querySelector("img");
  const caption = lightbox?.querySelector("figcaption");
  const item = galleryItems[index];
  if (!item || !image || !caption) return;
  const source = item.querySelector("img");
  image.src = source.src;
  image.alt = source.alt;
  caption.textContent = item.dataset.caption || source.alt;
  activeGalleryIndex = index;
}

function openLightbox(index) {
  const lightbox = document.querySelector("#lightbox");
  if (!lightbox) return;
  setLightboxImage(index);
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  body.classList.add("lightbox-open");
  lightbox.querySelector(".lightbox-close")?.focus();
}

function closeLightbox() {
  const lightbox = document.querySelector("#lightbox");
  lightbox?.classList.remove("is-open");
  lightbox?.setAttribute("aria-hidden", "true");
  body.classList.remove("lightbox-open");
}

function initGallery() {
  galleryItems = [...document.querySelectorAll(".gallery-item")];
  galleryItems.forEach((item, index) => item.addEventListener("click", () => openLightbox(index)));
  document.querySelector(".lightbox-close")?.addEventListener("click", closeLightbox);
  document.querySelector("#lightbox")?.addEventListener("click", (event) => {
    if (event.target.id === "lightbox") closeLightbox();
  });
  document.querySelector(".lightbox-prev")?.addEventListener("click", () => setLightboxImage((activeGalleryIndex - 1 + galleryItems.length) % galleryItems.length));
  document.querySelector(".lightbox-next")?.addEventListener("click", () => setLightboxImage((activeGalleryIndex + 1) % galleryItems.length));
  document.addEventListener("keydown", (event) => {
    if (!document.querySelector("#lightbox")?.classList.contains("is-open")) return;
    if (event.key === "ArrowLeft") setLightboxImage((activeGalleryIndex - 1 + galleryItems.length) % galleryItems.length);
    if (event.key === "ArrowRight") setLightboxImage((activeGalleryIndex + 1) % galleryItems.length);
  });
}

// Magnetic buttons
function initMagneticButtons() {
  if (prefersReducedMotion || !window.matchMedia("(pointer: fine)").matches) return;
  document.querySelectorAll(".magnetic").forEach((button) => {
    button.addEventListener("mousemove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
      const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
      button.style.transform = `translate(${x}px, ${y}px)`;
    });
    button.addEventListener("mouseleave", () => {
      button.style.transform = "";
    });
  });
}

function renderBusinessDetails() {
  const detailRoot = document.querySelector("#businessDetails");
  if (!detailRoot) return;
  const rows = [
    ["Business", siteConfig.businessName],
    ["Location", siteConfig.location],
    ["Address", siteConfig.address],
    ["Updates", siteConfig.openingHours],
    ["Atmosphere", siteConfig.verifiedNote]
  ];
  detailRoot.innerHTML = rows.map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`).join("");
}

// Initialisation
function init() {
  document.querySelector("#year").textContent = new Date().getFullYear();
  renderBusinessDetails();
  initLoader();
  initNavigation();
  initMobileMenu();
  initNavbarState();
  initRevealAnimations();
  initGallery();
  initMagneticButtons();
  initBackToTop();
  initHeroRotator();
}

init();



function initBackToTop() {
  const button = document.querySelector("#backToTop");
  if (!button) return;
  const update = () => button.classList.toggle("is-visible", window.scrollY > 520);
  button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" }));
  update();
  window.addEventListener("scroll", update, { passive: true });
}




function initHeroRotator() {
  const word = document.querySelector("#rotatingWord");
  if (!word) return;
  const words = ["Food", "Family", "Market", "Community", "Good times"];
  let index = 0;
  let isAnimating = false;
  word.textContent = words[index];
  if (prefersReducedMotion) return;

  setInterval(() => {
    if (isAnimating) return;
    isAnimating = true;
    word.classList.add("is-leaving");

    setTimeout(() => {
      index = (index + 1) % words.length;
      word.textContent = words[index];
      word.classList.remove("is-leaving");
      word.classList.add("is-entering");

      setTimeout(() => {
        word.classList.remove("is-entering");
        isAnimating = false;
      }, 760);
    }, 360);
  }, 3600);
}









