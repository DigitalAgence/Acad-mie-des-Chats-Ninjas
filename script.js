/* ==========================================================================
       1. SYNTHÉTISEUR AUDIO (Web Audio API - Aucun fichier externe requis)
       ========================================================================== */
let soundEnabled = true;
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playSound(type) {
  if (!soundEnabled) return;
  try {
    initAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "good") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now); // Do5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // Mi5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // Sol5
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (type === "bonus") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.09);
      osc.frequency.setValueAtTime(1174.66, now + 0.18);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === "bad") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(130, now + 0.28);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === "victory") {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "triangle";
        o.connect(g);
        g.connect(audioCtx.destination);
        o.frequency.setValueAtTime(freq, now + idx * 0.11);
        g.gain.setValueAtTime(0.18, now + idx * 0.11);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.35);
        o.start(now + idx * 0.11);
        o.stop(now + idx * 0.11 + 0.35);
      });
    }
  } catch (e) {
    // Ignorer si l'audio est bloqué par le navigateur
  }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById("btn-sound").textContent = soundEnabled ? "🔊" : "🔇";
}

/* ==========================================================================
       2. BANQUES DE DONNÉES PÉDAGOGIQUES (Fidèles à la fiche de leçon)
       ========================================================================== */

// NIVEAU 1 : Identifier le temps et la valeur exacte
const LEVEL1_QUESTIONS = [
  {
    sentence:
      "Chaque matin, Minou <span class='text-amber-300 underline decoration-wavy'>sautait</span> par-dessus la haie du dojo.",
    tense: "imparfait",
    valueId: "imp_habitude",
    valueLabel: "Action répétée / habitude dans le passé",
    distractors: [
      "Arrière-plan (description du décor)",
      "Action unique",
      "Actions successives",
    ],
    emoji: "🦘",
    prop: "☀️",
    anim: "cat-jump",
    explanation:
      "« Chaque matin » indique une <strong>habitude dans le passé</strong> → Imparfait.",
  },
  {
    sentence:
      "Soudain, Félix <span class='text-amber-300 underline decoration-wavy'>bondit</span> sur le tatami et <span class='text-amber-300 underline decoration-wavy'>salua</span> le jury.",
    tense: "passe_simple",
    valueId: "ps_successive",
    valueLabel: "Premier plan : actions successives",
    distractors: [
      "Actions simultanées (en même temps)",
      "Arrière-plan (décor)",
      "Action inachevée",
    ],
    emoji: "⚡",
    prop: "🥋",
    anim: "cat-dash",
    explanation:
      "Félix a fait une action puis l'autre au <strong>premier plan</strong> → Passé simple (actions successives).",
  },
  {
    sentence:
      "La salle d'entraînement <span class='text-amber-300 underline decoration-wavy'>sentait</span> bon le thé vert et le bambou.",
    tense: "imparfait",
    valueId: "imp_decor",
    valueLabel: "Arrière-plan : description du décor / atmosphère",
    distractors: [
      "Premier plan (action principale)",
      "Action achevée et délimitée",
      "Action unique",
    ],
    emoji: "🍵",
    prop: "🎋",
    anim: "cat-meditate",
    explanation:
      "On décrit l'atmosphère et le décor sans faire avancer l'action → <strong>Imparfait d'arrière-plan</strong>.",
  },
  {
    sentence:
      "Caramel <span class='text-amber-300 underline decoration-wavy'>s'entraînait</span> déjà depuis trois heures quand la cloche sonna.",
    tense: "imparfait",
    valueId: "imp_inachevee",
    valueLabel: "Action inachevée au moment du récit",
    distractors: [
      "Action achevée (délimitée)",
      "Action unique",
      "Premier plan (action soudaine)",
    ],
    emoji: "💦",
    prop: "⏳",
    anim: "cat-idle",
    explanation:
      "L'indice « depuis trois heures » montre que l'action n'était <strong>pas terminée</strong> à ce moment-là → Imparfait.",
  },
  {
    sentence:
      "Tigrette <span class='text-amber-300 underline decoration-wavy'>régna</span> sur le tournoi des chats <strong>pendant</strong> vingt ans.",
    tense: "passe_simple",
    valueId: "ps_achevee",
    valueLabel: "Action achevée (délimitée avec début et fin)",
    distractors: [
      "Action inachevée (qui dure encore)",
      "Habitude répétée",
      "Description du décor",
    ],
    emoji: "👑",
    prop: "🏆",
    anim: "cat-jump",
    explanation:
      "« Pendant vingt ans » délimite une durée terminée (son règne est fini) → <strong>Passé simple</strong>.",
  },
  {
    sentence:
      "Pendant que Mochi <span class='text-amber-300 underline decoration-wavy'>étirait</span> ses pattes, Biscotte <span class='text-amber-300 underline decoration-wavy'>jonglait</span> avec des pelotes.",
    tense: "imparfait",
    valueId: "imp_simultanee",
    valueLabel: "Actions simultanées (en même temps)",
    distractors: [
      "Actions successives (l'une puis l'autre)",
      "Actions uniques",
      "Premier plan",
    ],
    emoji: "🧶",
    prop: "🎶",
    anim: "cat-idle",
    explanation:
      "Les deux chats agissent <strong>en même temps</strong> (« Pendant que ») → Imparfait (actions simultanées).",
  },
  {
    sentence:
      "Ce jour-là, Plume <span class='text-amber-300 underline decoration-wavy'>prit</span> le bus de 7 h 32 pour aller à la finale.",
    tense: "passe_simple",
    valueId: "ps_unique",
    valueLabel: "Action unique (ce n'est pas une habitude)",
    distractors: [
      "Action répétée / habitude",
      "Action inachevée",
      "Arrière-plan (atmosphère)",
    ],
    emoji: "🚌",
    prop: "🎫",
    anim: "cat-dash",
    explanation:
      "« Ce jour-là » précise qu'il ne l'a pris qu'<strong>une seule fois</strong> → Passé simple (action unique).",
  },
  {
    sentence:
      "Tout à coup, une souris mécanique <span class='text-amber-300 underline decoration-wavy'>jaillit</span> du placard !",
    tense: "passe_simple",
    valueId: "ps_premier_plan",
    valueLabel: "Premier plan : action principale qui fait avancer l'histoire",
    distractors: [
      "Arrière-plan (action secondaire)",
      "Action répétée",
      "Actions simultanées",
    ],
    emoji: "🐭",
    prop: "❗",
    anim: "cat-jump",
    explanation:
      "« Tout à coup » introduit un événement brusque qui fait avancer l'histoire → <strong>Passé simple</strong>.",
  },
];

// NIVEAU 2 : Course d'obstacles (Choisir la conjugaison avant l'impact)
const LEVEL2_QUESTIONS = [
  {
    hint: "Indice : Habitude dans le passé",
    sentence: "Tous les soirs, les chatons _________ des pompes sur le tapis.",
    options: ["faisaient", "firent"],
    correct: 0,
    icon: "🧱",
    explanation:
      "« Tous les soirs » = habitude dans le passé → Imparfait (<strong>faisaient</strong>).",
  },
  {
    hint: "Indice : Action soudaine au premier plan",
    sentence: "Soudain, le coach chat _________ la fin de l'échauffement.",
    options: ["sifflait", "siffla"],
    correct: 1,
    icon: "🔥",
    explanation:
      "« Soudain » = action principale au premier plan → Passé simple (<strong>siffla</strong>).",
  },
  {
    hint: "Indice : Description du décor",
    sentence: "Le ciel _________ rougeoyant au-dessus du temple des félins.",
    options: ["devenait", "devint"],
    correct: 0,
    icon: "🪵",
    explanation:
      "Description de l'arrière-plan / du décor → Imparfait (<strong>devenait</strong>).",
  },
  {
    hint: "Indice : Action unique à un moment précis",
    sentence:
      "Hier matin, Grizzly _________ trois croquettes géantes d'un seul coup.",
    options: ["soulevait", "souleva"],
    correct: 1,
    icon: "🌵",
    explanation:
      "« Hier matin » = action unique et achevée → Passé simple (<strong>souleva</strong>).",
  },
  {
    hint: "Indice : Action inachevée (depuis...)",
    sentence: "Il _________ la ceinture noire depuis l'hiver dernier.",
    options: ["portait", "porta"],
    correct: 0,
    icon: "🌊",
    explanation:
      "« Depuis l'hiver dernier » = action inachevée à ce moment-là → Imparfait (<strong>portait</strong>).",
  },
  {
    hint: "Indice : Actions successives",
    sentence:
      "Elle _________ sa gourde et _________ sur la poutre d'équilibre.",
    options: ["posait / montait", "posa / monta"],
    correct: 1,
    icon: "⚡",
    explanation:
      "Elle fit l'une puis l'autre (actions successives) → Passé simple (<strong>posa / monta</strong>).",
  },
  {
    hint: "Indice : Action délimitée avec début et fin (pendant...)",
    sentence:
      "Le champion _________ sa respiration pendant deux minutes exactes.",
    options: ["retenait", "retint"],
    correct: 1,
    icon: "🪨",
    explanation:
      "« Pendant deux minutes » = action achevée et délimitée → Passé simple (<strong>retint</strong>).",
  },
  {
    hint: "Indice : Actions simultanées (en même temps)",
    sentence:
      "Tandis qu'il _________ sur un fil, il _________ sa queue en équilibre.",
    options: ["marchait / gardait", "marcha / garda"],
    correct: 0,
    icon: "🏮",
    explanation:
      "Deux actions simultanées en même temps → Imparfait (<strong>marchait / gardait</strong>).",
  },
];

// NIVEAU 3 : Le Récit du Grand Maître (6 étapes progressives formant une histoire)
const LEVEL3_STEPS = [
  {
    clue: "Arrière-plan / Description du décor",
    textBefore: "La lune brillante ",
    textAfter: " (éclairer) le toit du grand dojo silencieux.",
    options: [
      { label: "éclairait (Imparfait)", correct: true },
      { label: "éclaira (Passé simple)", correct: false },
    ],
    explanation:
      "On plante le décor de la scène nocturne → <strong>Imparfait d'arrière-plan</strong>.",
  },
  {
    clue: "Action inachevée (depuis...)",
    textBefore:
      "La lune brillante éclairait le toit du grand dojo. Le jeune chat ninja ",
    textAfter: " (méditer) immobile depuis une heure.",
    options: [
      { label: "médita (Passé simple)", correct: false },
      { label: "méditait (Imparfait)", correct: true },
    ],
    explanation:
      "« Depuis une heure » montre que sa méditation n'était pas terminée → <strong>Imparfait (action inachevée)</strong>.",
  },
  {
    clue: "Premier plan / Action soudaine",
    textBefore:
      "Il méditait immobile depuis une heure. Tout à coup, le Grand Maître ",
    textAfter: " (surgir) de l'ombre avec un bâton en bambou.",
    options: [
      { label: "surgit (Passé simple)", correct: true },
      { label: "surgissait (Imparfait)", correct: false },
    ],
    explanation:
      "« Tout à coup » déclenche une action principale qui fait avancer l'histoire → <strong>Passé simple</strong>.",
  },
  {
    clue: "Actions simultanées (en même temps)",
    textBefore:
      "Tout à coup, le Grand Maître surgit de l'ombre. Pendant que le Maître ",
    textAfter: " (observer) ses appuis, le vent (souffler) dans les feuilles.",
    options: [
      { label: "observa / souffla (Passé simple)", correct: false },
      { label: "observait / soufflait (Imparfait)", correct: true },
    ],
    explanation:
      "Les deux actions se déroulent en même temps (« Pendant que ») → <strong>Imparfait (actions simultanées)</strong>.",
  },
  {
    clue: "Actions successives (l'une puis l'autre)",
    textBefore: "Alors, l'apprenti chat ",
    textAfter:
      " (esquiver) l'attaque, (bondir) en arrière et (atterrir) sur ses pattes.",
    options: [
      {
        label: "esquiva / bondit / atterrit (Passé simple)",
        correct: true,
      },
      {
        label: "esquivait / bondissait / atterrissait (Imparfait)",
        correct: false,
      },
    ],
    explanation:
      "Enchaînement rapide d'actions l'une après l'autre → <strong>Passé simple (actions successives)</strong>.",
  },
  {
    clue: "Action achevée et délimitée (pendant...)",
    textBefore: "Impressionné, le Grand Maître ",
    textAfter:
      " (applaudir) son élève pendant cinq longues minutes avant de lui remettre la ceinture d'or !",
    options: [
      { label: "applaudissait (Imparfait)", correct: false },
      { label: "applaudit (Passé simple)", correct: true },
    ],
    explanation:
      "« Pendant cinq longues minutes » délimite une action terminée → <strong>Passé simple (action achevée)</strong>.",
  },
];

/* ==========================================================================
       3. ÉTAT GLOBAL DU JEU & GESTION DES BADGES (LocalStorage)
       ========================================================================== */
let currentLevel = 0;
let score = 0;
let lives = 3;
let combo = 1;
let totalAttempts = 0;
let correctAttempts = 0;
let mistakeTopics = [];

// États spécifiques par niveau
let l1Index = 0;
let l1CurrentQ = null;
let l1TenseSolved = false;

let l2Index = 0;
let l2TimerId = null;
let l2Answered = false;

let l3Index = 0;
let l3Answered = false;

const BADGES_DEF = [
  {
    id: "lvl1",
    name: "Chaton Agile",
    desc: "Réussir l'Épreuve 1",
    icon: "🥋",
  },
  {
    id: "lvl2",
    name: "Coureur Furtif",
    desc: "Réussir l'Épreuve 2",
    icon: "⚡",
  },
  {
    id: "lvl3",
    name: "Maître Ninja",
    desc: "Vaincre le Grand Maître",
    icon: "👑",
  },
];

function getUnlockedBadges() {
  try {
    return JSON.parse(localStorage.getItem("cat_ninja_badges") || "[]");
  } catch {
    return [];
  }
}

function unlockBadge(badgeId) {
  const unlocked = getUnlockedBadges();
  if (!unlocked.includes(badgeId)) {
    unlocked.push(badgeId);
    try {
      localStorage.setItem("cat_ninja_badges", JSON.stringify(unlocked));
    } catch {}
  }
  renderBadges();
}

function renderBadges() {
  const unlocked = getUnlockedBadges();
  const container = document.getElementById("badges-container");
  container.innerHTML = BADGES_DEF.map((b) => {
    const isUnlocked = unlocked.includes(b.id);
    return `
          <div class="rounded-xl p-2.5 border ${isUnlocked ? "bg-amber-500/15 border-amber-400/60 text-amber-200" : "bg-slate-900/60 border-slate-700/60 text-slate-500 opacity-60"} flex flex-col items-center text-center">
            <span class="text-2xl mb-1">${isUnlocked ? b.icon : "🔒"}</span>
            <span class="text-xs font-bold">${b.name}</span>
            <span class="text-[10px]">${b.desc}</span>
          </div>
        `;
  }).join("");
}

/* ==========================================================================
       4. NAVIGATION & UTILITAIRES D'INTERFACE
       ========================================================================== */
function hideAllScreens() {
  [
    "screen-home",
    "screen-level1",
    "screen-level2",
    "screen-level3",
    "screen-end",
  ].forEach((id) => {
    document.getElementById(id).classList.add("hidden");
  });
  clearInterval(l2TimerId);
}

function goHome() {
  hideAllScreens();
  currentLevel = 0;
  document.getElementById("hud-stats").classList.add("hidden");
  document.getElementById("btn-home").classList.add("hidden");
  document.getElementById("screen-home").classList.remove("hidden");
  renderBadges();
}

function openGrimoire() {
  document.getElementById("modal-grimoire").classList.remove("hidden");
}

function closeGrimoire() {
  document.getElementById("modal-grimoire").classList.add("hidden");
}

function updateHUD() {
  document.getElementById("hud-score").textContent = score;
  document.getElementById("hud-combo").textContent = combo;
  document.getElementById("hud-lives").textContent =
    "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, 3 - lives));
}

function addScore(points) {
  score += points * combo;
  combo = Math.min(5, combo + 1);
  updateHUD();
}

function registerMistake(topic) {
  combo = 1;
  lives = Math.max(0, lives - 1);
  if (topic && !mistakeTopics.includes(topic)) {
    mistakeTopics.push(topic);
  }
  updateHUD();
}

function launchConfetti() {
  const colors = ["#fbbf24", "#38bdf8", "#fb7185", "#34d399", "#a78bfa"];
  for (let i = 0; i < 45; i++) {
    const conf = document.createElement("div");
    conf.className = "confetti";
    conf.style.left = Math.random() * 100 + "vw";
    conf.style.top = "-10px";
    conf.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    conf.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(conf);

    const duration = 1200 + Math.random() * 1200;
    const endX = (Math.random() - 0.5) * 160;
    conf.animate(
      [
        { transform: `translate(0, 0) rotate(0deg)`, opacity: 1 },
        {
          transform: `translate(${endX}px, 100vh) rotate(720deg)`,
          opacity: 0,
        },
      ],
      { duration, easing: "cubic-bezier(.25,.46,.45,.94)" },
    ).onfinish = () => conf.remove();
  }
}

function startLevel(lvl) {
  initAudio();
  hideAllScreens();
  currentLevel = lvl;
  score = 0;
  lives = 3;
  combo = 1;
  totalAttempts = 0;
  correctAttempts = 0;
  mistakeTopics = [];

  document.getElementById("hud-stats").classList.remove("hidden");
  document.getElementById("btn-home").classList.remove("hidden");
  updateHUD();

  if (lvl === 1) {
    l1Index = 0;
    document.getElementById("screen-level1").classList.remove("hidden");
    loadL1Question();
  } else if (lvl === 2) {
    l2Index = 0;
    document.getElementById("screen-level2").classList.remove("hidden");
    loadL2Question();
  } else if (lvl === 3) {
    l3Index = 0;
    document.getElementById("screen-level3").classList.remove("hidden");
    loadL3Step();
  }
}

function replayCurrentLevel() {
  if (currentLevel > 0) startLevel(currentLevel);
}

/* ==========================================================================
       5. LOGIQUE DU NIVEAU 1 : L'ARÈNE DES VALEURS
       ========================================================================== */
function loadL1Question() {
  if (lives <= 0 || l1Index >= LEVEL1_QUESTIONS.length) {
    finishLevel();
    return;
  }
  l1TenseSolved = false;
  l1CurrentQ = LEVEL1_QUESTIONS[l1Index];

  document.getElementById("l1-progress").textContent = l1Index + 1;
  document.getElementById("l1-sentence").innerHTML = l1CurrentQ.sentence;
  document.getElementById("l1-action-emoji").textContent = l1CurrentQ.emoji;
  document.getElementById("l1-scene-prop").textContent = l1CurrentQ.prop;

  const actor = document.getElementById("l1-cat-actor");
  actor.className =
    "relative z-10 flex flex-col items-center " + l1CurrentQ.anim;

  document.getElementById("l1-step1").classList.remove("hidden");
  document.getElementById("l1-step2").classList.add("hidden");
  document.getElementById("l1-feedback").classList.add("hidden");
}

function l1ChooseTense(chosen) {
  if (l1TenseSolved) return;
  totalAttempts++;
  const actor = document.getElementById("l1-cat-actor");

  if (chosen === l1CurrentQ.tense) {
    l1TenseSolved = true;
    correctAttempts++;
    addScore(100);
    playSound("good");

    // Animation spéciale du chat
    actor.className = "relative z-10 flex flex-col items-center cat-jump";
    document.getElementById("l1-step1").classList.add("hidden");
    showL1Step2();
  } else {
    playSound("bad");
    registerMistake(l1CurrentQ.valueLabel);
    actor.className = "relative z-10 flex flex-col items-center cat-stumble";
    showL1Feedback(
      false,
      `❌ Oups ! Ce n'est pas le bon temps.<br>${l1CurrentQ.explanation}`,
    );
    document.getElementById("l1-step1").classList.add("hidden");
  }
}

function showL1Step2() {
  const step2 = document.getElementById("l1-step2");
  const grid = document.getElementById("l1-values-grid");
  step2.classList.remove("hidden");

  const allOptions = [l1CurrentQ.valueLabel, ...l1CurrentQ.distractors].sort(
    () => Math.random() - 0.5,
  );

  grid.innerHTML = allOptions
    .map(
      (opt) => `
        <button onclick="l1ChooseValue('${opt.replace(/'/g, "\\'")}')" class="btn-arcade bg-slate-800 hover:bg-purple-700 border border-purple-400/40 p-3 rounded-xl text-left text-xs sm:text-sm font-bold text-white">
          🎯 ${opt}
        </button>
      `,
    )
    .join("");
}

function l1ChooseValue(selectedLabel) {
  document.getElementById("l1-step2").classList.add("hidden");
  const isRight = selectedLabel === l1CurrentQ.valueLabel;

  if (isRight) {
    score += 50;
    updateHUD();
    playSound("bonus");
    const slash = document.getElementById("l1-slash");
    slash.classList.remove("hidden");
    setTimeout(() => slash.classList.add("hidden"), 600);
    showL1Feedback(
      true,
      `🌟 <strong>Coup critique (+50 pts) !</strong> ${l1CurrentQ.explanation}`,
    );
  } else {
    playSound("bad");
    if (!mistakeTopics.includes(l1CurrentQ.valueLabel)) {
      mistakeTopics.push(l1CurrentQ.valueLabel);
    }
    showL1Feedback(
      false,
      `⚠️ Presque ! Tu as trouvé le temps, mais la valeur était : <strong>${l1CurrentQ.valueLabel}</strong>.<br>${l1CurrentQ.explanation}`,
    );
  }
}

function showL1Feedback(success, html) {
  const box = document.getElementById("l1-feedback");
  box.classList.remove(
    "hidden",
    "bg-emerald-950/80",
    "border-emerald-500",
    "bg-rose-950/80",
    "border-rose-500",
  );
  if (success) {
    box.classList.add(
      "bg-emerald-950/80",
      "border-emerald-500",
      "text-emerald-100",
    );
  } else {
    box.classList.add("bg-rose-950/80", "border-rose-500", "text-rose-100");
  }
  document.getElementById("l1-feedback-text").innerHTML = html;
}

function l1Next() {
  l1Index++;
  loadL1Question();
}

/* ==========================================================================
       6. LOGIQUE DU NIVEAU 2 : LE PARCOURS D'OBSTACLES (Action / Réflexe)
       ========================================================================== */
function loadL2Question() {
  clearInterval(l2TimerId);
  if (lives <= 0 || l2Index >= LEVEL2_QUESTIONS.length) {
    finishLevel();
    return;
  }

  l2Answered = false;
  const q = LEVEL2_QUESTIONS[l2Index];

  document.getElementById("l2-progress").textContent = l2Index + 1;
  document.getElementById("l2-hint").textContent = q.hint;
  document.getElementById("l2-sentence").textContent = q.sentence;
  document.getElementById("l2-obstacle-icon").textContent = q.icon;
  document.getElementById("l2-opt0").textContent = "← " + q.options[0];
  document.getElementById("l2-opt1").textContent = q.options[1] + " →";

  document.getElementById("l2-choices").classList.remove("hidden");
  document.getElementById("l2-feedback").classList.add("hidden");

  const runner = document.getElementById("l2-runner");
  runner.className = "absolute bottom-8 left-8 sm:left-14 z-20 cat-run";
  document.getElementById("l2-floor").classList.remove("dojo-floor-paused");

  // Animation de rapprochement de l'obstacle (8 secondes)
  const duration = 8500;
  const startTime = Date.now();
  const obstacleEl = document.getElementById("l2-obstacle");
  const timerBar = document.getElementById("l2-timer-bar");

  l2TimerId = setInterval(() => {
    if (l2Answered) {
      clearInterval(l2TimerId);
      return;
    }
    const elapsed = Date.now() - startTime;
    const ratio = Math.min(1, elapsed / duration);
    timerBar.style.width = (1 - ratio) * 100 + "%";
    // Déplace l'obstacle de droite (85%) vers le chat (18%)
    const posPercent = 85 - ratio * 67;
    obstacleEl.style.left = posPercent + "%";
    obstacleEl.style.right = "auto";

    if (ratio >= 1) {
      clearInterval(l2TimerId);
      l2Timeout();
    }
  }, 30);
}

function l2Timeout() {
  if (l2Answered) return;
  l2Answered = true;
  totalAttempts++;
  playSound("bad");
  const q = LEVEL2_QUESTIONS[l2Index];
  registerMistake(q.hint);
  document.getElementById("l2-floor").classList.add("dojo-floor-paused");
  document.getElementById("l2-runner").className =
    "absolute bottom-8 left-8 sm:left-14 z-20 cat-stumble";
  document.getElementById("l2-choices").classList.add("hidden");
  showL2Feedback(
    false,
    `⏰ <strong>Trop tard !</strong> Le chat a trébuché sur l'obstacle.<br>${q.explanation}`,
  );
}

function l2Answer(choiceIdx) {
  if (l2Answered) return;
  l2Answered = true;
  clearInterval(l2TimerId);
  totalAttempts++;

  const q = LEVEL2_QUESTIONS[l2Index];
  const runner = document.getElementById("l2-runner");
  document.getElementById("l2-choices").classList.add("hidden");

  if (choiceIdx === q.correct) {
    correctAttempts++;
    addScore(120);
    playSound("good");
    runner.className = "absolute bottom-8 left-8 sm:left-14 z-20 cat-jump";
    showL2Feedback(
      true,
      `🎉 <strong>Saut acrobatique réussi !</strong> ${q.explanation}`,
    );
  } else {
    playSound("bad");
    registerMistake(q.hint);
    document.getElementById("l2-floor").classList.add("dojo-floor-paused");
    runner.className = "absolute bottom-8 left-8 sm:left-14 z-20 cat-stumble";
    showL2Feedback(
      false,
      `💥 <strong>Aïe, obstacle percuté !</strong> ${q.explanation}`,
    );
  }
}

function showL2Feedback(success, html) {
  const box = document.getElementById("l2-feedback");
  box.classList.remove(
    "hidden",
    "bg-emerald-950/80",
    "border-emerald-500",
    "bg-rose-950/80",
    "border-rose-500",
  );
  box.classList.add(
    success ? "bg-emerald-950/80" : "bg-rose-950/80",
    success ? "border-emerald-500" : "border-rose-500",
    success ? "text-emerald-100" : "text-rose-100",
  );
  document.getElementById("l2-feedback-text").innerHTML = html;
}

function l2Next() {
  l2Index++;
  loadL2Question();
}

/* ==========================================================================
       7. LOGIQUE DU NIVEAU 3 : DUEL DU GRAND MAÎTRE
       ========================================================================== */
function loadL3Step() {
  if (lives <= 0 || l3Index >= LEVEL3_STEPS.length) {
    finishLevel();
    return;
  }

  l3Answered = false;
  const step = LEVEL3_STEPS[l3Index];

  document.getElementById("l3-progress").textContent = l3Index + 1;
  document.getElementById("l3-clue-badge").textContent =
    "Indice : " + step.clue;

  const hpPercent = Math.round(
    ((LEVEL3_STEPS.length - l3Index) / LEVEL3_STEPS.length) * 100,
  );
  document.getElementById("l3-boss-bar").style.width = hpPercent + "%";
  document.getElementById("l3-boss-hp-text").textContent = hpPercent + "%";

  document.getElementById("l3-story-text").innerHTML = `
        ${step.textBefore}
        <span class="inline-block bg-amber-300 border-b-2 border-amber-700 px-3 py-0.5 rounded font-extrabold text-amber-950 animate-pulse">[ ? ]</span>
        ${step.textAfter}
      `;

  const choicesEl = document.getElementById("l3-choices");
  choicesEl.classList.remove("hidden");
  choicesEl.innerHTML = step.options
    .map(
      (opt, idx) => `
        <button onclick="l3Answer(${idx})" class="btn-arcade ${idx === 0 ? "btn-imp" : "btn-ps"} p-4 rounded-2xl text-white font-bold text-sm sm:text-base">
          ${idx === 0 ? "← " : ""}${opt.label}${idx === 1 ? " →" : ""}
        </button>
      `,
    )
    .join("");

  document.getElementById("l3-feedback").classList.add("hidden");
}

function l3Answer(idx) {
  if (l3Answered) return;
  l3Answered = true;
  totalAttempts++;

  const step = LEVEL3_STEPS[l3Index];
  const chosen = step.options[idx];
  document.getElementById("l3-choices").classList.add("hidden");

  // Remplace le trou par la bonne réponse
  const rightOpt = step.options.find((o) => o.correct);
  document.getElementById("l3-story-text").innerHTML = `
        ${step.textBefore}
        <span class="bg-emerald-200 text-emerald-950 px-2 py-0.5 rounded font-extrabold underline">${rightOpt.label.split(" (")[0]}</span>
        ${step.textAfter}
      `;

  const bossAvatar = document.getElementById("l3-boss-avatar");
  if (chosen.correct) {
    correctAttempts++;
    addScore(150);
    playSound("bonus");
    bossAvatar.classList.add("animate-shake");
    setTimeout(() => bossAvatar.classList.remove("animate-shake"), 500);
    showL3Feedback(
      true,
      `⚔️ <strong>Coup direct au Grand Maître !</strong> ${step.explanation}`,
    );
  } else {
    playSound("bad");
    registerMistake(step.clue);
    showL3Feedback(
      false,
      `🛡️ <strong>Le Grand Maître a paré ton coup !</strong> ${step.explanation}`,
    );
  }
}

function showL3Feedback(success, html) {
  const box = document.getElementById("l3-feedback");
  box.classList.remove(
    "hidden",
    "bg-emerald-950/80",
    "border-emerald-500",
    "bg-rose-950/80",
    "border-rose-500",
  );
  box.classList.add(
    success ? "bg-emerald-950/80" : "bg-rose-950/80",
    success ? "border-emerald-500" : "border-rose-500",
    success ? "text-emerald-100" : "text-rose-100",
  );
  document.getElementById("l3-feedback-text").innerHTML = html;
}

function l3Next() {
  l3Index++;
  loadL3Step();
}

/* ==========================================================================
       8. FIN DE NIVEAU & BILAN PÉDAGOGIQUE
       ========================================================================== */
function finishLevel() {
  hideAllScreens();
  document.getElementById("screen-end").classList.remove("hidden");

  const won = lives > 0;
  const accuracy =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  document.getElementById("end-score").textContent = score;
  document.getElementById("end-accuracy").textContent = accuracy + "%";

  if (won) {
    playSound("victory");
    launchConfetti();
    unlockBadge("lvl" + currentLevel);
    document.getElementById("end-emoji").textContent = "🏆";
    document.getElementById("end-title").textContent =
      "Victoire du Chat Ninja !";
    document.getElementById("end-subtitle").textContent =
      "Tu as brillamment terminé cette épreuve et débloqué un trophée du Dojo !";
  } else {
    playSound("bad");
    document.getElementById("end-emoji").textContent = "😿";
    document.getElementById("end-title").textContent =
      "Entraînement Interrompu...";
    document.getElementById("end-subtitle").textContent =
      "Tu n'as plus de cœurs, mais chaque erreur te rend plus fort !";
  }

  const reviewContent = document.getElementById("end-review-content");
  if (mistakeTopics.length === 0) {
    reviewContent.innerHTML = `<p class="text-emerald-300 font-bold">✨ Aucun faux pas ! Tu maîtrises parfaitement la différence entre l'arrière-plan (imparfait) et le premier plan (passé simple).</p>`;
  } else {
    reviewContent.innerHTML = `
          <p class="text-amber-200">Voici les notions à relire dans le <strong>Grimoire</strong> :</p>
          <ul class="list-disc list-inside text-slate-300 space-y-1">
            ${mistakeTopics.map((t) => `<li><strong>${t}</strong></li>`).join("")}
          </ul>
        `;
  }
}

/* ==========================================================================
       9. CONTRÔLES CLAVIER (Flèches Gauche / Droite / Entrée)
       ========================================================================== */
document.addEventListener("keydown", (e) => {
  if (!document.getElementById("modal-grimoire").classList.contains("hidden")) {
    if (e.key === "Escape") closeGrimoire();
    return;
  }

  if (currentLevel === 1) {
    if (!document.getElementById("l1-step1").classList.contains("hidden")) {
      if (e.key === "ArrowLeft") l1ChooseTense("imparfait");
      if (e.key === "ArrowRight") l1ChooseTense("passe_simple");
    } else if (
      !document.getElementById("l1-feedback").classList.contains("hidden") &&
      e.key === "Enter"
    ) {
      l1Next();
    }
  } else if (currentLevel === 2) {
    if (!document.getElementById("l2-choices").classList.contains("hidden")) {
      if (e.key === "ArrowLeft") l2Answer(0);
      if (e.key === "ArrowRight") l2Answer(1);
    } else if (
      !document.getElementById("l2-feedback").classList.contains("hidden") &&
      e.key === "Enter"
    ) {
      l2Next();
    }
  } else if (currentLevel === 3) {
    if (!document.getElementById("l3-choices").classList.contains("hidden")) {
      if (e.key === "ArrowLeft") l3Answer(0);
      if (e.key === "ArrowRight") l3Answer(1);
    } else if (
      !document.getElementById("l3-feedback").classList.contains("hidden") &&
      e.key === "Enter"
    ) {
      l3Next();
    }
  }
});

// Initialisation au chargement
renderBadges();
