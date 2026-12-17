(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const menu = $("#gameMenu");
  const dialog = $("#dialog");
  const dialogTitle = $("#dialogTitle");
  const dialogContent = $("#dialogContent");
  const toast = $("#toast");

  const state = {
    music: false,
    sfx: true,
    navigationVisible: true,
    dialogOpen: false
  };

  let toastTimer;
  let previousFocus = null;

  const isMenuVisible = () => !menu.classList.contains("hidden");

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  function syncAudioUI(detail = {}) {
    if (typeof detail.music === "boolean") state.music = detail.music;
    if (typeof detail.sfx === "boolean") state.sfx = detail.sfx;

    $("#musicState").textContent = state.music ? "ON" : "OFF";
    $("#sfxState").textContent = state.sfx ? "ON" : "OFF";
    $("#musicToggle").setAttribute("aria-pressed", String(state.music));
    $("#sfxToggle").setAttribute("aria-pressed", String(state.sfx));

    const settingsMusic = $('[data-setting="music"]', dialogContent);
    const settingsSfx = $('[data-setting="sfx"]', dialogContent);
    if (settingsMusic) settingsMusic.textContent = state.music ? "ON" : "OFF";
    if (settingsSfx) settingsSfx.textContent = state.sfx ? "ON" : "OFF";
  }

  function setAudio(type, enabled) {
    state[type] = enabled;
    syncAudioUI();
    window.dispatchEvent(new CustomEvent("fate:audiochange", {
      detail: { type, enabled }
    }));
    showToast(`${type === "music" ? "Music" : "Sound effects"} ${enabled ? "enabled" : "disabled"}`);
  }

  function openDialog(title, content) {
    previousFocus = document.activeElement;
    dialogTitle.textContent = title;
    dialogContent.innerHTML = content;
    dialog.classList.add("open");
    dialog.setAttribute("aria-hidden", "false");
    state.dialogOpen = true;
    $("#dialogClose").focus();
  }

  function closeDialog() {
    if (!state.dialogOpen) return;
    dialog.classList.remove("open");
    dialog.setAttribute("aria-hidden", "true");
    state.dialogOpen = false;
    if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
  }

  function chooseMode(mode) {
    closeDialog();
    showToast(mode === "story" ? "Loading Story Mode…" : "Loading Versus Mode…");
    window.dispatchEvent(new CustomEvent("fate:mode", {
      detail: { mode }
    }));
  }

  function startGame() {
    openDialog("SELECT GAME MODE", `
      <p>Choose how you wish to enter the Holy Grail War.</p>
      <div class="choice-list">
        <button type="button" data-mode="story">STORY MODE</button>
        <button type="button" data-mode="versus">VERSUS MODE</button>
      </div>`);
  }

  const panels = {
    story: () => openDialog("STORY", `
      <p>The Holy Grail War begins beneath the quiet streets of Fuyuki.</p>
      <p>Enter the battlefield and choose your Servant.</p>
      <div class="choice-list">
        <button type="button" data-mode="story">BEGIN STORY MODE</button>
      </div>`),

    settings: () => openDialog("SETTINGS", `
      <div class="setting-row">
        <span>Background Music</span>
        <button type="button" data-setting="music">${state.music ? "ON" : "OFF"}</button>
      </div>
      <div class="setting-row">
        <span>Sound Effects</span>
        <button type="button" data-setting="sfx">${state.sfx ? "ON" : "OFF"}</button>
      </div>
      <p style="font-size:15px;margin-top:18px">Audio settings are connected to the game's existing audio manager.</p>`),

    controls: () => openDialog("CONTROLS", `
      <div class="setting-row"><span>Menu navigation</span><b>Arrow keys</b></div>
      <div class="setting-row"><span>Confirm / Select</span><b>Enter</b></div>
      <div class="setting-row"><span>Back / Close</span><b>Escape / B</b></div>
      <div class="setting-row"><span>Hide navigation</span><b>X</b></div>
      <div class="setting-row"><span>Player 1</span><b>← → / ↑ / ↓</b></div>
      <div class="setting-row"><span>Player 2</span><b>A D / W / S</b></div>`),

    achievements: () => openDialog("ACHIEVEMENTS", `
      <p>Achievement tracking is not implemented in this edition yet.</p>
      <div class="setting-row"><span>First Invocation</span><b>COMING SOON</b></div>
      <div class="setting-row"><span>Warrior of the Grail</span><b>COMING SOON</b></div>
      <div class="setting-row"><span>Beyond the Ending</span><b>COMING SOON</b></div>`),

    about: () => openDialog("ABOUT", `
      <p><strong>Fate / Stay Night — Web Edition</strong></p>
      <p>A standalone HTML5 Canvas and JavaScript game.</p>
      <p>This fan-made project is independent and is not affiliated with or endorsed by TYPE-MOON.</p>`),

    exit: () => openDialog("LEAVE THE WAR?", `
      <p>Are you sure you want to leave this screen?</p>
      <div class="choice-list">
        <button type="button" data-exit="yes">YES, EXIT</button>
        <button type="button" data-exit="no">RETURN</button>
      </div>`),

    play: startGame
  };

  function activate(action) {
    if (panels[action]) panels[action]();
  }

  document.querySelectorAll(".menu-action").forEach(button => {
    button.addEventListener("click", () => activate(button.dataset.action));
  });

  $("#brandHome").addEventListener("click", event => {
    event.preventDefault();
    if (state.dialogOpen) closeDialog();
  });

  $("#musicToggle").addEventListener("click", () => setAudio("music", !state.music));
  $("#sfxToggle").addEventListener("click", () => setAudio("sfx", !state.sfx));
  $("#dialogClose").addEventListener("click", closeDialog);

  $("#backButton").addEventListener("click", () => {
    if (state.dialogOpen) closeDialog();
    else showToast("You are already at the main menu");
  });

  $("#hideNav").addEventListener("click", toggleNavigation);

  dialog.addEventListener("click", event => {
    if (event.target === dialog) closeDialog();
  });

  dialogContent.addEventListener("click", event => {
    const modeButton = event.target.closest("[data-mode]");
    if (modeButton) {
      chooseMode(modeButton.dataset.mode);
      return;
    }

    const settingButton = event.target.closest("[data-setting]");
    if (settingButton) {
      const type = settingButton.dataset.setting;
      setAudio(type, !state[type]);
      return;
    }

    const exitButton = event.target.closest("[data-exit]");
    if (exitButton) {
      closeDialog();
      if (exitButton.dataset.exit === "yes") {
        showToast("Close this browser tab to exit the game.");
        window.dispatchEvent(new CustomEvent("fate:exit"));
      }
    }
  });

  function toggleNavigation() {
    state.navigationVisible = !state.navigationVisible;
    menu.classList.toggle("navigation-hidden", !state.navigationVisible);
    $("#hideNav span").textContent = state.navigationVisible
      ? "Hide Navigation"
      : "Show Navigation";
  }

  const menuButtons = [...document.querySelectorAll(".menu-action")];
  let selectedIndex = 0;

  function selectMenu(index) {
    selectedIndex = (index + menuButtons.length) % menuButtons.length;
    menuButtons[selectedIndex].focus();
  }

  menuButtons.forEach((button, index) => {
    button.addEventListener("focus", () => {
      selectedIndex = index;
    });
  });

  document.addEventListener("keydown", event => {
    if (!isMenuVisible()) return;

    if (state.dialogOpen) {
      if (event.key === "Escape" || event.key.toLowerCase() === "b") {
        event.preventDefault();
        closeDialog();
      }
      return;
    }

    if (event.key === "Escape" || event.key.toLowerCase() === "b") {
      event.preventDefault();
      showToast("You are already at the main menu");
    } else if (event.key.toLowerCase() === "x") {
      event.preventDefault();
      toggleNavigation();
    } else if (["ArrowRight", "ArrowDown"].includes(event.key)) {
      event.preventDefault();
      selectMenu(selectedIndex + 1);
    } else if (["ArrowLeft", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      selectMenu(selectedIndex - 1);
    } else if (
      event.key === "Enter" &&
      document.activeElement.classList.contains("menu-action")
    ) {
      event.preventDefault();
      document.activeElement.click();
    }
  });

  window.addEventListener("fate:audiostate", event => {
    syncAudioUI(event.detail || {});
  });

  window.addEventListener("fate:menustate", event => {
    const visible = Boolean(event.detail?.visible);
    menu.classList.toggle("hidden", !visible);
    if (visible) {
      state.navigationVisible = true;
      menu.classList.remove("navigation-hidden");
      $("#hideNav span").textContent = "Hide Navigation";
    } else if (state.dialogOpen) {
      closeDialog();
    }
  });

  // Decorative petals. Disabled when the user prefers reduced motion.
  const petalLayer = $("#petalLayer");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion) {
    function spawnPetal() {
      if (!petalLayer.isConnected) return;

      const petal = document.createElement("span");
      petal.className = "petal";
      const duration = 9 + Math.random() * 11;
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.setProperty("--drift", `${-90 + Math.random() * 180}px`);
      petal.style.animationDuration = `${duration}s`;
      petal.style.animationDelay = `${Math.random() * -duration}s`;
      petal.style.opacity = `${.25 + Math.random() * .45}`;
      petalLayer.appendChild(petal);

      setTimeout(() => petal.remove(), (duration + 2) * 1000);
    }

    for (let i = 0; i < 18; i++) spawnPetal();
    setInterval(() => {
      if (isMenuVisible()) spawnPetal();
    }, 850);
  }

  // Subtle pointer parallax on desktop only.
  if (window.matchMedia("(pointer:fine)").matches && !reduceMotion) {
    menu.addEventListener("pointermove", event => {
      if (!isMenuVisible()) return;
      const x = (event.clientX / window.innerWidth - .5) * 5;
      const y = (event.clientY / window.innerHeight - .5) * 4;
      $(".backdrop").style.backgroundPosition =
        `calc(50% + ${x}px) calc(50% + ${y}px)`;
    });
  }

  // Expose a small read-only synchronization hook for the game shell.
  window.fateMenu = {
    syncAudio: syncAudioUI,
    showToast
  };
})();