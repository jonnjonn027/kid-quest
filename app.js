const baseTasks = [
  { id: "dress", label: "Put on clothes" },
  { id: "pjs", label: "Put PJs on" },
  { id: "tidy", label: "Tidy toys" },
  { id: "teeth", label: "Brush teeth" },
  { id: "help", label: "Help with one chore" }
];

const themes = {
  space: {
    tagline: "Star Wars Mode",
    heroTitle: "Youngling, your missions await.",
    heroBody:
      "Do five quick missions to build your saber. Each mission gives one part. Get all five to unlock the big celebration.",
    missionSubtitle: "Five quick missions. One epic finale.",
    rewardTitle: "Saber Assembly",
    rewardSubtitle: "Parts collected today",
    finaleTitle: "Congratulations!",
    finaleBody: "You assembled the saber. The order is proud.",
    orbLabel: "P",
    rewardLabels: ["Emitter", "Hilt", "Kyber", "Pommel", "Saber"]
  },
  wizard: {
    tagline: "Wizard Mode",
    heroTitle: "Wizard, your quests await.",
    heroBody:
      "Do five quick quests to fill your magic book. Each quest gives one charm. Get all five to unlock the big celebration.",
    missionSubtitle: "Five quick quests. One magical finale.",
    rewardTitle: "Magic Chest",
    rewardSubtitle: "Charms collected today",
    finaleTitle: "Congratulations!",
    finaleBody: "You finished every quest. The castle cheers.",
    orbLabel: "C",
    rewardLabels: ["Charm One", "Charm Two", "Charm Three", "Charm Four", "Charm Five"]
  }
};

const soundPacks = {
  wave: "sine",
  confirm: [
    { freq: 320, duration: 0.12, gain: 0.16 },
    { freq: 460, duration: 0.16, gain: 0.18 }
  ],
  complete: [
    { freq: 380, duration: 0.14, gain: 0.18 },
    { freq: 520, duration: 0.16, gain: 0.2 },
    { freq: 700, duration: 0.2, gain: 0.22 }
  ],
  finale: [
    { freq: 260, duration: 0.16, gain: 0.2 },
    { freq: 380, duration: 0.18, gain: 0.22 },
    { freq: 520, duration: 0.2, gain: 0.24 },
    { freq: 780, duration: 0.28, gain: 0.26 }
  ]
};

const confettiPalette = ["#f2b84b", "#5aa0ff", "#ffe7a1", "#9fd2ff", "#f8cf7f"];

const saberParts = [
  { id: "emitter", label: "Emitter", src: "assets/Emitter.png" },
  { id: "hilt", label: "Hilt", src: "assets/hilt.png" },
  { id: "grip", label: "Kyber", src: "assets/Kyber.png" },
  { id: "pommel", label: "Pommel", src: "assets/Pommel.png" },
  { id: "crystal", label: "Saber", src: "assets/saber.png" }
];

const wizardParts = [
  { id: "wand", label: "Wand", src: "assets/wand.png" },
  { id: "hat", label: "Hat", src: "assets/hat.jpg" },
  { id: "mcg", label: "Spellbook", src: "assets/mcg.png" },
  { id: "wizard", label: "Wizard", src: "assets/wizard.png" },
  { id: "castle", label: "Castle", src: "assets/castle.png" }
];

const finaleVideos = {
  space: ["assets/finale-assembly.mp4", "assets/DiscoMilliesabers.mp4"],
  wizard: ["assets/Kid Wizard.mp4"]
};

const backgroundVariants = {
  space: ["assets/hyperspace-loop.mp4", "assets/starwars bg2.mp4"],
  wizard: ["assets/Magic Castle.mp4", "assets/Wizard background.mp4"]
};

const storageKey = "kidQuestState";
const todayStamp = () => new Date().toISOString().slice(0, 10);

const mergeTasks = (savedTasks = [], resetDone = false) =>
  baseTasks.map((task) => {
    const match = savedTasks.find((item) => item.id === task.id);
    return {
      ...task,
      label: match?.label || task.label,
      done: resetDone ? false : Boolean(match?.done)
    };
  });

const defaultState = {
  theme: "space",
  bgIndex: { space: 0, wizard: 0 },
  soundOn: true,
  lastDate: todayStamp(),
  tasks: mergeTasks([], true)
};

const state = (() => {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return { ...defaultState };
  try {
    const parsed = JSON.parse(saved);
    const isNewDay = parsed.lastDate !== todayStamp();
    return {
      ...defaultState,
      ...parsed,
      lastDate: todayStamp(),
      tasks: mergeTasks(parsed.tasks, isNewDay)
    };
  } catch {
    return { ...defaultState };
  }
})();

const taskList = document.getElementById("taskList");
const meterFill = document.getElementById("meterFill");
const meterCount = document.getElementById("meterCount");
const rewardGrid = document.getElementById("rewardGrid");
const celebrateButton = document.getElementById("celebrateButton");
const heroTitle = document.getElementById("heroTitle");
const heroBody = document.getElementById("heroBody");
const missionSubtitle = document.getElementById("missionSubtitle");
const rewardTitle = document.getElementById("rewardTitle");
const rewardSubtitle = document.getElementById("rewardSubtitle");
const finaleTitle = document.getElementById("finaleTitle");
const finaleBody = document.getElementById("finaleBody");
const themeTagline = document.getElementById("themeTagline");
const soundToggle = document.getElementById("soundToggle");
const resetDay = document.getElementById("resetDay");
const themeButtons = document.querySelectorAll(".theme-button");
const bgToggle = document.getElementById("bgToggle");
const hideToggle = document.getElementById("hideToggle");
const finale = document.getElementById("finale");
const closeFinale = document.getElementById("closeFinale");
const taskEditor = document.getElementById("taskEditor");
const taskForm = document.getElementById("taskForm");
const editTasks = document.getElementById("editTasks");
const saveTasks = document.getElementById("saveTasks");
const cancelTasks = document.getElementById("cancelTasks");
const starfield = document.getElementById("starfield");
const saberStage = document.querySelector(".saber-stage");
const hyperspaceVideo = document.getElementById("hyperspaceVideo");
const backgroundSource = document.getElementById("backgroundSource");
const finaleVideo = document.getElementById("finaleVideo");
const finaleSource = document.getElementById("finaleSource");
const videoBg = document.querySelector(".video-bg");
const finaleCard = document.querySelector(".finale-card");
const root = document.documentElement;
const finaleAudio = document.getElementById("finaleAudio");

let audioContext;
let videoReady = false;

const ensureAudio = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
};

const playSequence = (sequence, wave, startTime) => {
  ensureAudio();
  let cursor = startTime ?? audioContext.currentTime;
  sequence.forEach((note) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(note.freq, cursor);
    gain.gain.setValueAtTime(0.0001, cursor);
    gain.gain.exponentialRampToValueAtTime(note.gain, cursor + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, cursor + note.duration);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(cursor);
    osc.stop(cursor + note.duration);
    cursor += note.duration;
  });
};

const playSound = (type = "confirm") => {
  if (!state.soundOn) return;
  playSequence(soundPacks[type] || soundPacks.confirm, soundPacks.wave);
};

const playSequenceAt = (sequence, offsetSeconds) => {
  if (!state.soundOn) return;
  const startTime = audioContext.currentTime + offsetSeconds;
  playSequence(sequence, soundPacks.wave, startTime);
};

const playProgressTone = (step) => {
  if (!state.soundOn) return;
  ensureAudio();
  const scale = [392, 440, 494, 523, 587];
  const index = Math.max(0, Math.min(scale.length - 1, step - 1));
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(scale[index], audioContext.currentTime);
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.28, audioContext.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.35);
  osc.connect(gain).connect(audioContext.destination);
  osc.start(audioContext.currentTime);
  osc.stop(audioContext.currentTime + 0.4);
};

const updateBackgroundAudio = () => {
  if (!hyperspaceVideo) return;
  hyperspaceVideo.muted = true;
  hyperspaceVideo.volume = 0;
};

const saveState = () => {
  localStorage.setItem(storageKey, JSON.stringify(state));
};

const baseLabelFor = (id) => baseTasks.find((task) => task.id === id)?.label || "Mission";

const renderTheme = () => {
  const theme = themes[state.theme];
  const themeColor = state.theme === "wizard" ? "#1a1021" : "#0b0f1f";
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", themeColor);
  document.body.classList.toggle("theme-wizard", state.theme === "wizard");
  document.body.classList.toggle("theme-space", state.theme === "space");
  if (videoBg) {
    if (state.theme === "space" && videoReady) {
      videoBg.classList.add("is-active");
    } else {
      videoBg.classList.remove("is-active");
    }
  }
  if (backgroundSource) {
    const list = backgroundVariants[state.theme] || backgroundVariants.space;
    const idx = state.bgIndex?.[state.theme] ?? 0;
    backgroundSource.src = encodeURI(list[idx % list.length]);
    if (hyperspaceVideo) hyperspaceVideo.load();
  }
  if (finaleSource) {
    const list = finaleVideos[state.theme] || finaleVideos.space;
    finaleSource.src = list[0];
    if (finaleVideo) finaleVideo.load();
  }
  updateBackgroundAudio();
  themeTagline.textContent = theme.tagline;
  heroTitle.textContent = theme.heroTitle;
  heroBody.textContent = theme.heroBody;
  missionSubtitle.textContent = theme.missionSubtitle;
  rewardTitle.textContent = theme.rewardTitle;
  rewardSubtitle.textContent = theme.rewardSubtitle;
  finaleTitle.textContent = theme.finaleTitle;
  finaleBody.textContent = theme.finaleBody;
  themeButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.theme === state.theme);
  });
};

const renderTaskEditor = () => {
  taskForm.innerHTML = "";
  state.tasks.forEach((task, index) => {
    const field = document.createElement("div");
    field.className = "task-field";
    field.innerHTML = `
      <label for="task-${task.id}">Mission ${index + 1}</label>
      <input id="task-${task.id}" data-id="${task.id}" maxlength="32" value="${task.label}" />
    `;
    taskForm.appendChild(field);
  });
};

const openTaskEditor = () => {
  renderTaskEditor();
  taskEditor.classList.add("is-visible");
  taskEditor.setAttribute("aria-hidden", "false");
};

const closeTaskEditor = () => {
  taskEditor.classList.remove("is-visible");
  taskEditor.setAttribute("aria-hidden", "true");
};

const renderTasks = () => {
  taskList.innerHTML = "";
  const theme = themes[state.theme];
  state.tasks.forEach((task, index) => {
    const item = document.createElement("li");
    item.className = `task-card ${task.done ? "done" : ""}`;
    item.innerHTML = `
      <span class="task-name">${task.label}</span>
        <span class="task-status">
          <span>${task.done ? "Done" : "Tap to complete"}</span>
        <span class="task-orb">${theme.orbLabel}${index + 1}</span>
      </span>
    `;
    item.addEventListener("click", () => {
      task.done = !task.done;
      const toneIndex = state.tasks.filter((entry) => entry.done).length;
      playProgressTone(toneIndex);
      updateAll();
    });
    taskList.appendChild(item);
  });
};

const renderRewards = () => {
  rewardGrid.innerHTML = "";
  const theme = themes[state.theme];
  const completed = state.tasks.filter((task) => task.done).length;
  const parts = state.theme === "wizard" ? wizardParts : saberParts;
  const percent = Math.round((completed / state.tasks.length) * 100);
  meterFill.style.width = `${percent}%`;
  meterCount.textContent = `${completed} / ${state.tasks.length}`;
  celebrateButton.disabled = completed !== state.tasks.length;
  for (let i = 0; i < state.tasks.length; i += 1) {
    const part = parts[i];
    const cell = document.createElement("div");
    cell.className = `reward-cell ${i < completed ? "active" : ""}`;
    const piece = document.createElement("img");
    piece.className = "reward-piece";
    piece.src = part.src;
    piece.alt = theme.rewardLabels?.[i] || part.label;
    const label = document.createElement("span");
    label.textContent = theme.rewardLabels?.[i] || part.label;
    if (i >= completed) label.classList.add("locked");
    cell.appendChild(piece);
    cell.appendChild(label);
    rewardGrid.appendChild(cell);
  }
};

const sprinkleConfetti = () => {
  for (let i = 0; i < 30; i += 1) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = confettiPalette[Math.floor(Math.random() * confettiPalette.length)];
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(piece);
    piece.addEventListener("animationend", () => piece.remove());
  }
};

const updateAll = () => {
  renderTheme();
  renderTasks();
  renderRewards();
  soundToggle.textContent = `Sound: ${state.soundOn ? "On" : "Off"}`;
  soundToggle.setAttribute("aria-pressed", String(state.soundOn));
  saveState();
};

soundToggle.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  playSound("confirm");
  updateAll();
});

resetDay.addEventListener("click", () => {
  state.tasks.forEach((task) => {
    task.done = false;
  });
  state.lastDate = todayStamp();
  playSound("confirm");
  updateAll();
});

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.theme = button.dataset.theme;
    playSound("confirm");
    updateAll();
  });
});

if (bgToggle) {
  bgToggle.addEventListener("click", () => {
    const list = backgroundVariants[state.theme] || backgroundVariants.space;
    const current = state.bgIndex?.[state.theme] ?? 0;
    state.bgIndex = {
      ...(state.bgIndex || {}),
      [state.theme]: (current + 1) % list.length
    };
    playSound("confirm");
    updateAll();
  });
}

if (hideToggle) {
  hideToggle.addEventListener("click", () => {
    const app = document.querySelector(".app");
    const hidden = app?.classList.toggle("is-hidden");
    hideToggle.textContent = hidden ? "Show" : "Hide";
    hideToggle.setAttribute("aria-pressed", hidden ? "true" : "false");
  });
}

celebrateButton.addEventListener("click", () => {
  ensureAudio();
  if (state.theme === "space" && state.soundOn && finaleAudio) {
    finaleAudio.currentTime = 0;
    finaleAudio.muted = false;
    finaleAudio.volume = 0.9;
    const playPromise = finaleAudio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        playSound("finale");
        scheduleFinaleAudio();
      });
    }
  } else if (state.theme === "space") {
    playSound("finale");
    scheduleFinaleAudio();
  }
  sprinkleConfetti();
  finale.classList.add("is-visible");
  finale.setAttribute("aria-hidden", "false");
  if (finaleSource) {
    const list = finaleVideos[state.theme] || finaleVideos.space;
    const pick = list[Math.floor(Math.random() * list.length)];
    finaleSource.src = pick;
    if (finaleVideo) finaleVideo.load();
  }
  saberStage.classList.remove("assemble");
  saberStage.querySelectorAll(".saber-part").forEach((part) => {
    part.style.setProperty("--spin", `${Math.floor(Math.random() * 30 - 15)}deg`);
  });
  requestAnimationFrame(() => {
    saberStage.classList.add("assemble");
  });
  if (state.theme === "wizard" && finaleVideo) {
    finaleVideo.muted = !state.soundOn;
    finaleVideo.volume = state.soundOn ? 0.9 : 0;
  }
  playFinaleVideo();
  const wizardStage = document.querySelector(".wizard-stage");
  if (wizardStage) {
    wizardStage.classList.remove("assemble");
    requestAnimationFrame(() => {
      wizardStage.classList.add("assemble");
    });
  }
});

closeFinale.addEventListener("click", () => {
  finale.classList.remove("is-visible");
  finale.setAttribute("aria-hidden", "true");
  saberStage.classList.remove("assemble");
  resetFinaleVideo();
});

finale.addEventListener("click", (event) => {
  if (event.target === finale) {
    finale.classList.remove("is-visible");
    finale.setAttribute("aria-hidden", "true");
    saberStage.classList.remove("assemble");
    resetFinaleVideo();
  }
});

editTasks.addEventListener("click", () => {
  openTaskEditor();
});

cancelTasks.addEventListener("click", () => {
  closeTaskEditor();
});

taskEditor.addEventListener("click", (event) => {
  if (event.target === taskEditor) {
    closeTaskEditor();
  }
});

saveTasks.addEventListener("click", () => {
  const inputs = taskForm.querySelectorAll("input[data-id]");
  inputs.forEach((input, index) => {
    const id = input.dataset.id;
    const label = input.value.trim() || baseLabelFor(id) || `Mission ${index + 1}`;
    const task = state.tasks.find((item) => item.id === id);
    if (task) task.label = label;
  });
  playSound("confirm");
  closeTaskEditor();
  updateAll();
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
});

const initStarfield = () => {
  if (!starfield) return;
  const ctx = starfield.getContext("2d");
  const stars = [];
  const ships = [];
  let width = 0;
  let height = 0;
  let lastShip = 0;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    starfield.width = width * window.devicePixelRatio;
    starfield.height = height * window.devicePixelRatio;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    stars.length = 0;
    for (let i = 0; i < 140; i += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 0.8 + 0.2,
        len: Math.random() * 30 + 10
      });
    }
  };

  const spawnShip = () => {
    const types = ["xwing", "ywing", "interceptor"];
    ships.push({
      type: types[Math.floor(Math.random() * types.length)],
      x: -80,
      y: Math.random() * height * 0.8 + height * 0.1,
      speed: Math.random() * 3 + 4,
      scale: Math.random() * 0.6 + 0.6,
      tilt: (Math.random() * 10 - 5) * (Math.PI / 180)
    });
  };

  const drawShip = (ship) => {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.tilt);
    ctx.scale(ship.scale, ship.scale);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(190, 210, 255, 0.85)";
    ctx.fillStyle = "rgba(60, 80, 120, 0.5)";
    ctx.shadowColor = "rgba(140, 200, 255, 0.6)";
    ctx.shadowBlur = 10;

    if (ship.type === "xwing") {
      ctx.beginPath();
      ctx.moveTo(-30, -8);
      ctx.lineTo(10, 0);
      ctx.lineTo(-30, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, -18);
      ctx.lineTo(20, -4);
      ctx.lineTo(18, -1);
      ctx.moveTo(-10, 18);
      ctx.lineTo(20, 4);
      ctx.lineTo(18, 1);
      ctx.stroke();
    } else if (ship.type === "ywing") {
      ctx.beginPath();
      ctx.moveTo(-28, -6);
      ctx.lineTo(12, 0);
      ctx.lineTo(-28, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.lineTo(6, -2);
      ctx.moveTo(-18, 12);
      ctx.lineTo(6, 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-24, -12);
      ctx.lineTo(14, 0);
      ctx.lineTo(-24, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -16);
      ctx.lineTo(6, 0);
      ctx.lineTo(-8, 16);
      ctx.stroke();
    }

    ctx.restore();
  };

  const tick = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    ctx.fillStyle = "#ffffff";
    stars.forEach((star) => {
      star.x += star.z * 6;
      if (star.x > width + 40) {
        star.x = -40;
        star.y = Math.random() * height;
      }
      ctx.globalAlpha = 0.6 + star.z * 0.5;
      ctx.beginPath();
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(star.x - star.len, star.y);
      ctx.strokeStyle = "rgba(200, 220, 255, 0.9)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    ships.forEach((ship) => {
      ship.x += ship.speed;
      drawShip(ship);
    });
    for (let i = ships.length - 1; i >= 0; i -= 1) {
      if (ships[i].x > width + 120) {
        ships.splice(i, 1);
      }
    }

    const now = performance.now();
    if (now - lastShip > 2400 + Math.random() * 2200) {
      spawnShip();
      lastShip = now;
    }
    requestAnimationFrame(tick);
  };

  window.addEventListener("resize", resize);
  resize();
  tick();
};

const initCinematicVideo = () => {
  if (!hyperspaceVideo || !videoBg) return;
  const handleReady = () => {
    videoReady = true;
    videoBg.classList.add("is-active");
    updateBackgroundAudio();
  };

  const handleError = () => {
    videoBg.classList.remove("is-active");
  };

  hyperspaceVideo.addEventListener("canplay", handleReady);
  hyperspaceVideo.addEventListener("error", handleError);
};

const playFinaleVideo = () => {
  if (!finaleVideo || !finaleCard) return false;
  const source = finaleVideo.querySelector("source");
  if (!source || !source.src) return false;
  finaleVideo.currentTime = 0;
  const playPromise = finaleVideo.play();
  finaleCard.classList.add("has-video");
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {
      finaleCard.classList.remove("has-video");
    });
  }
  return true;
};

const scheduleFinaleAudio = () => {
  if (!state.soundOn) return;
  ensureAudio();
  const whoosh = [
    { freq: 220, duration: 0.12, gain: 0.18 },
    { freq: 320, duration: 0.12, gain: 0.2 }
  ];
  const ignite = [
    { freq: 300, duration: 0.08, gain: 0.2 },
    { freq: 520, duration: 0.18, gain: 0.24 },
    { freq: 820, duration: 0.2, gain: 0.22 }
  ];
  const salute = [
    { freq: 420, duration: 0.18, gain: 0.2 },
    { freq: 560, duration: 0.18, gain: 0.22 },
    { freq: 720, duration: 0.2, gain: 0.24 }
  ];

  playSequenceAt(whoosh, 0.1);
  playSequenceAt(ignite, 0.9);
  playSequenceAt(salute, 2.2);
};

const resetFinaleVideo = () => {
  if (!finaleVideo || !finaleCard) return;
  finaleVideo.pause();
  finaleVideo.currentTime = 0;
  finaleCard.classList.remove("has-video");
  if (finaleAudio) {
    finaleAudio.pause();
    finaleAudio.currentTime = 0;
  }
};

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js").then((registration) => {
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        if (!newWorker) return;
        newWorker.addEventListener("statechange", () => {
          if (newWorker.state === "activated") {
            window.location.reload();
          }
        });
      });
    }).catch(() => {});
  });
}

initCinematicVideo();
initStarfield();
if (finaleAudio) {
  const source = finaleAudio.querySelector("source");
  if (source && source.src) finaleAudio.src = source.src;
  finaleAudio.load();
}
if (finaleVideo) {
  finaleVideo.addEventListener("ended", () => {
    finaleCard?.classList.remove("has-video");
    finaleVideo.currentTime = 0;
  });
}

const unlockMedia = () => {
  ensureAudio();
};

window.addEventListener("pointerdown", unlockMedia, { once: true });

const updateParallax = (clientX, clientY) => {
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  const normX = (clientX - centerX) / centerX;
  const normY = (clientY - centerY) / centerY;
  root.style.setProperty("--parallax-x", `${normX * 8}px`);
  root.style.setProperty("--parallax-y", `${normY * 6}px`);
  root.style.setProperty("--parallax-soft-x", `${normX * 4}px`);
  root.style.setProperty("--parallax-soft-y", `${normY * 3}px`);
  root.style.setProperty("--parallax-crest-x", `${normX * 10}px`);
  root.style.setProperty("--parallax-crest-y", `${normY * 8}px`);
};

const parallaxHandler = (() => {
  let frame;
  return (event) => {
    const { clientX, clientY } = event.touches ? event.touches[0] : event;
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => updateParallax(clientX, clientY));
  };
})();

window.addEventListener("pointermove", parallaxHandler);
window.addEventListener("touchmove", parallaxHandler, { passive: true });
updateAll();
