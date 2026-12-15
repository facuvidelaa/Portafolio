const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".site-nav a");
const revealItems = document.querySelectorAll(".reveal, .reveal-list");
const heroVisual = document.querySelector(".hero-visual");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector(".form-status");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
header?.classList.add("nav-ready");
if (contactForm) contactForm.hidden = false;

function closeMenu() {
  header?.classList.remove("nav-open");
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Abrir menú");
}

menuButton?.addEventListener("click", () => {
  const isOpen = header.classList.toggle("nav-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    closeMenu();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header?.classList.contains("nav-open")) {
    closeMenu();
    menuButton?.focus();
  }
});

document.addEventListener("click", (event) => {
  if (header && !header.contains(event.target)) closeMenu();
});

window.matchMedia("(min-width: 1181px)").addEventListener("change", closeMenu);

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = formData.get("name").trim();
  const email = formData.get("email").trim();
  const message = formData.get("message").trim();
  for (const fieldName of ["name", "message"]) {
    const field = contactForm.elements.namedItem(fieldName);
    field.setCustomValidity(field.value.trim() ? "" : "Completá este campo con algo más que espacios.");
  }
  if (!contactForm.reportValidity()) return;
  const whatsappMessage = [
    "Hola Facundo, te contacto desde tu portfolio.",
    "",
    `Nombre: ${name}`,
    `Email: ${email}`,
    "",
    `Proyecto: ${message}`,
  ].join("\n");

  const whatsappUrl = `https://wa.me/5491134208953?text=${encodeURIComponent(whatsappMessage)}`;
  const fallback = document.querySelector("#whatsapp-fallback");
  fallback.href = whatsappUrl;
  fallback.hidden = false;
  formStatus.textContent = "Tu mensaje está preparado. Completá el envío en WhatsApp. Si no se abrió, usá el enlace de abajo.";
  window.open(
    whatsappUrl,
    "_blank",
    "noopener,noreferrer",
  );
});

contactForm?.addEventListener("input", (event) => {
  event.target.setCustomValidity?.("");
  formStatus.textContent = "";
  document.querySelector("#whatsapp-fallback").hidden = true;
});

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      rootMargin: "0px 0px -12% 0px",
      threshold: 0.16,
    },
  );

  document.documentElement.classList.add("motion-ready");
  revealItems.forEach((item) => revealObserver.observe(item));
}

if (heroVisual && !reduceMotion) {
  heroVisual.addEventListener("pointermove", (event) => {
    const bounds = heroVisual.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    heroVisual.style.transform = `rotateX(${y * -5}deg) rotateY(${x * 7}deg)`;
  });

  heroVisual.addEventListener("pointerleave", () => {
    heroVisual.style.transform = "";
  });
}
