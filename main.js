/* Shamshod & Sevinchxon — interaktiv qism */

(function () {
  "use strict";

  var body = document.body;

  /* ---------- taklifnoma ---------- */
  var opener = document.getElementById("opener");
  var sealBtn = document.getElementById("sealBtn");

  function openInvitation() {
    if (!opener || opener.classList.contains("open")) return;
    opener.classList.add("open");
    body.classList.remove("locked");
    startMusic();
    window.setTimeout(function () {
      if (opener && opener.parentNode) opener.parentNode.removeChild(opener);
    }, 1800);
  }

  if (sealBtn) {
    sealBtn.addEventListener("click", openInvitation);
    sealBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openInvitation();
      }
    });
  }

  /* ---------- musiqa ---------- */
  var music = document.getElementById("weddingMusic");
  var musicBtn = document.getElementById("musicBtn");
  var musicWanted = false;   // taklifnoma ochilgandan keyin musiqa yangrashi kerak
  var musicByGuest = false;  // mehmon o'zi o'chirib qo'ygan

  function syncMusicButton() {
    if (!music || !musicBtn) return;
    var on = !music.muted && !music.paused;
    musicBtn.classList.toggle("is-on", on);
    musicBtn.classList.toggle("is-call", musicWanted && !musicByGuest && !on);
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    musicBtn.setAttribute(
      "aria-label",
      on ? "Musiqa ovozini o\\u2018chirish" : "Musiqa ovozini yoqish"
    );
  }

  // Telefonlar va ilova ichidagi brauzerlar ovozni faqat teginishdan keyin qo'yadi,
  // shuning uchun har bir urinishni qayta-qayta tekshiramiz.
  function playMusic() {
    if (!music || musicByGuest) return;
    if (!music.muted && !music.paused) return;

    music.muted = false;
    if (music.readyState === 0) {
      try { music.load(); } catch (err) {}
    }

    var attempt;
    try {
      attempt = music.play();
    } catch (err) {
      syncMusicButton();
      return;
    }

    if (attempt && typeof attempt.then === "function") {
      attempt.then(function () {
        syncMusicButton();
      }, function () {
        // Brauzer hali ruxsat bermadi: tugma "bos" holatida qoladi va keyingi teginishda yana urinamiz.
        syncMusicButton();
      });
    }
    syncMusicButton();
  }

  function startMusic() {
    musicWanted = true;
    musicByGuest = false;
    playMusic();
  }

  if (music) {
    // Jimgina avtomatik ijro: ba'zi brauzerlar faqat shunga ruxsat beradi.
    music.muted = true;
    var auto = music.play();
    if (auto && typeof auto.catch === "function") auto.catch(function () {});

    music.addEventListener("play", syncMusicButton);
    music.addEventListener("playing", syncMusicButton);
    music.addEventListener("pause", syncMusicButton);
    music.addEventListener("volumechange", syncMusicButton);
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", function () {
      if (!music) return;
      if (!music.paused && !music.muted) {
        musicByGuest = true;
        music.muted = true;
      } else {
        musicByGuest = false;
        musicWanted = true;
        playMusic();
      }
      syncMusicButton();
    });
  }

  // Taklifnoma ochilgach, ekranga har qanday teginish musiqani ishga tushirishga urinadi.
  function nudgeMusic() {
    if (musicWanted && !musicByGuest) playMusic();
  }
  document.addEventListener("pointerdown", nudgeMusic, { passive: true });
  document.addEventListener("touchstart", nudgeMusic, { passive: true });
  document.addEventListener("keydown", nudgeMusic);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) nudgeMusic();
  });

  syncMusicButton();

  /* ---------- sanoq ---------- */
  var target = new Date("2026-12-12T18:00:00+05:00").getTime();
  var els = {
    days: document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins: document.getElementById("cd-mins"),
    secs: document.getElementById("cd-secs")
  };

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function tick() {
    if (!els.days) return;
    var diff = target - Date.now();
    if (diff < 0) diff = 0;
    var s = Math.floor(diff / 1000);
    els.days.textContent = Math.floor(s / 86400);
    els.hours.textContent = pad(Math.floor((s % 86400) / 3600));
    els.mins.textContent = pad(Math.floor((s % 3600) / 60));
    els.secs.textContent = pad(s % 60);
  }
  tick();
  window.setInterval(tick, 1000);

  /* ---------- ochilish animatsiyasi ---------- */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    items.forEach(function (el) {
      io.observe(el);
    });
  } else {
    items.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* ---------- javob formasi ---------- */
  var form = document.getElementById("rsvpForm");
  var done = document.getElementById("rsvpDone");
  var doneText = document.getElementById("doneText");
  var error = document.getElementById("formError");

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      error.textContent = "";

      var name = form.querySelector("#name");
      var email = form.querySelector("#email");
      var attending = form.querySelector('input[name="attending"]:checked');

      if (!name.value.trim()) {
        error.textContent = "Iltimos, ismingizni yozing.";
        name.focus();
        return;
      }
      if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        error.textContent = "Iltimos, to\u2018g\u2018ri elektron pochta manzilini kiriting.";
        email.focus();
        return;
      }

      var first = name.value.trim().split(/\s+/)[0];
      var yes = !attending || attending.value === "yes";
      doneText.textContent = yes
        ? "Rahmat, " + first + ". Javobingiz qabul qilindi \u2014 12-dekabr kuni sizni intiqlik bilan kutamiz."
        : "Xabar uchun rahmat, " + first + ". Sizni sog\u2018inamiz \u2014 raqs maydonidan siz uchun ham qadah ko\u2018taramiz.";

      form.hidden = true;
      done.hidden = false;
      done.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }
})();
