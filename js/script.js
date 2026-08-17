/* ==========================================================================
   LUXURY MOTION WEDDING INVITATION — JAVASCRIPT LOGIC
   Client Demo Code — Fully Interactive
   Bride & Groom: Anjali & Arjun | Date: 25 December 2026
   ========================================================================== */

// --- CONFIGURATION CONSTANTS ---
const WEDDING_CONFIG = {
  brideName: "Anjali",
  groomName: "Arjun",
  coupleName: "ARJUN & ANJALI",
  weddingDate: new Date("December 25, 2026 10:30:00").getTime(),
  venueName: "Grand Palace, Kochi",
  venueAddress: "Grand Palace, Marine Drive, Kochi, Kerala",
  
  // Configurable Contact Details (Leave empty for client demo placeholders)
  whatsappNumber: "918086156081", // Enter number with country code e.g. "919876543210"
  phoneNumber: "+91 8086156081",
  email: "your@email.com",

  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Grand+Palace+Marine+Drive+Kochi+Kerala"
};

document.addEventListener("DOMContentLoaded", () => {
  initPreloader();
  initPetalsCanvas();
  initAudioPlayer();
  initCountdown();
  initNavigation();
  initGallery();
  initRSVPForm();
  initWishesModal();
  initContactInfo();
  initSmoothScroll();
  initGSAPAnimations();
});

/* ==========================================================================
   1. PRELOADER LOGIC
   ========================================================================== */
function initPreloader() {
  const preloader = document.getElementById("preloader");
  const progressBar = document.getElementById("preloader-bar");
  
  if (!preloader || !progressBar) return;

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 15) + 10;
    if (progress > 100) progress = 100;
    progressBar.style.width = `${progress}%`;

    if (progress >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        preloader.classList.add("fade-out");
        // Hero entrance is handled by initHeroAnimations()
      }, 400);
    }
  }, 120);
}

/* ==========================================================================
   2. FLOATING PETALS CANVAS ANIMATION
   ========================================================================== */
function initPetalsCanvas() {
  const canvas = document.getElementById("petals-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  // Respect reduced motion
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const numPetals = width < 768 ? 15 : 30;
  const petals = [];

  class Petal {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * -height;
      this.size = Math.random() * 8 + 6;
      this.speedY = Math.random() * 1.2 + 0.6;
      this.speedX = Math.random() * 0.8 - 0.4;
      this.opacity = Math.random() * 0.5 + 0.3;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 1 - 0.5;
      this.color = Math.random() > 0.5 ? "#F4E3E5" : "#E8C5C8";
    }
    update() {
      this.y += this.speedY;
      this.x += Math.sin(this.y * 0.01) + this.speedX;
      this.rotation += this.rotationSpeed;

      if (this.y > height + 20) {
        this.reset();
      }
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      // Draw petal shape
      ctx.ellipse(0, 0, this.size, this.size / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < numPetals; i++) {
    petals.push(new Petal());
  }

  let rafId = null;

  function animate() {
    ctx.clearRect(0, 0, width, height);
    petals.forEach((p) => {
      p.update();
      p.draw();
    });
    rafId = requestAnimationFrame(animate);
  }

  // Pause the petal canvas when the tab is hidden (battery/perf friendly)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!rafId) {
      animate();
    }
  });

  animate();
}

/* ==========================================================================
   3. AUDIO PLAYER & WEB AUDIO SYNTHESIS FALLBACK
   ========================================================================== */
let audioCtx = null;
let isAudioPlaying = false;
let synthTimer = null;

function initAudioPlayer() {
  const musicWidget = document.getElementById("music-widget");
  const musicLabel = document.getElementById("music-label");
  const audioElem = document.getElementById("bg-music");

  if (!musicWidget) return;

  musicWidget.addEventListener("click", () => {
    if (isAudioPlaying) {
      stopMusic();
    } else {
      playMusic();
    }
  });

  function playMusic() {
    isAudioPlaying = true;
    musicWidget.classList.add("playing");
    if (musicLabel) musicLabel.innerText = "Pause Music";

    // Try HTML5 Audio first
    if (audioElem && audioElem.src && audioElem.src !== "") {
      audioElem.play().catch(() => {
        // Fallback to Web Audio API Synth if file fails/not found
        startSynthMelody();
      });
    } else {
      startSynthMelody();
    }
  }

  function stopMusic() {
    isAudioPlaying = false;
    musicWidget.classList.remove("playing");
    if (musicLabel) musicLabel.innerText = "Play Music";

    if (audioElem) audioElem.pause();
    if (synthTimer) clearInterval(synthTimer);
  }

  // Web Audio Synthesizer playing a ambient romantic harp chord progression
  function startSynthMelody() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const notes = [261.63, 329.63, 392.00, 493.88, 523.25, 659.25]; // C major 7th arpeggio
    let noteIdx = 0;

    synthTimer = setInterval(() => {
      if (!isAudioPlaying) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[noteIdx % notes.length], audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 2.5);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 2.5);

      noteIdx++;
    }, 800);
  }
}

/* ==========================================================================
   4. LIVE COUNTDOWN TIMER
   ========================================================================== */
function initCountdown() {
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  const countdownContainer = document.getElementById("countdown-container");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  function updateTimer() {
    const now = new Date().getTime();
    const distance = WEDDING_CONFIG.weddingDate - now;

    if (distance < 0) {
      if (countdownContainer) {
        countdownContainer.innerHTML = `<h3 class="countdown-title">THE BIG DAY HAS ARRIVED ❤️</h3>`;
      }
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.innerText = String(days).padStart(2, "0");
    hoursEl.innerText = String(hours).padStart(2, "0");
    minutesEl.innerText = String(minutes).padStart(2, "0");
    secondsEl.innerText = String(seconds).padStart(2, "0");
  }

  updateTimer();
  setInterval(updateTimer, 1000);
}

/* ==========================================================================
   5. NAVIGATION & SCROLL HIGHLIGHTING
   ========================================================================== */
function initNavigation() {
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
    highlightActiveNav();
  });

  if (hamburger && mobileNav) {
    hamburger.addEventListener("click", () => {
      const willOpen = !mobileNav.classList.contains("open");
      mobileNav.classList.toggle("open");
      if (willOpen) lockBodyScroll();
      else unlockBodyScroll();
    });

    mobileLinks.forEach(link => {
      link.addEventListener("click", () => {
        if (mobileNav.classList.contains("open")) {
          mobileNav.classList.remove("open");
          unlockBodyScroll();
        }
      });
    });
  }

  function highlightActiveNav() {
    const sections = document.querySelectorAll("section[id]");
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100;
      const sectionId = current.getAttribute("id");
      const navLink = document.querySelector(`.nav-link[href*="${sectionId}"]`);

      if (navLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLink.classList.add("active");
        } else {
          navLink.classList.remove("active");
        }
      }
    });
  }
}

/* ==========================================================================
   6. PHOTO GALLERY & LIGHTBOX
   ========================================================================== */
const galleryData = [
  { src: "assets/images/hero_couple.jpg", category: "prewedding", title: "Golden Sunset", desc: "Pre-Wedding Shoot" },
  { src: "assets/images/gallery_1.jpg", category: "prewedding", title: "Hand in Hand", desc: "Garden Walk" },
  { src: "assets/images/gallery_2.jpg", category: "engagement", title: "Ring Ceremony", desc: "Sacred Vows" },
  { src: "assets/images/gallery_3.jpg", category: "memories", title: "Haldi Celebration", desc: "Laughter & Flowers" },
  { src: "assets/images/story_couple.jpg", category: "prewedding", title: "Together Forever", desc: "Candid Moments" },
  { src: "assets/images/venue.jpg", category: "family", title: "Grand Palace Venue", desc: "Kochi Night View" }
];

let activeGalleryList = galleryData;
let currentLightboxIdx = 0;

function initGallery() {
  const galleryGrid = document.getElementById("gallery-grid");
  const filterBtns = document.querySelectorAll(".filter-btn");

  if (!galleryGrid) return;

  let isFirstGalleryRender = true;

  function renderGallery(filter = "all") {
    galleryGrid.innerHTML = "";
    activeGalleryList = filter === "all" ? galleryData : galleryData.filter(item => item.category === filter);

    activeGalleryList.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "gallery-item";
      card.innerHTML = `
        <img src="${item.src}" alt="${item.title}" loading="lazy">
        <div class="gallery-overlay">
          <h4>${item.title}</h4>
          <p>${item.desc}</p>
        </div>
      `;
      card.addEventListener("click", () => openLightbox(index));
      galleryGrid.appendChild(card);
    });

    // Pop the newly rendered items (filter re-renders only — the initial
    // render is handled by the ScrollTrigger reveal in initGalleryAnimations)
    if (!isFirstGalleryRender && typeof gsap !== 'undefined') {
      gsap.from(galleryGrid.querySelectorAll(".gallery-item"), {
        opacity: 0,
        scale: 0.96,
        duration: 0.5,
        stagger: 0.06,
        ease: "power3.out"
      });
    }
    isFirstGalleryRender = false;
  }

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.getAttribute("data-filter");
      renderGallery(cat);
    });
  });

  renderGallery("all");
  initLightbox();
}

function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-prev");
  const nextBtn = document.getElementById("lightbox-next");

  if (!lightbox) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof gsap !== 'undefined') lightbox.style.transition = "none";

  window.openLightbox = function(index) {
    if (!activeGalleryList || activeGalleryList.length === 0) return;
    currentLightboxIdx = (index + activeGalleryList.length) % activeGalleryList.length;
    const item = activeGalleryList[currentLightboxIdx];
    lightboxImg.src = item.src;
    lightboxCaption.innerText = `${item.title} — ${item.desc}`;
    if (!lightbox.classList.contains("active")) {
      lightbox.classList.add("active");
      lockBodyScroll();
    }
    animateLightboxOpen(lightbox, lightboxImg, reducedMotion);
  };

  function closeLightbox() {
    if (!lightbox.classList.contains("active")) return;
    animateLightboxClose(lightbox, lightboxImg);
  }

  closeBtn.addEventListener("click", closeLightbox);

  prevBtn.addEventListener("click", () => {
    if (!activeGalleryList || activeGalleryList.length === 0) return;
    currentLightboxIdx = (currentLightboxIdx - 1 + activeGalleryList.length) % activeGalleryList.length;
    window.openLightbox(currentLightboxIdx);
  });

  nextBtn.addEventListener("click", () => {
    if (!activeGalleryList || activeGalleryList.length === 0) return;
    currentLightboxIdx = (currentLightboxIdx + 1) % activeGalleryList.length;
    window.openLightbox(currentLightboxIdx);
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") prevBtn.click();
    if (e.key === "ArrowRight") nextBtn.click();
  });
}

/* ==========================================================================
   7. RSVP FORM & LOCAL STORAGE
   ========================================================================== */
function initRSVPForm() {
  const form = document.getElementById("rsvp-form");
  const successCard = document.getElementById("rsvp-success");

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnContent = submitBtn ? submitBtn.innerHTML : 'SUBMIT RSVP ❤️';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'PREPARING RSVP... <i class="fa-solid fa-spinner fa-spin"></i>';
    }

    const name = document.getElementById("rsvp-name").value.trim();
    const phone = document.getElementById("rsvp-phone").value.trim();
    const emailRaw = document.getElementById("rsvp-email").value.trim();
    const email = emailRaw !== "" ? emailRaw : "Not provided";
    const guests = document.getElementById("rsvp-guests").value;
    const attendanceRadio = document.querySelector('input[name="attendance"]:checked');
    if (!attendanceRadio) {
      showToast("Please select your attendance.");
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnContent;
      }
      return;
    }
    const attendanceRaw = attendanceRadio ? attendanceRadio.value : "Yes";

    // Format Attendance Text for WhatsApp
    let attendanceText = "❤️ YES, I'LL BE THERE";
    if (attendanceRaw.toLowerCase().includes("no") || attendanceRaw.toLowerCase().includes("can't")) {
      attendanceText = "💔 SORRY, CAN'T ATTEND";
    } else {
      attendanceText = "❤️ YES, I'LL BE THERE";
    }

    const messageRaw = document.getElementById("rsvp-message").value.trim();
    const messageText = messageRaw !== "" ? messageRaw : "No personal message provided.";

    // Save to LocalStorage
    try {
      const rsvpEntry = {
        name, phone, email: emailRaw, guests, attendance: attendanceRaw, message: messageRaw,
        timestamp: new Date().toISOString()
      };
      const existing = JSON.parse(localStorage.getItem("wedding_rsvps") || "[]");
      existing.push(rsvpEntry);
      localStorage.setItem("wedding_rsvps", JSON.stringify(existing));
    } catch (err) {
      console.warn("LocalStorage save warning:", err);
    }

    // Format WhatsApp Pre-filled Message
    const waMessage = `💌 NEW WEDDING RSVP

👤 Name: ${name}
📱 Phone: ${phone}
📧 Email: ${email}
👥 Number of Guests: ${guests}
❤️ Attendance: ${attendanceText}

💬 Message:
${messageText}

━━━━━━━━━━━━━━━━━━

💍 ${WEDDING_CONFIG.coupleName || "ARJUN & ANJALI"}
📅 25 December 2026
⏰ 10:30 AM
📍 Grand Palace, Kochi, Kerala`;

    const waNum = (WEDDING_CONFIG.whatsappNumber || "").replace(/[^0-9]/g, '');

    if (waNum !== "") {
      const encodedMsg = encodeURIComponent(waMessage);
      const whatsappUrl = `https://wa.me/${waNum}?text=${encodedMsg}`;
      
      const waWin = window.open(whatsappUrl, "_blank");
      if (!waWin || waWin.closed || typeof waWin.closed === 'undefined') {
        showToast("Please allow pop-ups to open WhatsApp.");
      } else {
        showToast("RSVP prepared for WhatsApp ❤️");
      }
    } else {
      showToast("WhatsApp contact is not configured yet.");
    }

    // Show Existing Success State
    form.style.display = "none";
    if (successCard) {
      document.getElementById("rsvp-user-name").innerText = name;
      successCard.classList.add("active");
    }

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnContent;
    }
  });
}

/* ==========================================================================
   8. WEDDING WISHES & MODAL LOGIC
   ========================================================================== */
const defaultWishes = [
  { name: "Rohit & Priya", message: "Wishing you a lifetime of love, happiness and beautiful memories! ❤️" },
  { name: "Sneha", message: "May your journey together be filled with endless joy." },
  { name: "Anand Family", message: "Best wishes for your new beginning!" }
];

function initWishesModal() {
  const wishesGrid = document.getElementById("wishes-grid");
  const modal = document.getElementById("wishes-modal");
  const openBtn = document.getElementById("leave-wish-btn");
  const closeBtn = document.getElementById("modal-close");
  const form = document.getElementById("wish-form");

  if (!wishesGrid) return;

  let isFirstWishesRender = true;

  function loadWishes() {
    const saved = JSON.parse(localStorage.getItem("wedding_wishes") || "[]");
    const allWishes = [...defaultWishes, ...saved];

    wishesGrid.innerHTML = "";
    allWishes.forEach(w => {
      const card = document.createElement("div");
      card.className = "wish-card";
      card.innerHTML = `
        <p class="wish-text">"${w.message}"</p>
        <p class="wish-author">— ${w.name}</p>
      `;
      wishesGrid.appendChild(card);
    });

    // Pop the newly added cards (initial render is covered by ScrollTrigger)
    if (!isFirstWishesRender && typeof gsap !== 'undefined') {
      gsap.from(wishesGrid.querySelectorAll(".wish-card"), {
        opacity: 0,
        y: 18,
        scale: 0.97,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out"
      });
    }
    isFirstWishesRender = false;
  }

  loadWishes();

  if (openBtn && modal) {
    const modalContent = modal.querySelector(".modal-content");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof gsap !== 'undefined') modal.style.transition = "none";
    openBtn.addEventListener("click", () => {
      modal.classList.add("active");
      lockBodyScroll();
      animateModalOpen(modal, modalContent, reducedMotion);
    });
    closeBtn.addEventListener("click", () => {
      animateModalClose(modal, modalContent);
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("wish-name").value;
      const message = document.getElementById("wish-message").value;

      const newWish = { name, message, timestamp: new Date().toISOString() };
      const saved = JSON.parse(localStorage.getItem("wedding_wishes") || "[]");
      saved.push(newWish);
      localStorage.setItem("wedding_wishes", JSON.stringify(saved));

      loadWishes();
      form.reset();
      animateModalClose(modal, modal.querySelector(".modal-content"));
      showToast("Thank you for your warm wish! ❤️");
    });
  }
}

/* ==========================================================================
   9. UTILITIES (CALENDAR, SHARE, TOAST)
   ========================================================================== */
function openWhatsApp(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (WEDDING_CONFIG.whatsappNumber && WEDDING_CONFIG.whatsappNumber.trim() !== "") {
    const cleanNumber = WEDDING_CONFIG.whatsappNumber.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Hi! I would like to know more about ${WEDDING_CONFIG.coupleName}'s wedding.`);
    window.open(`https://wa.me/${cleanNumber}?text=${message}`, "_blank");
  } else {
    showToast("WhatsApp Contact: " + (WEDDING_CONFIG.phoneNumber || "+91 XXXXX XXXXX"));
  }
}
window.openWhatsApp = openWhatsApp;

function initContactInfo() {
  const phoneEl = document.getElementById("footer-phone");
  if (phoneEl) {
    phoneEl.innerText = WEDDING_CONFIG.phoneNumber || "+91 XXXXX XXXXX";
  }
}

function addToCalendar() {
  const title = encodeURIComponent("Arjun & Anjali Wedding Ceremony");
  const details = encodeURIComponent("Together with their families, Arjun & Anjali joyfully invite you to celebrate their wedding.");
  const location = encodeURIComponent("Grand Palace, Kochi, Kerala");
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20261225T050000Z/20261225T100000Z&details=${details}&location=${location}`;
  
  window.open(gcalUrl, "_blank");
}

function shareInvitation() {
  if (navigator.share) {
    navigator.share({
      title: "Arjun & Anjali Wedding Invitation",
      text: "Join us in celebrating Arjun & Anjali's Wedding on 25 December 2026!",
      url: window.location.href
    }).catch(() => {});
  } else {
    navigator.clipboard.writeText(window.location.href);
    showToast("Invitation link copied ❤️");
  }
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerText = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}

/* ==========================================================================
   10. GSAP SCROLLTRIGGER ANIMATIONS & CINEMATIC MOTION SYSTEM
   ========================================================================== */
function initGSAPAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  initHeroAnimations();
  initCountdownAnimations();
  initStoryAnimations();
  initTimelineAnimations();
  initEventAnimations();
  initGalleryAnimations();
  initRSVPAnimations();
  initVenueAnimations();
  initWishesAnimations();
  initFooterAnimations();
  initParallaxEffects();
}

/* Clears GSAP inline transforms so CSS :hover transforms work again
   (run in onComplete/onReverseComplete of tweens that animate transformed elements) */
function clearHoverTransforms(targets) {
  gsap.utils.toArray(targets).forEach(el => gsap.set(el, { clearProps: "transform" }));
}

/* ==========================================================================
   10a. HERO — CINEMATIC ENTRANCE & SCROLL EXIT
   ========================================================================== */
function initHeroAnimations() {
  const hero = document.querySelector(".hero");
  const heroContent = document.querySelector(".hero-content");
  const heroImgFrame = document.querySelector(".hero-img-frame");
  if (!hero || !heroContent || !heroImgFrame) return;

  const mm = gsap.matchMedia();

  // Reduced motion: simple opacity fade only
  mm.add("(prefers-reduced-motion: reduce)", () => {
    const heroTl = gsap.timeline({ delay: 0.2 });
    heroTl.from(heroContent, { opacity: 0, duration: 0.8, ease: "power2.out" }, 0);
    heroTl.from(heroImgFrame, { opacity: 0, duration: 1, ease: "power2.out" }, 0.1);
    return () => {};
  });

  // Normal motion: word-by-word title, staged entrance, parallax scroll exit
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    // Split the couple names into words for an elegant staggered reveal
    const heroTitle = heroContent.querySelector(".hero-title");
    const titleWords = [];
    if (heroTitle && !heroTitle.querySelector(".hero-word")) {
      Array.from(heroTitle.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent.replace(/\s+/g, " ").trim().split(" ").forEach((word) => {
            if (!word) return;
            const span = document.createElement("span");
            span.className = "hero-word";
            span.style.display = "inline-block";
            span.textContent = word;
            heroTitle.insertBefore(span, node);
            titleWords.push(span);
          });
          if (node.textContent.trim()) node.remove();
        } else {
          titleWords.push(node);
        }
      });
    }

    const heroSubtext = heroContent.querySelector(".hero-subtext");
    const heroTag = heroContent.querySelector(".hero-tag");
    const heroMessage = heroContent.querySelector(".hero-message");
    const heroDetails = heroContent.querySelectorAll(".hero-detail-item");
    const heroButtons = heroContent.querySelectorAll(".hero-actions .btn-primary, .hero-actions .btn-outline");
    const detailIcons = heroContent.querySelectorAll(".hero-detail-icon");

    // Entrance timeline (plays right after the preloader)
    let heroTl;

    if (isMobile) {
      // Mobile cinematic order: eyebrow tag → couple names → date/venue → CTAs → scroll cue
      heroTl = gsap.timeline({ delay: 0.2 });
      if (heroTag) heroTl.from(heroTag, { y: 22, opacity: 0, duration: 0.7, ease: "power3.out" }, 0);
      if (titleWords.length) heroTl.from(titleWords, { y: 35, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 }, 0.15);
      if (heroDetails.length) heroTl.from(heroDetails, { y: 18, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 0.45);
      if (heroButtons.length) heroTl.from(heroButtons, { y: 18, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 0.65);
      const scrollHint = hero.querySelector(".hero-scroll-hint");
      if (scrollHint) heroTl.from(scrollHint, { opacity: 0, duration: 0.9, ease: "power2.out" }, 0.85);
    } else {
      heroTl = gsap.timeline({ delay: 0.2 });
      if (heroSubtext) heroTl.from(heroSubtext, { y: 20, opacity: 0, duration: 0.7, ease: "power3.out" }, 0);
      if (titleWords.length) heroTl.from(titleWords, { y: 35, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 }, 0.15);
      if (heroTag) heroTl.from(heroTag, { y: 20, opacity: 0, duration: 0.7, ease: "power3.out" }, 0.35);
      if (heroMessage) heroTl.from(heroMessage, { y: 20, opacity: 0, duration: 0.7, ease: "power3.out" }, 0.45);
      if (heroDetails.length) heroTl.from(heroDetails, { y: 18, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 0.55);
      if (heroButtons.length) heroTl.from(heroButtons, { y: 18, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 0.75);
    }

    // Couple image: cinematic settle (mobile starts slightly closer to 1
    // so the crop is never excessive while the entrance plays)
    gsap.fromTo(heroImgFrame,
      { scale: isMobile ? 1.03 : 1.05, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.2, ease: "power3.out", delay: 0.3 }
    );

    // Decorative icons: gentle perpetual floating
    if (detailIcons.length) {
      gsap.to(detailIcons, {
        y: -4,
        duration: 2.6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: 0.3
      });
    }

    // Scroll exit: subtle parallax + soft fade while the hero leaves the viewport
    gsap.to(heroContent, {
      yPercent: isMobile ? -4 : -8,
      opacity: isMobile ? 0.5 : 0.35,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });

    if (isMobile) {
      // Mobile: gentle zoom on the photograph itself (scale keeps it edge-to-edge)
      const heroImg = heroImgFrame.querySelector("img");
      if (heroImg) {
        gsap.fromTo(heroImg,
          { scale: 1 },
          {
            scale: 1.05,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: true
            }
          }
        );
      }
    } else {
      gsap.to(heroImgFrame, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
    }

    return () => {};
  });
}

/* ==========================================================================
   10b. COUNTDOWN — SOFT REVEAL + SUBTLE SCALE
   ========================================================================== */
function initCountdownAnimations() {
  const section = document.querySelector(".countdown-section");
  const grid = document.querySelector(".countdown-grid");
  if (!section || !grid) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 768;

  gsap.fromTo(grid,
    {
      opacity: 0,
      y: prefersReducedMotion ? 0 : (isMobile ? 20 : 35),
      scale: prefersReducedMotion ? 1 : 0.97
    },
    {
      opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out",
      onComplete: () => clearHoverTransforms(grid),
      onReverseComplete: () => clearHoverTransforms(grid),
      scrollTrigger: {
        trigger: section,
        start: "top 88%",
        toggleActions: "play none none reverse"
      }
    }
  );

  if (prefersReducedMotion) return;

  // Countdown numbers: soft scale settle
  const numbers = grid.querySelectorAll(".countdown-number");
  if (numbers.length) {
    gsap.from(numbers, {
      scale: 1.1,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: {
        trigger: section,
        start: "top 88%",
        toggleActions: "play none none reverse"
      }
    });
  }

  // Countdown labels: staggered upward reveal
  const labels = grid.querySelectorAll(".countdown-label");
  if (labels.length) {
    gsap.from(labels, {
      y: 16,
      opacity: 0,
      duration: 0.6,
      ease: "power2.out",
      stagger: 0.08,
      delay: 0.2,
      scrollTrigger: {
        trigger: section,
        start: "top 88%",
        toggleActions: "play none none reverse"
      }
    });
  }
}

/* ==========================================================================
   10c. OUR STORY — CINEMATIC CLIP-PATH REVEALS
   ========================================================================== */
function initStoryAnimations() {
  const section = document.querySelector(".story-section");
  if (!section) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 768;

  const title = section.querySelector(".section-title");
  const desc = section.querySelector(".section-desc");
  const imgBox = section.querySelector(".story-img-box");
  const img = section.querySelector(".story-img-box img");
  const badge = section.querySelector(".story-img-badge");
  const content = section.querySelector(".story-content");

  if (title) {
    gsap.fromTo(title,
      { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" },
      {
        opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: title, start: "top 90%", toggleActions: "play none none reverse" }
      }
    );
  }

  if (desc) {
    gsap.from(desc, {
      y: prefersReducedMotion ? 0 : 20,
      opacity: 0,
      duration: 0.7,
      ease: "power2.out",
      delay: 0.1,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }

  if (imgBox) {
    gsap.fromTo(imgBox,
      {
        opacity: 0,
        y: prefersReducedMotion ? 0 : (isMobile ? 20 : 35),
        scale: prefersReducedMotion ? 1 : 0.97,
        clipPath: prefersReducedMotion ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)"
      },
      {
        opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
      }
    );
  }

  if (img && !prefersReducedMotion) {
    gsap.fromTo(img,
      { scale: 1.05 },
      {
        scale: 1, duration: 1.2, ease: "power3.out", delay: 0.25,
        scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
      }
    );
  }

  if (badge && !prefersReducedMotion) {
    gsap.from(badge, {
      y: 24,
      opacity: 0,
      rotate: -4,
      duration: 0.7,
      ease: "back.out(1.6)",
      delay: 0.5,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }

  if (content) {
    gsap.from(content, {
      y: prefersReducedMotion ? 0 : (isMobile ? 20 : 35),
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      delay: 0.15,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }
}

/* ==========================================================================
   10d. TIMELINE — DRAWING LINE + PER-CARD REVEALS
   ========================================================================== */
function initTimelineAnimations() {
  const timeline = document.querySelector(".timeline");
  const progress = document.getElementById("timeline-progress");
  if (!timeline || !progress) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards = timeline.querySelectorAll(".timeline-card");

  if (!prefersReducedMotion) {
    // Line draws top-to-bottom as you scroll
    gsap.fromTo(progress,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".timeline",
          start: "top 70%",
          end: "bottom 70%",
          scrub: true
        }
      }
    );
  }

  if (!cards.length) return;

  cards.forEach(card => {
    const num = card.querySelector(".timeline-num");
    const date = card.querySelector(".timeline-date");
    const h4 = card.querySelector("h4");
    const p = card.querySelector("p");
    const dot = card.querySelector(".timeline-dot");

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: "top 85%",
        toggleActions: "play none none reverse"
      }
    });

    tl.fromTo(card,
      { opacity: 0, y: prefersReducedMotion ? 0 : 30, scale: prefersReducedMotion ? 1 : 0.97 },
      {
        opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "power3.out",
        onComplete: () => clearHoverTransforms(card),
        onReverseComplete: () => clearHoverTransforms(card)
      }
    );

    if (prefersReducedMotion) return;

    if (dot) tl.from(dot, { scale: 0.6, opacity: 0, duration: 0.4, ease: "back.out(2)" }, "-=0.45");
    if (num) tl.from(num, { y: 18, opacity: 0, duration: 0.5, ease: "power2.out" }, "-=0.35");
    if (date) tl.from(date, { y: 14, opacity: 0, duration: 0.5, ease: "power2.out" }, "-=0.3");
    if (h4) tl.from(h4, { y: 25, opacity: 0, duration: 0.5, ease: "power2.out" }, "-=0.3");
    if (p) tl.from(p, { y: 16, opacity: 0, duration: 0.5, ease: "power2.out" }, "-=0.25");
  });
}

/* ==========================================================================
   10e. WEDDING EVENTS — STAGED LEFT / CENTER / RIGHT ENTRY
   ========================================================================== */
function initEventAnimations() {
  const section = document.querySelector(".events-section");
  const cards = document.querySelectorAll(".event-card");
  if (!section || !cards.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 768;

  const title = section.querySelector(".section-title");
  const desc = section.querySelector(".section-desc");
  const tagline = section.querySelector(".section-tagline");

  if (title) {
    gsap.from(title, {
      y: prefersReducedMotion ? 0 : 30,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }
  if (desc) {
    gsap.from(desc, {
      y: prefersReducedMotion ? 0 : 18,
      opacity: 0,
      duration: 0.7,
      ease: "power2.out",
      delay: 0.1,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }
  if (tagline) {
    gsap.from(tagline, {
      y: prefersReducedMotion ? 0 : 14,
      opacity: 0,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }

  if (prefersReducedMotion) return;

  const animations = [
    { el: cards[0], from: { x: isMobile ? 0 : -40, y: isMobile ? 24 : 0 } },
    { el: cards[1], from: { y: 32, scale: 0.95 } },
    { el: cards[2], from: { x: isMobile ? 0 : 40, y: isMobile ? 24 : 0 } }
  ];

  animations.forEach((anim, i) => {
    gsap.fromTo(anim.el,
      { opacity: 0, ...anim.from },
      {
        opacity: 1, x: 0, y: 0, scale: 1, duration: 0.8, ease: "power3.out", delay: i * 0.12,
        onComplete: () => clearHoverTransforms(anim.el),
        onReverseComplete: () => clearHoverTransforms(anim.el),
        scrollTrigger: { trigger: section, start: "top 82%", toggleActions: "play none none reverse" }
      }
    );
  });
}

/* ==========================================================================
   10f. GALLERY — GRID REVEAL + FILTER RE-RENDER POP
   ========================================================================== */
function initGalleryAnimations() {
  const section = document.querySelector(".gallery-section");
  const grid = document.getElementById("gallery-grid");
  if (!section || !grid) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 768;

  const title = section.querySelector(".section-title");
  const desc = section.querySelector(".section-desc");
  const filters = section.querySelectorAll(".gallery-filter-btn");
  const items = grid.querySelectorAll(".gallery-item");

  if (title) {
    gsap.from(title, {
      y: prefersReducedMotion ? 0 : 30,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }
  if (desc) {
    gsap.from(desc, {
      y: prefersReducedMotion ? 0 : 18,
      opacity: 0,
      duration: 0.7,
      ease: "power2.out",
      delay: 0.1,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }
  if (filters.length) {
    gsap.from(filters, {
      y: prefersReducedMotion ? 0 : 14,
      opacity: 0,
      duration: 0.5,
      stagger: 0.06,
      ease: "power2.out",
      delay: 0.15,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }

  if (prefersReducedMotion || !items.length) return;

  gsap.fromTo(items,
    {
      opacity: 0,
      scale: 1.04,
      clipPath: "inset(6% 6% 6% 6% round 12px)"
    },
    {
      opacity: 1,
      scale: 1,
      clipPath: "inset(0% 0% 0% 0% round 12px)",
      duration: 0.7,
      stagger: 0.08,
      ease: "power3.out",
      scrollTrigger: { trigger: grid, start: "top 85%", toggleActions: "play none none reverse" }
    }
  );
}

/* ==========================================================================
   10g. RSVP — SUBTLE CARD REVEAL (implementation untouched)
   ========================================================================== */
function initRSVPAnimations() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rsvpCard = document.querySelector(".rsvp-single-card");

  if (rsvpCard) {
    const rsvpTl = gsap.timeline({
      scrollTrigger: {
        trigger: ".rsvp-section",
        start: "top 85%",
        toggleActions: "play none none reverse"
      }
    });

    // Card: opacity 0 -> 1, y 40 -> 0
    rsvpTl.fromTo(rsvpCard,
      { opacity: 0, y: prefersReducedMotion ? 0 : 40 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }
    );

    if (!prefersReducedMotion) {
      // "Are You Attending?" — fade + slight upward reveal
      rsvpTl.from(".rsvp-visual-content .tagline-rsvp", {
        opacity: 0, y: 18, duration: 0.5, ease: "power2.out"
      }, "-=0.35");

      // "WILL YOU JOIN US?" — fade + slight upward reveal
      rsvpTl.from(".rsvp-visual-content h3", {
        opacity: 0, y: 22, duration: 0.55, ease: "power2.out"
      }, "-=0.3");

      // Gold divider — soft fade
      rsvpTl.from(".rsvp-visual-content .rsvp-divider", {
        opacity: 0, duration: 0.45, ease: "power2.out"
      }, "-=0.28");

      // Description — fade + y reveal
      rsvpTl.from(".rsvp-visual-content > p", {
        opacity: 0, y: 16, duration: 0.5, ease: "power2.out"
      }, "-=0.3");

      // Attendance buttons — staggered fade + y reveal
      rsvpTl.from(".rsvp-card-form .radio-card", {
        opacity: 0, y: 16, duration: 0.45, stagger: 0.09, ease: "power2.out"
      }, "-=0.25");

      // Submit button — fade + subtle scale
      rsvpTl.from(".rsvp-card-form .btn-submit-full", {
        opacity: 0, scale: 0.96, duration: 0.45, ease: "power2.out"
      }, "-=0.25");

      // Deadline — fade upward
      rsvpTl.from(".rsvp-deadline", {
        opacity: 0, y: 14, duration: 0.5, ease: "power2.out"
      }, "-=0.2");
    }
  }
}

/* ==========================================================================
   10h. VENUE — REVEAL + PARALLAX IMAGE
   ========================================================================== */
function initVenueAnimations() {
  const section = document.querySelector(".venue-section");
  const card = document.querySelector(".venue-card");
  if (!section || !card) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 768;

  const title = section.querySelector(".section-title");
  const desc = section.querySelector(".section-desc");
  const venueImg = card.querySelector(".venue-img-box img");
  const map = card.querySelector(".venue-map");

  if (title) {
    gsap.from(title, {
      y: prefersReducedMotion ? 0 : 30,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }
  if (desc) {
    gsap.from(desc, {
      y: prefersReducedMotion ? 0 : 18,
      opacity: 0,
      duration: 0.7,
      ease: "power2.out",
      delay: 0.1,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }

  gsap.fromTo(card,
    {
      opacity: 0,
      y: prefersReducedMotion ? 0 : (isMobile ? 20 : 35),
      scale: prefersReducedMotion ? 1 : 0.98
    },
    {
      opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    }
  );

  if (prefersReducedMotion) return;

  if (venueImg) {
    gsap.fromTo(venueImg,
      { scale: 1.06, yPercent: -4 },
      {
        scale: 1, yPercent: 0, ease: "none",
        scrollTrigger: {
          trigger: card,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  }

  if (map) {
    gsap.from(map, {
      opacity: 0,
      scale: 0.95,
      duration: 0.7,
      ease: "power3.out",
      delay: 0.25,
      scrollTrigger: { trigger: card, start: "top 80%", toggleActions: "play none none reverse" }
    });
  }
}

/* ==========================================================================
   10i. WISHES — GRID REVEAL + RE-RENDER POP
   ========================================================================== */
function initWishesAnimations() {
  const section = document.querySelector(".wishes-section");
  const grid = document.getElementById("wishes-grid");
  if (!section || !grid) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const title = section.querySelector(".section-title");
  const desc = section.querySelector(".section-desc");
  const action = section.querySelector(".wishes-action");
  const cards = grid.querySelectorAll(".wish-card");

  if (title) {
    gsap.from(title, {
      y: prefersReducedMotion ? 0 : 30,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }
  if (desc) {
    gsap.from(desc, {
      y: prefersReducedMotion ? 0 : 18,
      opacity: 0,
      duration: 0.7,
      ease: "power2.out",
      delay: 0.1,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }
  if (action) {
    gsap.from(action, {
      y: prefersReducedMotion ? 0 : 20,
      opacity: 0,
      duration: 0.7,
      ease: "power3.out",
      delay: 0.15,
      scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" }
    });
  }

  if (prefersReducedMotion || !cards.length) return;

  gsap.fromTo(cards,
    {
      opacity: 0,
      y: 26,
      scale: 0.97
    },
    {
      opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.07, ease: "power3.out",
      onComplete: () => clearHoverTransforms(cards),
      onReverseComplete: () => clearHoverTransforms(cards),
      scrollTrigger: { trigger: grid, start: "top 85%", toggleActions: "play none none reverse" }
    }
  );
}

/* ==========================================================================
   10j. FOOTER — SOFT REVEAL
   ========================================================================== */
function initFooterAnimations() {
  const footer = document.querySelector(".footer");
  if (!footer) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth <= 768;

  const brand = footer.querySelector(".footer-brand");
  const links = footer.querySelectorAll(".footer-links li");
  const socials = footer.querySelectorAll(".social-icon");
  const contactLines = footer.querySelectorAll(".footer-contact-line");
  const copyright = footer.querySelector(".footer-bottom p");

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: footer,
      start: "top 95%",
      toggleActions: "play none none reverse"
    }
  });

  if (brand) tl.from(brand, { opacity: 0, y: prefersReducedMotion ? 0 : (isMobile ? 15 : 25), duration: 0.7, ease: "power3.out" }, 0);
  if (links.length) tl.from(links, { opacity: 0, y: prefersReducedMotion ? 0 : 14, duration: 0.5, stagger: 0.06, ease: "power2.out" }, 0.15);
  if (socials.length) tl.from(socials, { opacity: 0, scale: prefersReducedMotion ? 1 : 0.85, duration: 0.5, stagger: 0.06, ease: "back.out(1.8)" }, 0.25);
  if (contactLines.length) tl.from(contactLines, { opacity: 0, y: prefersReducedMotion ? 0 : 12, duration: 0.5, stagger: 0.06, ease: "power2.out" }, 0.3);
  if (copyright) tl.from(copyright, { opacity: 0, y: prefersReducedMotion ? 0 : 10, duration: 0.5, ease: "power2.out" }, 0.4);
}

  /* ==========================================================================
   SCROLL-LOCK HELPERS (temporary, only for lightbox / modal / mobile menu)
   ========================================================================== */
let bodyLockCount = 0;

function lockBodyScroll() {
  bodyLockCount++;
  document.body.style.overflow = "hidden";
  if (lenisInstance) lenisInstance.stop();
}

function unlockBodyScroll() {
  bodyLockCount = Math.max(0, bodyLockCount - 1);
  if (bodyLockCount === 0) {
    document.body.style.overflow = "";
    if (lenisInstance) lenisInstance.start();
  }
}

/* GSAP open/close for overlays (lightbox + wishes modal) */
function animateLightboxOpen(lightboxEl, contentEl, reducedMotion) {
  if (reducedMotion || typeof gsap === 'undefined') return;
  gsap.fromTo(contentEl,
    { opacity: 0, scale: 0.94 },
    { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" }
  );
}

function animateLightboxClose(lightboxEl, contentEl) {
  if (typeof gsap === 'undefined') return;
  const closeTl = gsap.timeline({
    onComplete: () => {
      lightboxEl.classList.remove("active");
      unlockBodyScroll();
      gsap.set(contentEl, { clearProps: "opacity,transform" });
    }
  });
  closeTl.to(contentEl, { opacity: 0, scale: 0.94, duration: 0.22, ease: "power2.in" });
}

function animateModalOpen(modalEl, contentEl, reducedMotion) {
  if (reducedMotion || typeof gsap === 'undefined') return;
  gsap.fromTo(contentEl,
    { opacity: 0, y: 24, scale: 0.96 },
    { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "power3.out" }
  );
}

function animateModalClose(modalEl, contentEl) {
  if (typeof gsap === 'undefined') {
    modalEl.classList.remove("active");
    unlockBodyScroll();
    return;
  }
  const closeTl = gsap.timeline({
    onComplete: () => {
      modalEl.classList.remove("active");
      unlockBodyScroll();
      gsap.set(contentEl, { clearProps: "opacity,transform" });
    }
  });
  closeTl.to(contentEl, { opacity: 0, y: 18, scale: 0.96, duration: 0.22, ease: "power2.in" });
}

/* ==========================================================================
   PARALLAX EFFECTS (story badge float + hero mouse parallax)
   ========================================================================== */
function initParallaxEffects() {
  const mm = gsap.matchMedia();

  // Story badge drifts upward as the story scrolls past (desktop only)
  mm.add("(prefers-reduced-motion: no-preference) and (min-width: 769px)", () => {
    const badge = document.querySelector(".story-img-badge");
    if (!badge) return;
    gsap.to(badge, {
      y: -10,
      ease: "none",
      scrollTrigger: {
        trigger: ".story-section",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
    return () => {};
  });

  initMouseParallax();
}

/* Mouse Parallax for Desktop Hero (Subtle 5-8px Max Movement) */
function initMouseParallax() {
  if (window.innerWidth <= 1024) return;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  const hero = document.querySelector(".hero");
  const heroImgFrame = document.querySelector(".hero-img-frame");
  if (!hero || !heroImgFrame) return;

  hero.addEventListener("mousemove", (e) => {
    const { clientX, clientY } = e;
    const moveX = (clientX - window.innerWidth / 2) * 0.012; // ~6px max
    const moveY = (clientY - window.innerHeight / 2) * 0.012; // ~6px max
    gsap.to(heroImgFrame, {
      x: moveX,
      y: moveY,
      duration: 0.8,
      ease: "power2.out"
    });
  });
}

/* Lenis Silk-Smooth Momentum Scroll (Synchronized with GSAP) */
let lenisInstance = null;

function initSmoothScroll() {
  if (typeof Lenis === 'undefined') return;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  lenisInstance = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.0,
    smoothTouch: false, // Keep mobile touch 100% native
    touchMultiplier: 2.0,
  });

  function raf(time) {
    lenisInstance.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  if (typeof ScrollTrigger !== 'undefined') {
    lenisInstance.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenisInstance.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }
}
