const SITE_CONFIG = {
  brandName: "WFH PHOTOGRAPHY",
  heroImage: "assets/images/IMG_7808.jpg.jpg",
  instagramHandle: "@wfh.fotography",
  instagramUrl: "https://www.instagram.com/wfh.fotography?bqrl=M3M5cXBjcWsyeDR2",
  waAdmin1Number: "6288902858707",
  waAdmin1Display: "0889-0285-8707",
  waAdmin2Number: "6288980125018",
  waAdmin2Display: "0889-8012-5018",
  waDefaultMessage: "Halo WFH Photography, saya ingin bertanya tentang jasa fotografi.",
  email: "widifuath@gmail.com",
  location: "Blora & Sekitarnya, Jawa Tengah",
  gallery: [
    { src: "assets/images/IMG_7804.jpg.jpg", title: "Bridal Outdoor Portrait", category: "Wedding" },
    { src: "assets/images/IMG_0089 (1).jpg.jpg", title: "Graduation Editorial", category: "Portrait" },
    { src: "assets/images/IMG_7823.jpg.jpg", title: "Golden Hour Gown", category: "Wedding" },
    { src: "assets/images/IMG_0116 (1).jpg.jpg", title: "Joyful Graduation", category: "Event" },
    { src: "assets/images/IMG_7769.jpg.jpg", title: "Intimate Preparation", category: "Wedding" },
    { src: "assets/images/IMG_0087.jpg.jpg", title: "Classic Campus Portrait", category: "Portrait" },
    { src: "assets/images/IMG_7771.jpg.jpg", title: "Monochrome Bridal Detail", category: "Others" },
    { src: "assets/images/IMG_7798.jpg.jpg", title: "Dreamy Veil Silhouette", category: "Lifestyle" },
    { src: "assets/images/IMG_0056 (1).jpg.jpg", title: "Modern Graduate", category: "Portrait" },
    { src: "assets/images/IMG_7808.jpg.jpg", title: "Timeless Bridal Frame", category: "Product" },
    { src: "assets/images/IMG_0386.jpg.jpg", title: "Grand Final Stage Moment", category: "Event" },
    { src: "assets/images/IMG_0533.jpg.jpg", title: "Crowning Ceremony", category: "Event" },
    { src: "assets/images/IMG_0545.jpg.jpg", title: "Winners On Stage", category: "Event" }
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  applySiteConfig();
  initNavbar();
  initScrollProgress();
  initPricingTabs();
  initGallery();
  initLightbox();
  initBookingForm();
  initScrollReveal();
  initParallax();
  initCardSpotlight();
  document.getElementById("currentYear").textContent = new Date().getFullYear();
});

function applySiteConfig() {
  const heroBg = document.getElementById("heroBg");
  if (heroBg) heroBg.style.backgroundImage = `url('${SITE_CONFIG.heroImage}')`;
  document.querySelectorAll("[data-config]").forEach((el) => {
    const key = el.getAttribute("data-config");
    if (SITE_CONFIG[key]) el.textContent = SITE_CONFIG[key];
  });
  document.querySelectorAll(".ig-link").forEach((link) => { link.href = SITE_CONFIG.instagramUrl; });
  document.querySelectorAll(".wa-link").forEach((link) => {
    const admin = link.getAttribute("data-wa-admin") || "1";
    const number = admin === "2" ? SITE_CONFIG.waAdmin2Number : SITE_CONFIG.waAdmin1Number;
    const message = link.getAttribute("data-wa-msg") || SITE_CONFIG.waDefaultMessage;
    link.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
}

function downloadICSFile({ title, dateStr, location, description, filename }) {
  const ymd = dateStr.replace(/-/g, "");
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + 1);
  const nextYmd = d.toISOString().slice(0, 10).replace(/-/g, "");
  const safeDesc = description.replace(/\n/g, "\\n").replace(/,/g, "\\,");
  const safeLoc = location.replace(/,/g, "\\,");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WFH Photography//Booking Calendar//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@wfhphotography`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART;VALUE=DATE:${ymd}`,
    `DTEND;VALUE=DATE:${nextYmd}`,
    `SUMMARY:${title}`,
    `LOCATION:${safeLoc}`,
    `DESCRIPTION:${safeDesc}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildGoogleCalendarUrl({ title, dateStr, location, description }) {
  const ymd = dateStr.replace(/-/g, "");
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + 1);
  const nextYmd = d.toISOString().slice(0, 10).replace(/-/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${ymd}/${nextYmd}`,
    location,
    details: description
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function initBookingForm() {
  const form = document.getElementById("bookingForm");
  const feedback = document.getElementById("formFeedback");
  const calActions = document.getElementById("calendarActions");
  const gcalLink = document.getElementById("googleCalLink");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("clientName").value.trim();
    const dateRaw = document.getElementById("eventDate").value;
    const location = document.getElementById("eventLocation").value.trim();
    const pkg = document.getElementById("selectedPackage").value;
    const admin = document.getElementById("adminChoice").value;
    const notes = document.getElementById("clientNotes").value.trim();
    const autoCal = document.getElementById("autoCalendar").checked;

    if (!name || !dateRaw || !location || !pkg) {
      feedback.textContent = "Mohon lengkapi Nama, Tanggal Acara, Lokasi, dan Paket terlebih dahulu.";
      return;
    }

    const formattedDate = new Date(dateRaw + "T00:00:00").toLocaleDateString("id-ID", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

    const eventTitle = `Booking WFH Photography — ${name} (${pkg})`;
    const eventDesc = `Klien: ${name}\nPaket: ${pkg}\nLokasi: ${location}${notes ? `\nCatatan: ${notes}` : ""}`;

    const gcalUrl = buildGoogleCalendarUrl({ title: eventTitle, dateStr: dateRaw, location, description: eventDesc });
    if (gcalLink) gcalLink.href = gcalUrl;
    if (calActions) calActions.style.display = "block";

    if (autoCal) {
      const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      downloadICSFile({
        title: eventTitle,
        dateStr: dateRaw,
        location,
        description: eventDesc,
        filename: `booking-wfh-${safeName}-${dateRaw}.ics`
      });
    }

    const lines = [
      "Halo WFH Photography, saya ingin melakukan booking jadwal:",
      "",
      `Nama: ${name}`,
      `Tanggal Acara: ${formattedDate}`,
      `Lokasi: ${location}`,
      `Paket: ${pkg}`
    ];
    if (notes) lines.push(`Catatan: ${notes}`);
    lines.push("", `Simpan ke Kalender Admin (1-Klik): ${gcalUrl}`, "", "Mohon info ketersediaan jadwal. Terima kasih!");

    const number = admin === "2" ? SITE_CONFIG.waAdmin2Number : SITE_CONFIG.waAdmin1Number;
    const waUrl = `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`;

    feedback.textContent = autoCal
      ? "File pengingat kalender (.ics) diunduh & membuka WhatsApp..."
      : "Membuka WhatsApp dengan detail booking Anda...";
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });
}

function initScrollProgress() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${progress}%`;
  }, { passive: true });
}

function initPricingTabs() {
  const tabs = document.querySelectorAll(".pricing-tab");
  const panels = document.querySelectorAll(".pricing-panel");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-tab");
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      panels.forEach((p) => {
        const isMatch = p.id === `panel-${target}`;
        p.classList.toggle("active", isMatch);
      });
    });
  });
}

function initNavbar() {
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 50);
    let current = "";
    sections.forEach((sec) => { if (window.scrollY >= sec.offsetTop - 120) current = sec.getAttribute("id"); });
    links.forEach((link) => { link.classList.toggle("active", link.getAttribute("href") === `#${current}`); });
  }, { passive: true });
  hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    hamburger.classList.toggle("active", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
  });
  links.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger.classList.remove("active");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });
}

let filteredGallery = [...SITE_CONFIG.gallery];
let currentLightboxIndex = 0;

function initGallery() {
  renderGallery("all");
  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery(btn.getAttribute("data-filter"));
    });
  });
}

function renderGallery(category) {
  const grid = document.getElementById("galleryGrid");
  filteredGallery = category === "all" ? [...SITE_CONFIG.gallery] : SITE_CONFIG.gallery.filter((item) => item.category === category);
  grid.innerHTML = filteredGallery.map((item, idx) => `
    <figure class="gallery-item" data-index="${idx}" style="animation-delay:${idx * 0.05}s" tabindex="0" role="button" aria-label="Buka foto ${item.title}">
      <img src="${item.src}" alt="${item.title}" loading="lazy" />
      <figcaption class="gallery-caption"><span>${item.category}</span><h4>${item.title}</h4></figcaption>
    </figure>
  `).join("");
  grid.querySelectorAll(".gallery-item").forEach((el) => {
    el.addEventListener("click", () => openLightbox(Number(el.dataset.index)));
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(Number(el.dataset.index)); } });
  });
}

function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev").addEventListener("click", () => navigateLightbox(-1));
  document.getElementById("lightboxNext").addEventListener("click", () => navigateLightbox(1));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") navigateLightbox(-1);
    if (e.key === "ArrowRight") navigateLightbox(1);
  });
}

function openLightbox(index) {
  currentLightboxIndex = index;
  updateLightboxContent();
  document.getElementById("lightbox").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  document.getElementById("lightbox").classList.remove("open");
  document.body.style.overflow = "";
}
function navigateLightbox(step) {
  if (!filteredGallery.length) return;
  currentLightboxIndex = (currentLightboxIndex + step + filteredGallery.length) % filteredGallery.length;
  updateLightboxContent();
}
function updateLightboxContent() {
  const item = filteredGallery[currentLightboxIndex];
  document.getElementById("lightboxImg").src = item.src;
  document.getElementById("lightboxImg").alt = item.title;
  document.getElementById("lightboxCaption").textContent = `${item.title} — ${item.category}`;
}

function initScrollReveal() {
  const reveals = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) { reveals.forEach((el) => el.classList.add("visible")); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); } });
  }, { threshold: 0.1 });
  reveals.forEach((el) => observer.observe(el));
}


function initParallax() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const heroBg = document.getElementById("heroBg");
  const aboutImg = document.querySelector(".about-media .image-frame img");
  const aboutSection = document.getElementById("about");

  let ticking = false;
  const update = () => {
    const scrollY = window.scrollY;
    if (heroBg && scrollY < window.innerHeight * 1.2) {
      heroBg.style.transform = `translate3d(0, ${scrollY * 0.22}px, 0) scale(1.06)`;
    }
    if (aboutImg && aboutSection) {
      const rect = aboutSection.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const offset = (rect.top - window.innerHeight / 2) * -0.05;
        aboutImg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.05)`;
      }
    }
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  update();
}

function initCardSpotlight() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cards = document.querySelectorAll(".service-card, .pricing-card, .contact-card, .booking-form-wrap");

  cards.forEach((card) => {
    const setCoords = (clientX, clientY) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${clientY - rect.top}px`);
    };

    // Desktop mouse hover
    card.addEventListener("mousemove", (e) => {
      setCoords(e.clientX, e.clientY);
    });

    // Mobile touch spotlight glow
    card.addEventListener("touchstart", (e) => {
      if (e.touches && e.touches[0]) {
        setCoords(e.touches[0].clientX, e.touches[0].clientY);
        card.classList.add("touch-glow");
      }
    }, { passive: true });

    card.addEventListener("touchmove", (e) => {
      if (e.touches && e.touches[0]) {
        setCoords(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    card.addEventListener("touchend", () => {
      setTimeout(() => card.classList.remove("touch-glow"), 450);
    }, { passive: true });
  });
}
