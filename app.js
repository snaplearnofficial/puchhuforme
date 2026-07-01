// Safe Space Web Application Logic
document.addEventListener("DOMContentLoaded", () => {
  // ==========================================================================
  // CONFIGURATION & STATE STORAGE ENGINE
  // ==========================================================================
  let loveConfig = {};

  function loadConfig() {
    const saved = localStorage.getItem("safe_space_config");
    if (saved) {
      try {
        loveConfig = JSON.parse(saved);
        // Auto-migrate name if it was set to the old default
        if (loveConfig.names && (loveConfig.names.boyfriendName === "Alex" || !loveConfig.names.boyfriendName)) {
          loveConfig.names.boyfriendName = "Anik";
          saveConfig();
        }
        // Auto-migrate music track if it was set to the old defaults
        if (loveConfig.musicUrl === "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" || 
            loveConfig.musicUrl === "assets/phir_bhi_tumko_chahunga.mp3" ||
            loveConfig.musicUrl === "R29-R21g-40") {
          loveConfig.musicUrl = "assets/phir_bhi_tumko_chahunga.webm";
          saveConfig();
        }
      } catch (e) {
        console.error("Error reading storage", e);
        loveConfig = { ...window.DEFAULT_SAFE_SPACE_CONFIG };
      }
    } else {
      loveConfig = { ...window.DEFAULT_SAFE_SPACE_CONFIG };
      // Let's add default boyfriend name if missing
      if (!loveConfig.names.boyfriendName) {
        loveConfig.names.boyfriendName = "Anik";
      }
      saveConfig();
    }
  }

  function saveConfig() {
    localStorage.setItem("safe_space_config", JSON.stringify(loveConfig));
  }

  // ==========================================================================
  // DOM ELEMENTS REFERENCES
  // ==========================================================================
  const welcomeSubtitle = document.getElementById("welcomeSubtitle");
  const worryTextarea = document.getElementById("worryTextarea");
  const charCount = document.getElementById("charCount");
  const releaseWorryBtn = document.getElementById("releaseWorryBtn");
  const dissolveTextOverlay = document.getElementById("dissolveTextOverlay");
  const envelopesGrid = document.getElementById("envelopesGrid");
  
  // Audio Controls
  const musicController = document.getElementById("musicController");
  const bgMusic = document.getElementById("bgMusic");

  // Countdown & Birthday elements
  const birthdayCountdownBox = document.getElementById("birthdayCountdownBox");
  const birthdayUnlockedBox = document.getElementById("birthdayUnlockedBox");
  const giftBoxBtn = document.getElementById("giftBoxBtn");
  const birthdayDesc = document.getElementById("birthdayDesc");
  
  // Timer clock elements
  const daysVal = document.getElementById("daysVal");
  const hoursVal = document.getElementById("hoursVal");
  const minsVal = document.getElementById("minsVal");
  const secsVal = document.getElementById("secsVal");

  // Comfort Letter Modal
  const comfortLetterModal = document.getElementById("comfortLetterModal");
  const closeLetterModal = document.getElementById("closeLetterModal");
  const letterTitle = document.getElementById("letterTitle");
  const letterText = document.getElementById("letterText");
  const signatureName = document.getElementById("signatureName");

  // Birthday Surprise Modal
  const birthdayModal = document.getElementById("birthdayModal");
  const closeBirthdayModal = document.getElementById("closeBirthdayModal");
  const birthdayLetterContent = document.getElementById("birthdayLetterContent");

  // Settings Panel
  const settingsToggleBtn = document.getElementById("settingsToggleBtn");
  const settingsModal = document.getElementById("settingsModal");
  const closeSettingsModal = document.getElementById("closeSettingsModal");
  const saveSettingsBtn = document.getElementById("saveSettingsBtn");
  const resetDefaultsBtn = document.getElementById("resetDefaultsBtn");
  const exportConfigBtn = document.getElementById("exportConfigBtn");
  const importConfigFile = document.getElementById("importConfigFile");
  const importConfigTriggerBtn = document.getElementById("importConfigTriggerBtn");

  // Settings Input Fields
  const inputPartnerName = document.getElementById("inputPartnerName");
  const inputNickname = document.getElementById("inputNickname");
  const inputBirthdayDate = document.getElementById("inputBirthdayDate");
  const inputMusicUrl = document.getElementById("inputMusicUrl");
  const lettersEditorList = document.getElementById("lettersEditorList");
  const inputBirthdayLetter = document.getElementById("inputBirthdayLetter");

  // Toast Notification
  const toastNotification = document.getElementById("toastNotification");
  const toastMessage = document.getElementById("toastMessage");

  // ==========================================================================
  // GENERAL UTILITY FUNCTIONS
  // ==========================================================================
  function showToast(message, isError = false) {
    toastMessage.textContent = message;
    if (isError) {
      toastNotification.style.borderColor = "#ff5e5e";
      toastNotification.querySelector("i").className = "fa-solid fa-circle-exclamation toast-icon";
      toastNotification.querySelector("i").style.color = "#ff5e5e";
    } else {
      toastNotification.style.borderColor = "var(--primary-pink)";
      toastNotification.querySelector("i").className = "fa-solid fa-check-circle toast-icon";
      toastNotification.querySelector("i").style.color = "var(--primary-pink)";
    }
    toastNotification.classList.add("show");
    setTimeout(() => {
      toastNotification.classList.remove("show");
    }, 3000);
  }

  function escapeHtml(text) {
    if (!text) return "";
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, function(m) { return map[m]; });
  }

  // ==========================================================================
  // MAIN RENDER ENGINE
  // ==========================================================================
  function renderApp() {
    // 1. Headers & Subtitle
    welcomeSubtitle.textContent = `A cozy sanctuary made with love for ${loveConfig.names.partnerName}`;
    document.title = `${loveConfig.names.nickname}'s Safe Space`;
    document.querySelector(".hero-title").textContent = `${loveConfig.names.nickname}'s Safe Space`;

    // 2. Render Envelopes
    envelopesGrid.innerHTML = "";
    loveConfig.comfortNotes.forEach((note) => {
      const card = document.createElement("div");
      card.className = "envelope-card";
      
      card.innerHTML = `
        <div class="envelope-inner">
          <i class="fa-solid fa-heart envelope-heart-seal"></i>
          <span class="envelope-title">${escapeHtml(note.title)}</span>
        </div>
      `;

      card.addEventListener("click", () => {
        openComfortLetter(note);
      });

      envelopesGrid.appendChild(card);
    });

    // 3. Update Audio URL
    if (loveConfig.musicUrl && bgMusic.src !== window.location.origin + "/" + loveConfig.musicUrl && !bgMusic.src.endsWith(loveConfig.musicUrl)) {
      bgMusic.src = loveConfig.musicUrl;
    }
  }

  // Handle opening comfort envelope
  function openComfortLetter(note) {
    letterTitle.textContent = note.title;
    letterText.textContent = note.text;
    signatureName.textContent = loveConfig.names.boyfriendName || "Anik";
    comfortLetterModal.classList.add("open");
  }

  closeLetterModal.addEventListener("click", () => {
    comfortLetterModal.classList.remove("open");
  });

  comfortLetterModal.addEventListener("click", (e) => {
    if (e.target === comfortLetterModal) {
      comfortLetterModal.classList.remove("open");
    }
  });

  // Textarea char counter
  worryTextarea.addEventListener("input", () => {
    charCount.textContent = worryTextarea.value.length;
  });

  // ==========================================================================
  // DISSOLVING STARS CANVAS ENGINE & DISSOLVE LOGIC
  // ==========================================================================
  const canvas = document.getElementById("cosmicCanvas");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let worryParticles = [];

  function initCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", initCanvas);
  initCanvas();

  // Create background twinkling stars
  class TwinkleStar {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random();
      this.speed = Math.random() * 0.015 + 0.005;
      this.grow = Math.random() > 0.5;
    }

    update() {
      if (this.grow) {
        this.alpha += this.speed;
        if (this.alpha >= 1) this.grow = false;
      } else {
        this.alpha -= this.speed;
        if (this.alpha <= 0.1) this.grow = true;
      }
    }

    draw() {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Setup stars pool
  function setupStars() {
    stars = [];
    const count = Math.floor((canvas.width * canvas.height) / 8000);
    for (let i = 0; i < count; i++) {
      stars.push(new TwinkleStar());
    }
  }
  setupStars();

  // Worry text dissolving particles class
  class WorryParticle {
    constructor(x, y, char) {
      this.x = x;
      this.y = y;
      this.startX = x;
      this.startY = y;
      this.char = char;
      this.vx = (Math.random() - 0.5) * 1.5;
      this.vy = -(Math.random() * 1.2 + 0.4); // float upwards
      this.alpha = 1;
      this.size = Math.random() * 6 + 11; // text size
      this.wobbleSpeed = Math.random() * 0.05 + 0.01;
      this.wobbleAngle = Math.random() * Math.PI;
      this.decay = Math.random() * 0.006 + 0.004; // fade rate
      this.delay = Math.random() * 20; // staggered delay
      this.color = Math.random() > 0.4 ? "255, 117, 151" : "117, 255, 210"; // pink or teal particles
    }

    update() {
      if (this.delay > 0) {
        this.delay--;
        return;
      }
      this.x += this.vx + Math.sin(this.wobbleAngle) * 0.15;
      this.y += this.vy;
      this.wobbleAngle += this.wobbleSpeed;
      this.alpha -= this.decay;
    }

    draw() {
      if (this.delay > 0 || this.alpha <= 0) return;
      ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
      ctx.font = `bold ${this.size}px var(--font-sans)`;
      ctx.fillText(this.char, this.x, this.y);
    }
  }

  // Animation Loop
  function tickCosmic() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Update & draw background stars
    stars.forEach(s => {
      s.update();
      s.draw();
    });

    // Update & draw worry dissolving particles
    worryParticles = worryParticles.filter(p => p.alpha > 0);
    worryParticles.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(tickCosmic);
  }
  tickCosmic();

  // Worry Jar release logic (Aesthetic text dissolve)
  releaseWorryBtn.addEventListener("click", () => {
    const text = worryTextarea.value.trim();
    if (!text) {
      showToast("Write down your worries first, Puchhu!", true);
      return;
    }

    // Disable button to prevent double-clicks
    releaseWorryBtn.disabled = true;

    // 1. Calculate positions on screen
    const textRect = worryTextarea.getBoundingClientRect();
    
    // Copy text to HTML overlay overlay for exact spacing
    dissolveTextOverlay.textContent = text;
    dissolveTextOverlay.style.opacity = "1";
    worryTextarea.style.opacity = "0";

    // 2. Generate particles representing characters
    worryParticles = [];
    
    // We break the text into characters and position them based on screen layouts
    const words = text.split(" ");
    let lineX = textRect.left + 24;
    let lineY = textRect.top + 40; // start padding
    const maxLineW = textRect.width - 48;
    const charSpacing = 9.5; // average character pixel width
    const lineSpacing = 25;  // line height

    words.forEach(word => {
      const wordW = word.length * charSpacing;
      
      // Wrap lines
      if (lineX + wordW > textRect.left + maxLineW) {
        lineX = textRect.left + 24;
        lineY += lineSpacing;
      }

      for (let i = 0; i < word.length; i++) {
        const char = word[i];
        // Don't spawn empty spaces
        if (char !== " ") {
          worryParticles.push(new WorryParticle(lineX, lineY, char));
        }
        lineX += charSpacing;
      }
      lineX += charSpacing; // word gap
    });

    // 3. Fade out the HTML overlay quickly, letting canvas particles fly
    setTimeout(() => {
      dissolveTextOverlay.style.opacity = "0";
    }, 150);

    // 4. Transition back after particles dissolve completely
    setTimeout(() => {
      worryTextarea.value = "";
      charCount.textContent = "0";
      worryTextarea.style.opacity = "1";
      releaseWorryBtn.disabled = false;
      
      // Sweet comforting boyfriend message popup
      const randomCompliments = [
        "Your worries have dissolved into stars, Puchhu. Let them go. I'm right here.",
        "Take a deep breath. Whatever it is, we will face it together.",
        "You released it, Ritu. Now close your eyes and relax. You've done enough for today.",
        "Sending you a warm hug. It's going to be completely okay, my love.",
        "Your mind is a bit lighter now. Let's cozy up and rest."
      ];
      const randomMsg = randomCompliments[Math.floor(Math.random() * randomCompliments.length)];
      showToast(randomMsg);
    }, 2800);
  });

  // ==========================================================================
  // BIRTHDAY SURPRISE TIMER & CONFETTI ENGINE
  // ==========================================================================
  let timerInterval = null;

  function initBirthdayEngine() {
    if (timerInterval) clearInterval(timerInterval);
    
    checkBirthdayStatus();
    timerInterval = setInterval(checkBirthdayStatus, 1000);
  }

  function checkBirthdayStatus() {
    const bdayDate = new Date(loveConfig.birthdayDate);
    const now = new Date();
    
    const diff = bdayDate - now;

    if (diff <= 0) {
      // Birthday active/unlocked!
      clearInterval(timerInterval);
      
      birthdayCountdownBox.style.display = "none";
      birthdayUnlockedBox.style.display = "flex";
      birthdayDesc.innerHTML = `<span style="color: var(--primary-pink); font-weight: 500;">Happy Birthday Puchhu! 🎁✨ Click below to unlock your surprise letter.</span>`;
    } else {
      // Still counting down
      birthdayCountdownBox.style.display = "block";
      birthdayUnlockedBox.style.display = "none";

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      daysVal.textContent = days < 10 ? `0${days}` : days;
      hoursVal.textContent = hours < 10 ? `0${hours}` : hours;
      minsVal.textContent = mins < 10 ? `0${mins}` : mins;
      secsVal.textContent = secs < 10 ? `0${secs}` : secs;
    }
  }

  // Confetti Particle System
  const confettiCanvas = document.getElementById("confettiCanvas");
  const cCtx = confettiCanvas.getContext("2d");
  let confettiPool = [];
  let confettiActive = false;

  function resizeConfettiCanvas() {
    if (birthdayModal.classList.contains("open")) {
      confettiCanvas.width = confettiCanvas.parentElement.clientWidth;
      confettiCanvas.height = confettiCanvas.parentElement.clientHeight;
    }
  }
  window.addEventListener("resize", resizeConfettiCanvas);

  class ConfettiItem {
    constructor() {
      this.reset();
      this.y = Math.random() * confettiCanvas.height - confettiCanvas.height; // stagger start above
    }

    reset() {
      this.x = Math.random() * confettiCanvas.width;
      this.y = -20;
      this.size = Math.random() * 8 + 5;
      this.color = `hsl(${Math.random() * 360}, 100%, 70%)`;
      this.speedY = Math.random() * 2 + 1.5;
      this.speedX = Math.random() * 1.5 - 0.75;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 4 - 2;
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX + Math.sin(this.y / 30) * 0.5;
      this.rotation += this.rotationSpeed;
      
      if (this.y > confettiCanvas.height) {
        this.reset();
      }
    }

    draw() {
      cCtx.save();
      cCtx.translate(this.x, this.y);
      cCtx.rotate((this.rotation * Math.PI) / 180);
      cCtx.fillStyle = this.color;
      cCtx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
      cCtx.restore();
    }
  }

  function startConfetti() {
    confettiActive = true;
    confettiPool = [];
    resizeConfettiCanvas();
    
    for (let i = 0; i < 75; i++) {
      confettiPool.push(new ConfettiItem());
    }
    
    loopConfetti();
  }

  function loopConfetti() {
    if (!confettiActive) return;
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    
    confettiPool.forEach(c => {
      c.update();
      c.draw();
    });
    
    requestAnimationFrame(loopConfetti);
  }

  // Present Tap Action
  giftBoxBtn.addEventListener("click", () => {
    // Fill letter text
    birthdayLetterContent.textContent = loveConfig.birthdayLetter;
    
    // Open surprise modal
    birthdayModal.classList.add("open");
    
    // Trigger confetti
    startConfetti();

    // Trigger birthday song (if user added song/wants music)
    if (bgMusic.paused) {
      toggleMusic();
    }
    
    showToast("Happy Birthday Puchhu! 🎂🎉");
  });

  closeBirthdayModal.addEventListener("click", () => {
    birthdayModal.classList.remove("open");
    confettiActive = false;
  });

  birthdayModal.addEventListener("click", (e) => {
    if (e.target === birthdayModal) {
      birthdayModal.classList.remove("open");
      confettiActive = false;
    }
  });

  // ==========================================================================
  // FLOATING MUSIC CONTROLLER LOGIC
  // ==========================================================================
  let isMusicInitialized = false;

  function toggleMusic() {
    if (!isMusicInitialized) {
      bgMusic.src = loveConfig.musicUrl;
      bgMusic.volume = 0.35;
      isMusicInitialized = true;
    }

    if (bgMusic.paused) {
      bgMusic.play()
        .then(() => {
          musicController.classList.add("playing");
        })
        .catch(err => {
          console.error("Browser blocked audio play", err);
          showToast("Click on page, then click music button!", true);
        });
    } else {
      bgMusic.pause();
      musicController.classList.remove("playing");
    }
  }

  musicController.addEventListener("click", toggleMusic);

  // ==========================================================================
  // SETTINGS PANEL MODAL CONTROL LOGIC
  // ==========================================================================
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active"));
      tabPanels.forEach(p => p.classList.remove("active"));

      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  settingsToggleBtn.addEventListener("click", () => {
    populateSettings();
    settingsModal.classList.add("open");
  });

  closeSettingsModal.addEventListener("click", () => {
    settingsModal.classList.remove("open");
  });

  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.remove("open");
    }
  });

  function populateSettings() {
    inputPartnerName.value = loveConfig.names.partnerName;
    inputNickname.value = loveConfig.names.nickname;
    inputBirthdayDate.value = loveConfig.birthdayDate;
    inputMusicUrl.value = loveConfig.musicUrl || "";
    inputBirthdayLetter.value = loveConfig.birthdayLetter;

    renderComfortNotesEditor();
  }

  // Render textareas in settings for comfort letters editing
  function renderComfortNotesEditor() {
    lettersEditorList.innerHTML = "";
    loveConfig.comfortNotes.forEach((note, idx) => {
      const card = document.createElement("div");
      card.className = "editor-item-card";
      card.dataset.index = idx;

      card.innerHTML = `
        <div class="editor-item-header">
          <span class="editor-item-title-badge">Card #${idx + 1} (${escapeHtml(note.trigger)})</span>
        </div>
        <div class="form-group">
          <label>Card Title</label>
          <input type="text" class="edit-note-title" value="${escapeHtml(note.title)}">
        </div>
        <div class="form-group" style="margin-bottom: 0;">
          <label>Boyfriend Comfort Message</label>
          <textarea rows="3" class="edit-note-text">${escapeHtml(note.text)}</textarea>
        </div>
      `;

      lettersEditorList.appendChild(card);
    });
  }

  // Save Settings Changes
  saveSettingsBtn.addEventListener("click", () => {
    const partnerName = inputPartnerName.value.trim() || "Ritu";
    const nickname = inputNickname.value.trim() || "Puchhu";
    const birthdayDate = inputBirthdayDate.value || "2026-07-11T00:00:00";
    const musicUrl = inputMusicUrl.value.trim();
    const birthdayLetter = inputBirthdayLetter.value;

    // Check birthday validity
    if (isNaN(new Date(birthdayDate).getTime())) {
      showToast("Invalid Birthday date format", true);
      return;
    }

    // Grab edited notes
    const editedNotes = [];
    const cards = lettersEditorList.querySelectorAll(".editor-item-card");
    cards.forEach((card, idx) => {
      const originalNote = loveConfig.comfortNotes[idx];
      const title = card.querySelector(".edit-note-title").value.trim() || originalNote.title;
      const text = card.querySelector(".edit-note-text").value.trim() || originalNote.text;
      
      editedNotes.push({
        id: originalNote.id,
        trigger: originalNote.trigger,
        title,
        text
      });
    });

    // Update config state
    loveConfig.names.partnerName = partnerName;
    loveConfig.names.nickname = nickname;
    loveConfig.birthdayDate = birthdayDate;
    loveConfig.musicUrl = musicUrl;
    loveConfig.birthdayLetter = birthdayLetter;
    loveConfig.comfortNotes = editedNotes;

    saveConfig();

    // Re-render
    renderApp();
    initBirthdayEngine();

    settingsModal.classList.remove("open");
    showToast("Sanctuary configurations saved successfully! ❤️");
  });

  // Export config as JSON file
  exportConfigBtn.addEventListener("click", () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(loveConfig, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "safe_space_config.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Data exported! Keep the file safe.");
  });

  // Import JSON configuration
  importConfigTriggerBtn.addEventListener("click", () => {
    importConfigFile.click();
  });

  importConfigFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        
        // Validation check
        if (importedData.names && importedData.birthdayDate && Array.isArray(importedData.comfortNotes)) {
          loveConfig = importedData;
          saveConfig();
          
          // Re-load app state
          renderApp();
          initBirthdayEngine();
          
          settingsModal.classList.remove("open");
          showToast("Settings imported successfully! ❤️");
        } else {
          showToast("Invalid JSON structure.", true);
        }
      } catch (err) {
        console.error("Error reading JSON file", err);
        showToast("Error parsing config file.", true);
      }
    };
    reader.readAsText(file);
    importConfigFile.value = ""; // Clear file
  });

  // Reset to Defaults
  resetDefaultsBtn.addEventListener("click", () => {
    if (confirm("Reset everything back to default values? Custom messages and countdown will reset.")) {
      localStorage.removeItem("safe_space_config");
      loadConfig();
      
      renderApp();
      initBirthdayEngine();
      
      settingsModal.classList.remove("open");
      showToast("Default settings restored.");
    }
  });

  // ==========================================================================
  // INITIALIZER START
  // ==========================================================================
  loadConfig();
  renderApp();
  initBirthdayEngine();
});
