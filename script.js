(function () {
  "use strict";

  const data = window.archiveData;
  const $ = (id) => document.getElementById(id);
  const create = (tag, className) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    return element;
  };
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduceMotion = () => reduceMotionQuery.matches;

  let introTimers = [];
  let messageTimers = [];
  let quizIndex = 0;
  let quizScore = 0;
  let finalSparked = false;

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value || "";
  }

  function formatDuration(startDate, detailed = false) {
    const start = new Date(`${startDate}T00:00:00`);
    const now = new Date();
    let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
    let anchor = new Date(start);
    anchor.setMonth(start.getMonth() + months);
    if (anchor > now) {
      months -= 1;
      anchor = new Date(start);
      anchor.setMonth(start.getMonth() + months);
    }
    const days = Math.max(0, Math.floor((now - anchor) / 86400000));
    const monthText = `${months} month${months === 1 ? "" : "s"}`;
    if (!detailed || days === 0) return monthText;
    return `${monthText}, ${days} day${days === 1 ? "" : "s"}`;
  }

  function template(text) {
    return String(text)
      .replaceAll("{{duration}}", formatDuration(data.friendship.startDate))
      .replaceAll("{{durationDetailed}}", formatDuration(data.friendship.startDate, true));
  }

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  }

  function populateText() {
    document.title = data.page.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", data.page.description);
    setText("skip-intro", data.opening.skip);
    setText("opening-folder-label", data.opening.folderLabel);
    setText("open-archive", data.opening.button);
    setText("hero-title", data.hero.title);
    setText("hero-message", data.hero.message);
    setText("hero-scroll", data.hero.scrollLabel);
    setText("progression-title", data.friendship.progressionTitle);
    setText("meeting-title", data.firstMeeting.title);
    setText("meeting-summary", `${data.firstMeeting.date} — ${data.firstMeeting.summary}`);
    setText("timeline-title", data.timeline.title);
    setText("discord-title", data.discordEra.title);
    setText("discord-subtitle", data.discordEra.subtitle);
    setText("photos-title", data.photos.title);
    setText("photos-subtitle", data.photos.subtitle);
    setText("appreciation-title", data.appreciation.title);
    setText("appreciation-subtitle", data.appreciation.subtitle);
    setText("difficult-title", data.difficult.title);
    setText("quiz-title", data.quiz.title);
    setText("quiz-subtitle", data.quiz.subtitle);
    setText("capsules-title", data.capsules.title);
    setText("message-title", data.mainMessage.title);
    setText("skip-message", data.mainMessage.skipButton);
    setText("replay-message", data.mainMessage.replayButton);
    setText("final-intro", data.final.intro);
    setText("final-sequence", data.final.sequence);
    setText("final-message", data.final.message);
    setText("final-badge", data.final.badge);
    setText("replay-archive", data.final.replayButton);
    setText("view-moments", data.final.momentsButton);
    setText("read-message-final", data.final.messageButton);
    setText("play-quiz-final", data.final.quizButton);
    setText("melody-prompt-text", data.melody.prompt);
    setText("melody-prompt-play", data.melody.playPrompt);
    setText("melody-prompt-skip", data.melody.skipPrompt);
    setText("melody-title", data.melody.title);
    setText("melody-mute", "Mute");
    setText("footer-line", data.footer.line);
    setText("footer-note", data.footer.note);
    setText("footer-year", new Date().getFullYear());
    setText("lock-archive", data.privacy.lockButton);
  }

  function buildHeroBadges() {
    const wrapper = $("hero-badges");
    wrapper.innerHTML = "";
    data.hero.badges.forEach((badge) => {
      const item = create("span", "archive-badge");
      item.textContent = template(badge);
      wrapper.appendChild(item);
    });
  }

  function buildProgression() {
    const wrapper = $("progression-list");
    wrapper.innerHTML = "";
    data.friendship.stages.forEach((stage, index) => {
      const card = create("article", "stage-card reveal-item");
      card.innerHTML = `
        <span class="stage-node">${index + 1}</span>
        <span>
          <h3>${stage.title}</h3>
          <p>${stage.detail}</p>
        </span>
      `;
      wrapper.appendChild(card);
    });
  }

  function buildMeetingRecord() {
    const wrapper = $("meeting-record");
    wrapper.innerHTML = "";
    data.firstMeeting.fields.forEach((field) => {
      const row = create("div", "record-row");
      row.innerHTML = `<span>${field.label}</span><strong>${template(field.value)}</strong>`;
      wrapper.appendChild(row);
    });
  }

  function buildTimeline() {
    const wrapper = $("timeline-list");
    wrapper.innerHTML = "";
    data.timeline.events.forEach((event) => {
      const item = create("article", "timeline-item reveal-item");
      item.innerHTML = `
        <span class="timeline-time">${event.time}</span>
        <h3>${event.title}</h3>
        <p>${event.detail}</p>
      `;
      wrapper.appendChild(item);
    });
  }

  function buildDiscordCards() {
    const wrapper = $("discord-cards");
    wrapper.innerHTML = "";
    data.discordEra.cards.forEach((card) => {
      const item = create("article", "discord-card reveal-item");
      item.innerHTML = `
        <span class="discord-icon" aria-hidden="true">${card.icon}</span>
        <h3>${card.title}</h3>
        <p>${card.detail}</p>
      `;
      wrapper.appendChild(item);
    });
  }

  function buildPhotos() {
    const wrapper = $("photo-grid");
    wrapper.innerHTML = "";
    data.photos.items.forEach((photo) => {
      const button = create("button", "photo-card reveal-item");
      button.type = "button";
      button.style.setProperty("--photo-rotation", `${Number(photo.rotation || 0)}deg`);
      button.setAttribute("aria-label", `${photo.label}: ${photo.caption}`);
      if (!photo.enabled) {
        button.innerHTML = `
          <div class="photo-placeholder">
            <span>
              <strong>${photo.label}</strong>
              <small>${photo.caption}</small>
            </span>
          </div>
        `;
        button.addEventListener("click", () => openPlaceholder(photo));
        wrapper.appendChild(button);
        return;
      }

      button.innerHTML = `
        <div class="photo-real">
          <img class="blur" src="${photo.src}" alt="" loading="lazy" aria-hidden="true" />
          <img class="main-photo" src="${photo.src}" alt="${photo.alt}" loading="lazy" decoding="async" />
        </div>
        <h3>${photo.label}</h3>
        <p>${photo.caption}</p>
      `;
      button.querySelectorAll("img").forEach((img) => {
        img.addEventListener("error", () => {
          button.innerHTML = `
            <div class="photo-placeholder">
              <span>
                <strong>${photo.label}</strong>
                <small>${photo.caption}</small>
              </span>
            </div>
          `;
        }, { once: true });
      });
      button.addEventListener("click", () => openPhoto(photo));
      wrapper.appendChild(button);
    });
  }

  function openPlaceholder(photo) {
    $("lightbox-image").classList.add("hidden");
    $("lightbox-caption").textContent = `${photo.label} — ${photo.caption}`;
    $("lightbox").classList.remove("hidden");
    document.body.classList.add("no-scroll");
    $("lightbox-close").focus();
  }

  function openPhoto(photo) {
    const image = $("lightbox-image");
    image.classList.remove("hidden");
    image.src = photo.src;
    image.alt = photo.alt;
    image.style.setProperty("--photo-rotation", `${Number(photo.rotation || 0)}deg`);
    $("lightbox-caption").textContent = `${photo.label} — ${photo.caption}`;
    $("lightbox").classList.remove("hidden");
    document.body.classList.add("no-scroll");
    $("lightbox-close").focus();
  }

  function initLightbox() {
    const close = () => {
      $("lightbox").classList.add("hidden");
      $("lightbox-image").src = "";
      document.body.classList.remove("no-scroll");
    };
    $("lightbox-close").addEventListener("click", close);
    $("lightbox").addEventListener("click", (event) => {
      if (event.target === $("lightbox")) close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !$("lightbox").classList.contains("hidden")) close();
    });
  }

  function buildAppreciation() {
    const wrapper = $("appreciation-grid");
    wrapper.innerHTML = "";
    data.appreciation.cards.forEach((card) => {
      const button = create("button", "app-card reveal-item");
      button.type = "button";
      button.setAttribute("role", "listitem");
      button.setAttribute("aria-expanded", "false");
      button.innerHTML = `
        <span class="app-icon" aria-hidden="true">${card.icon}</span>
        <h3>${card.title}</h3>
        <p>${card.text}</p>
      `;
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(open));
      });
      wrapper.appendChild(button);
    });
  }

  function buildDifficultLines() {
    const wrapper = $("difficult-lines");
    wrapper.innerHTML = "";
    data.difficult.lines.forEach((line) => {
      const p = create("p", "reveal-item");
      p.textContent = line;
      wrapper.appendChild(p);
    });
  }

  function buildCapsules() {
    const wrapper = $("capsule-grid");
    wrapper.innerHTML = "";
    data.capsules.items.forEach((capsule) => {
      const button = create("button", "capsule reveal-item");
      button.type = "button";
      button.setAttribute("aria-expanded", "false");
      button.innerHTML = `
        <h3>${capsule.title}</h3>
        <p class="capsule-message">${capsule.message}</p>
      `;
      button.addEventListener("click", () => {
        const open = !button.classList.contains("open");
        button.classList.toggle("open", open);
        button.setAttribute("aria-expanded", String(open));
      });
      wrapper.appendChild(button);
    });
  }

  function renderQuiz() {
    const area = $("quiz-area");
    const progress = $("quiz-progress");
    progress.innerHTML = `<span style="width: ${(quizIndex / data.quiz.questions.length) * 100}%"></span>`;
    if (quizIndex >= data.quiz.questions.length) {
      progress.innerHTML = `<span style="width: 100%"></span>`;
      area.innerHTML = `
        <h3>${data.quiz.finalTitle}</h3>
        <p>${data.quiz.finalStatus}</p>
        <p class="quiz-feedback">${data.quiz.achievement}</p>
        <p>Score: ${quizScore}/${data.quiz.questions.length}</p>
        <button class="primary-button" id="quiz-replay" type="button">${data.quiz.replayButton}</button>
      `;
      $("quiz-replay").addEventListener("click", resetQuiz);
      return;
    }

    const current = data.quiz.questions[quizIndex];
    area.innerHTML = `
      <p class="timeline-time">Question ${quizIndex + 1} of ${data.quiz.questions.length}</p>
      <h3>${current.question}</h3>
      <div class="quiz-options"></div>
      <p class="quiz-feedback" id="quiz-feedback" aria-live="polite"></p>
    `;
    const options = area.querySelector(".quiz-options");
    current.options.forEach((option) => {
      const button = create("button", "quiz-option");
      button.type = "button";
      button.textContent = option;
      button.addEventListener("click", () => answerQuiz(button, option));
      options.appendChild(button);
    });
  }

  function answerQuiz(button, option) {
    const current = data.quiz.questions[quizIndex];
    const correct = option === current.answer;
    button.classList.add(correct ? "correct" : "incorrect");
    if (correct) quizScore += 1;
    $("quiz-feedback").textContent = correct ? current.feedback : `Archive note: ${current.answer}`;
    document.querySelectorAll(".quiz-option").forEach((optionButton) => {
      optionButton.disabled = true;
      if (optionButton.textContent === current.answer) optionButton.classList.add("correct");
    });
    window.setTimeout(() => {
      quizIndex += 1;
      renderQuiz();
    }, reduceMotion() ? 200 : 900);
  }

  function resetQuiz() {
    quizIndex = 0;
    quizScore = 0;
    renderQuiz();
    scrollToSection("quiz");
  }

  function revealMessage(instant = false) {
    messageTimers.forEach((timer) => clearTimeout(timer));
    messageTimers = [];
    const target = $("terminal-message");
    target.textContent = "";
    const text = data.mainMessage.text;
    if (instant || reduceMotion()) {
      target.textContent = text;
      return;
    }
    [...text].forEach((char, index) => {
      messageTimers.push(window.setTimeout(() => {
        target.textContent += char;
      }, index * 14));
    });
  }

  function initMessageControls() {
    $("skip-message").addEventListener("click", () => revealMessage(true));
    $("replay-message").addEventListener("click", () => {
      scrollToSection("message");
      revealMessage();
    });
  }

  function initOpening() {
    const opening = $("opening");
    const line = $("opening-line");
    const folder = document.querySelector(".archive-folder");
    const openButton = $("open-archive");

    const showReady = () => {
      folder.classList.add("ready");
      openButton.classList.remove("hidden");
      openButton.focus({ preventScroll: true });
    };

    const runIntro = () => {
      introTimers.forEach((timer) => clearTimeout(timer));
      introTimers = [];
      if (reduceMotion()) {
        line.textContent = data.opening.lines[data.opening.lines.length - 1];
        line.classList.add("show");
        showReady();
        return;
      }
      data.opening.lines.forEach((text, index) => {
        introTimers.push(window.setTimeout(() => {
          line.classList.remove("show");
          introTimers.push(window.setTimeout(() => {
            line.textContent = text;
            line.classList.add("show");
            if (index === data.opening.lines.length - 1) showReady();
          }, 160));
        }, index * 1350));
      });
    };

    const enterSite = () => {
      introTimers.forEach((timer) => clearTimeout(timer));
      introTimers = [];
      opening.classList.add("fade-out");
      $("site").classList.remove("hidden");
      requestAnimationFrame(() => $("site").classList.add("visible"));
      revealMessage();
      document.dispatchEvent(new CustomEvent("archive:entered"));
      window.setTimeout(() => opening.setAttribute("aria-hidden", "true"), reduceMotion() ? 0 : 560);
    };

    $("skip-intro").addEventListener("click", enterSite);
    openButton.addEventListener("click", enterSite);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !opening.classList.contains("fade-out")) enterSite();
    });
    runIntro();
  }

  function initMelody() {
    const player = $("melody-player");
    const prompt = $("melody-prompt");
    const audio = $("audio");
    const toggle = $("melody-toggle");
    const mute = $("melody-mute");
    const volume = $("melody-volume");
    let playing = false;

    const unavailable = () => {
      prompt.classList.add("hidden");
      player.classList.add("hidden");
      player.dataset.available = "false";
    };

    if (!data.melody.enabled) {
      unavailable();
      return;
    }

    audio.src = data.melody.src;
    audio.loop = true;
    audio.preload = "metadata";
    audio.volume = 0.3;
    volume.value = "0.3";
    player.dataset.available = "true";
    toggle.setAttribute("aria-label", data.melody.playLabel);
    mute.setAttribute("aria-label", data.melody.muteLabel);
    mute.textContent = "Mute";

    const showPlayer = () => {
      prompt.classList.add("hidden");
      player.classList.remove("hidden");
    };

    const play = () => {
      showPlayer();
      audio.play().catch(unavailable);
    };

    $("melody-prompt-play").addEventListener("click", play);
    $("melody-prompt-skip").addEventListener("click", showPlayer);
    document.addEventListener("archive:entered", () => {
      if (player.dataset.available === "true") prompt.classList.remove("hidden");
    });

    toggle.addEventListener("click", () => {
      if (playing) {
        audio.pause();
        playing = false;
        player.classList.remove("playing");
        toggle.setAttribute("aria-label", data.melody.playLabel);
        return;
      }
      play();
    });

    audio.addEventListener("play", () => {
      playing = true;
      player.classList.add("playing");
      toggle.setAttribute("aria-label", data.melody.pauseLabel);
    });
    audio.addEventListener("pause", () => {
      playing = false;
      player.classList.remove("playing");
      toggle.setAttribute("aria-label", data.melody.playLabel);
    });
    audio.addEventListener("error", unavailable);
    mute.addEventListener("click", () => {
      audio.muted = !audio.muted;
      mute.textContent = audio.muted ? "Unmute" : "Mute";
      mute.setAttribute("aria-label", audio.muted ? data.melody.unmuteLabel : data.melody.muteLabel);
    });
    volume.addEventListener("input", () => {
      audio.volume = Number(volume.value);
    });
  }

  function initFinal() {
    $("replay-archive").addEventListener("click", () => {
      $("site").classList.add("hidden");
      $("site").classList.remove("visible");
      $("opening").classList.remove("fade-out");
      $("opening").removeAttribute("aria-hidden");
      window.scrollTo({ top: 0, behavior: "auto" });
    });
    $("view-moments").addEventListener("click", () => scrollToSection("moments"));
    $("read-message-final").addEventListener("click", () => {
      scrollToSection("message");
      revealMessage();
    });
    $("play-quiz-final").addEventListener("click", resetQuiz);
  }

  function initPrivacy() {
    if (!data.privacy.enabled) return false;
    setText("privacy-title", data.privacy.title);
    setText("privacy-description", data.privacy.description);
    setText("privacy-input-label", data.privacy.inputLabel);
    setText("privacy-submit", data.privacy.unlockButton);
    setText("lock-archive", data.privacy.lockButton);
    $("privacy-gate").classList.remove("hidden");
    document.body.classList.add("privacy-active");
    $("lock-archive").classList.remove("hidden");
    return true;
  }

  function initReveal() {
    const targets = document.querySelectorAll(".reveal-zone, .reveal-item");
    if (reduceMotion()) {
      targets.forEach((target) => target.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        if (entry.target.id === "final" && !finalSparked) {
          finalSparked = true;
          launchSparks(70);
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    targets.forEach((target) => observer.observe(target));
  }

  function pauseDecorations() {
    document.addEventListener("visibilitychange", () => {
      const state = document.hidden ? "paused" : "running";
      document.querySelectorAll(".scan-line, .particle-field, .loading-rail span, .wave-button span").forEach((element) => {
        element.style.animationPlayState = state;
      });
    });
  }

  function launchSparks(count = 70) {
    if (reduceMotion()) return;
    const layer = $("spark-layer");
    layer.innerHTML = "";
    for (let i = 0; i < count; i += 1) {
      const spark = create("span", "spark");
      spark.style.left = `${Math.random() * 100}%`;
      spark.style.setProperty("--drift", `${(Math.random() - 0.5) * 180}px`);
      spark.style.setProperty("--duration", `${2.2 + Math.random() * 1.8}s`);
      spark.style.animationDelay = `${Math.random() * 0.6}s`;
      layer.appendChild(spark);
    }
    window.setTimeout(() => { layer.innerHTML = ""; }, 4400);
  }

  function boot() {
    populateText();
    buildHeroBadges();
    buildProgression();
    buildMeetingRecord();
    buildTimeline();
    buildDiscordCards();
    buildPhotos();
    buildAppreciation();
    buildDifficultLines();
    buildCapsules();
    renderQuiz();
    initLightbox();
    initMessageControls();
    initOpening();
    initMelody();
    initFinal();
    initPrivacy();
    initReveal();
    pauseDecorations();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
