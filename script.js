(() => {
  "use strict";

  const config = window.weddingConfig || {};
  const $ = (selector) => document.querySelector(selector);
  const openingScreen = $("#openingScreen");
  const invitationContent = $("#invitationContent");
  const openButton = $("#openInvitation");
  const audio = $("#weddingAudio");
  const musicToggle = $("#musicToggle");
  const musicControl = $("#musicControl");
  const volume = $("#musicVolume");
  const toast = $("#toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3600);
  }

  function setText(selector, value, fallback) {
    const node = $(selector);
    if (node) node.textContent = value || fallback;
  }

  function applyConfig() {
    document.querySelectorAll("[data-config]").forEach((node) => {
      const key = node.dataset.config;
      if (config[key]) node.textContent = config[key];
    });

    const image = $("#coupleImage");
    if (image && config.coupleImage) image.src = config.coupleImage;

    setText("#venueName", config.venueName, "أضف اسم القاعة هنا");
    setText("#venueAddress", config.venueAddress, "أضف عنوان القاعة هنا");

    const mapButton = $("#mapButton");
    const mapPlaceholder = $("#mapPlaceholder");
    if (config.googleMapsLink && mapButton) {
      mapButton.href = config.googleMapsLink;
      mapButton.classList.remove("is-hidden");
      mapPlaceholder.classList.add("is-hidden");
    }

    if (config.weddingDate) {
      const date = new Date(config.weddingDate);
      if (!Number.isNaN(date.getTime())) {
        setText("#weddingDateText", new Intl.DateTimeFormat("ar-EG", {
          year: "numeric", month: "long", day: "numeric"
        }).format(date), "أضف تاريخ الفرح هنا");
      } else {
        setText("#weddingDateText", "راجع صيغة التاريخ في config.js", "");
      }
    } else {
      setText("#weddingDateText", "أضف تاريخ الفرح هنا", "");
    }
  }

  function startCountdown() {
    const note = $("#countdownNote");
    const fields = { days: $("#days"), hours: $("#hours"), minutes: $("#minutes"), seconds: $("#seconds") };
    if (!config.weddingDate) {
      note.textContent = "موعدنا قريبًا";
      return;
    }
    const target = new Date(config.weddingDate).getTime();
    if (Number.isNaN(target)) {
      note.textContent = "أضف التاريخ بصيغة صحيحة في config.js";
      return;
    }

    function update() {
      const remaining = target - Date.now();
      if (remaining <= 0) {
        Object.values(fields).forEach((field) => { if (field) field.textContent = "00"; });
        note.textContent = "اليوم يوم فرحتنا! ♥";
        return;
      }
      const seconds = Math.floor(remaining / 1000);
      const values = {
        days: Math.floor(seconds / 86400),
        hours: Math.floor((seconds % 86400) / 3600),
        minutes: Math.floor((seconds % 3600) / 60),
        seconds: seconds % 60
      };
      Object.entries(values).forEach(([key, value]) => {
        if (fields[key]) fields[key].textContent = String(value).padStart(2, "0");
      });
      note.textContent = "كل ثانية تقربنا من لقائكم";
      window.setTimeout(update, 1000);
    }
    update();
  }

  function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-revealed"));
      return;
    }
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
  }

  function createPetals() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer = $("#petalLayer");
    if (!layer) return;
    for (let i = 0; i < 9; i++) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration = `${12 + Math.random() * 11}s`;
      petal.style.animationDelay = `${Math.random() * 12}s`;
      petal.style.setProperty("--drift", `${Math.round(Math.random() * 150 - 75)}px`);
      layer.appendChild(petal);
    }
  }

  async function startMusic() {
    if (!config.musicPath) {
      showToast("أضف مسار ملف الموسيقى في config.js أولًا.");
      return;
    }
    if (!audio.src || !audio.src.endsWith(encodeURI(config.musicPath))) {
      audio.src = config.musicPath;
    }
    audio.volume = Number(volume.value);
    try {
      await audio.play();
      musicToggle.classList.add("is-playing");
      musicToggle.setAttribute("aria-label", "إيقاف الموسيقى");
      musicToggle.textContent = "Ⅱ";
    } catch (error) {
      musicToggle.classList.remove("is-playing");
      showToast("أضف ملف MP3 إلى assets/music باسم wedding-song.mp3 لتشغيل الموسيقى.");
    }
  }

  function initMusic() {
    audio.volume = Number(volume.value);
    musicToggle.addEventListener("click", async () => {
      if (audio.paused) await startMusic();
      else {
        audio.pause();
        musicToggle.classList.remove("is-playing");
        musicToggle.setAttribute("aria-label", "تشغيل الموسيقى");
        musicToggle.textContent = "♫";
      }
    });
    volume.addEventListener("input", () => { audio.volume = Number(volume.value); });
    audio.addEventListener("error", () => {
      musicToggle.classList.remove("is-playing");
      musicToggle.textContent = "♫";
    });
  }

  openButton.addEventListener("click", async () => {
    document.body.classList.remove("locked");
    openingScreen.classList.add("is-open");
    invitationContent.classList.add("is-visible");
    invitationContent.setAttribute("aria-hidden", "false");
    musicControl.classList.add("is-visible");
    initReveal();
    createPetals();
    // التشغيل يبدأ فقط بعد نقرة المستخدم، وفق سياسات المتصفحات.
    await startMusic();
    window.setTimeout(() => openingScreen.setAttribute("aria-hidden", "true"), 1100);
  });

  applyConfig();
  startCountdown();
  initMusic();
  document.body.classList.add("locked");
})();
