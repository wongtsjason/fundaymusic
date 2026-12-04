/* Stepped open-day wizard. Later answers stay when an earlier choice changes.
   YouTube examples are listening references only and never enter the Style text. */

const STORAGE_KEY = "woshi-xiege-workshop-v2";
const REQUIRED_STEPS = 8;

const GENRE_ZH = {
  cantopop: "粵語流行",
  kpop: "K-Pop",
  folk: "民謠",
  ballad: "抒情",
  lightpop: "輕快流行",
  rock: "搖滾",
};

const TEMPO_ZH = {
  slow: "速度較慢",
  mid: "速度中等",
  fast: "速度較快",
};

const VOCAL_ZH = {
  male: "男聲",
  female: "女聲",
  duet: "男女對唱",
};

const MOOD_ZH = {
  warm: "溫馨",
  grateful: "感恩",
  happy: "開心",
  moved: "感動",
  lively: "活力",
  nostalgic: "懷舊",
  calm: "平靜",
  hopeful: "希望",
  sweet: "甜蜜",
  tender: "溫柔",
  inspiring: "勵志",
  festive: "熱鬧",
  longing: "思念",
  passionate: "激昂",
  soft: "輕柔",
};

const GENRE_LEAD = {
  cantopop: "A polished Hong Kong Cantopop song",
  kpop: "A bright, modern K-pop track",
  folk: "An acoustic folk song",
  ballad: "A sentimental ballad",
  lightpop: "A light, cheerful pop song",
  rock: "A driving, family-friendly rock song",
};

const TEMPO = {
  slow: "at a slow tempo around 72 BPM, with an unhurried groove and room between phrases",
  mid: "at a mid-tempo around 100 BPM, with a steady, natural groove",
  fast: "at a bright tempo around 128 BPM, with a lively forward groove",
};

const VOCAL = {
  male: "A clear male vocal",
  female: "A warm female vocal",
  duet: "Male and female vocals",
};

const INSTRUMENT_ROLE = {
  acoustic: "acoustic guitar as the harmonic bed",
  electric: "electric guitar for colour and lift",
  piano: "piano for melodic support",
  violin: "violin for lyrical lines",
  synth: "synthesizer for atmosphere",
  drums: "drum kit for the groove",
  harmonica: "harmonica as a simple melodic colour",
};

const INSTRUMENT_ZH = {
  acoustic: "木結他",
  electric: "電結他",
  piano: "鋼琴",
  violin: "小提琴",
  synth: "合成器",
  drums: "爵士鼓",
  harmonica: "口琴",
};

const MOOD_EN = {
  warm: "warm",
  grateful: "grateful",
  happy: "cheerful",
  moved: "touching",
  lively: "lively",
  nostalgic: "nostalgic",
  calm: "calm",
  hopeful: "hopeful",
  sweet: "sweet",
  tender: "tender",
  inspiring: "inspiring",
  festive: "festive",
  longing: "wistful",
  passionate: "passionate",
  soft: "soft",
};

const MOOD_ORDER = [
  "warm",
  "grateful",
  "happy",
  "moved",
  "lively",
  "nostalgic",
  "calm",
  "hopeful",
  "sweet",
  "tender",
  "inspiring",
  "festive",
  "longing",
  "passionate",
  "soft",
];

const STEP_NAMES = ["歌種", "樂器", "速度", "編曲", "氛圍", "語言", "人聲", "寫詞", "結果"];

const steps = [...document.querySelectorAll(".step")];
const stepperItems = [...document.querySelectorAll(".stepper-item")];
const lyricsInput = document.getElementById("lyrics");
const instrumentExtraInput = document.getElementById("instrument-extra");
const moodExtraInput = document.getElementById("mood-extra");
const emphasisInput = document.getElementById("emphasis");
const thanksInput = document.getElementById("thanks-to");
const seedInput = document.getElementById("seed-lines");
const brainstormInputs = [1, 2, 3].map((n) => document.getElementById(`brainstorm-${n}`));
const geminiHint = document.getElementById("gemini-hint");
const copyGeminiBtn = document.getElementById("copy-gemini");
const lineCount = document.getElementById("line-count");
const lyricsReady = document.getElementById("lyrics-ready");
const instrumentCount = document.getElementById("instrument-count");
const styleOut = document.getElementById("style-out");
const lyricsOut = document.getElementById("lyrics-out");
const progressBar = document.getElementById("progress-bar");
const progress = document.getElementById("progress");
const progressCount = document.getElementById("progress-count");
const live = document.getElementById("live");
const resetBtn = document.getElementById("reset");

let seenReveal = 0;
let booted = false;
let lastStepperIndex = -1;
let latestStyle = "";
let latestLyrics = "";
const copyTimers = new Map();
let resetArmed = false;
let resetTimer = 0;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const textFieldIds = new Set([
  "lyrics",
  "instrument-extra",
  "mood-extra",
  "emphasis",
  "thanks-to",
  "seed-lines",
  "brainstorm-1",
  "brainstorm-2",
  "brainstorm-3",
]);

function announce(message) {
  live.textContent = "";
  window.setTimeout(() => {
    live.textContent = message;
  }, 30);
}

function checkedValue(name) {
  return document.querySelector(`input[name="${name}"]:checked`)?.value || "";
}

function readState() {
  return {
    genre: checkedValue("genre"),
    instruments: [...document.querySelectorAll('input[name="instrument"]:checked')].map(
      (el) => el.value
    ),
    instrumentExtra: instrumentExtraInput.value,
    tempo: checkedValue("tempo"),
    arrangement: checkedValue("arrangement"),
    moods: MOOD_ORDER.filter((id) =>
      document.querySelector(`input[name="mood"][value="${id}"]`)?.checked
    ),
    moodExtra: moodExtraInput.value,
    language: checkedValue("language"),
    vocal: checkedValue("vocal"),
    thanksTo: thanksInput.value,
    seedLines: seedInput.value,
    brainstormLines: brainstormInputs.map((input) => input.value),
    lyrics: lyricsInput.value,
    emphasis: emphasisInput.value,
  };
}

function filledBrainstorm(state) {
  return (state.brainstormLines || []).map((line) => line.trim()).filter(Boolean);
}

function lyricSource(state) {
  if (state.lyrics.trim()) return state.lyrics;
  if (state.seedLines.trim()) return state.seedLines;
  return filledBrainstorm(state).join("\n");
}

function validityOf(state) {
  return [
    Boolean(state.genre),
    state.instruments.length > 0 || state.instrumentExtra.trim().length > 0,
    Boolean(state.tempo),
    Boolean(state.arrangement),
    state.moods.length > 0 || state.moodExtra.trim().length > 0,
    Boolean(state.language),
    Boolean(state.vocal),
    lyricSource(state).trim().length > 0,
  ];
}

function joinZh(items) {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]}和${items[1]}`;
  return `${items.slice(0, -1).join("、")}和${items[items.length - 1]}`;
}

function musicalChoicesReady(state) {
  return Boolean(state.genre && state.tempo && state.arrangement && state.language && state.vocal)
    && (state.instruments.length > 0 || state.instrumentExtra.trim().length > 0)
    && (state.moods.length > 0 || state.moodExtra.trim().length > 0);
}

function buildGeminiPrompt(state) {
  const lang = state.language === "cmn" ? "普通話" : "廣東話";
  const who = state.thanksTo.trim();
  const seed = state.seedLines.trim().replace(/\s*\n\s*/g, " ");
  const ideas = filledBrainstorm(state);
  const moods = state.moods.map((id) => MOOD_ZH[id]).filter(Boolean);
  const extraMood = state.moodExtra.trim();
  if (extraMood) moods.push(extraMood);
  const instruments = state.instruments.map((id) => INSTRUMENT_ZH[id]).filter(Boolean);
  const extraInst = state.instrumentExtra.trim();
  if (extraInst) instruments.push(extraInst);
  const arrangement = state.arrangement === "rich" ? "編曲豐富飽滿" : "編曲簡潔清新";
  let prompt = `請用${lang}寫一首完整歌曲的歌詞，主題是感謝屋企人`;
  if (who) prompt += `，對象是${who}`;
  prompt += "。";
  if (seed) {
    prompt += `請以學生已寫的內容為基礎並加以完成，但保留原意：「${seed}」。`;
  }
  if (ideas.length) {
    const quoted = ideas.map((line) => `「${line}」`).join("");
    prompt += `學生另外寫了這些構思歌詞，請保留原意，並擴寫成主歌和副歌：${quoted}。`;
  }
  prompt += `這首歌的音樂方向是：歌種為${GENRE_ZH[state.genre]}，${TEMPO_ZH[state.tempo]}，氛圍${moods.join("、")}，樂器有${joinZh(instruments)}，${VOCAL_ZH[state.vocal]}，${arrangement}。歌詞的節奏和語氣要配合以上風格。`;
  prompt +=
    "歌曲需包含主歌和副歌（可再加第二段主歌）。語氣真誠、淺白，適合親子場合，不要髒話，也不要寫成愛情歌。每句長度盡量相若，像可以唱出來的歌詞。不要解釋，不要加標題或編號，只輸出完整歌詞本身。";
  return prompt;
}

function currentIndex(flags) {
  const missing = flags.findIndex((ok) => !ok);
  return missing === -1 ? REQUIRED_STEPS : missing;
}

function joinList(items) {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function productionSentence(arrangement, tempo) {
  if (arrangement === "clean" && tempo === "slow") {
    return "The mix is intimate and radio-ready: the vocal sits forward in a warm, spacious space, with a light touch and no dense production.";
  }
  if (arrangement === "clean") {
    return "The mix is clean and radio-ready, with a clear vocal, gentle polish, and enough air that the track feels fresh rather than busy.";
  }
  if (tempo === "slow") {
    return "The mix is warm, polished, and spacious, with a fuller instrumental bed, a controlled low end, and the vocal still in front.";
  }
  return "The mix is full and radio-ready, energetic but controlled, with a polished sheen and the vocal kept easy to follow.";
}

function buildStyle(state) {
  const roles = state.instruments.map((id) => INSTRUMENT_ROLE[id]).filter(Boolean);
  const extraInst = state.instrumentExtra.trim();
  const moodWords = state.moods.map((id) => MOOD_EN[id]).filter(Boolean);
  const extraMood = state.moodExtra.trim();
  const emphasis = state.emphasis.trim();
  const rich = state.arrangement === "rich";
  const lang = state.language === "cmn" ? "Mandarin" : "Cantonese";
  const vocalLead = VOCAL[state.vocal] || "The vocal";
  const vocalTail =
    state.vocal === "duet"
      ? `sing in ${lang} as a close duet, sincere and conversational, for a short thank-you to family.`
      : `sings in ${lang}, sincere and close, for a short thank-you to family.`;

  const arrange = rich
    ? "in a full, layered arrangement where the parts support one another and the vocal stays easy to follow"
    : "in a clean, uncluttered arrangement where each part has a clear role and the vocal is never crowded";
  let instruments;
  if (roles.length && extraInst) {
    instruments = `Use ${joinList(roles)}, and also include ${extraInst}, ${arrange}.`;
  } else if (roles.length) {
    instruments = `Use ${joinList(roles)}, ${arrange}.`;
  } else {
    instruments = `Use these instruments: ${extraInst}, ${arrange}.`;
  }

  let mood = moodWords.length
    ? `The mood is ${joinList(moodWords)}, in the spirit of a sincere thank-you to family`
    : "The mood is a sincere thank-you to family";
  if (extraMood) mood += `, with this extra feeling: ${extraMood}`;
  if (emphasis) mood += `, and with this detail brought forward: ${emphasis}`;
  mood += ".";

  return [
    `${GENRE_LEAD[state.genre]} ${TEMPO[state.tempo]}.`,
    `${vocalLead} ${vocalTail}`,
    instruments,
    mood,
    productionSentence(rich ? "rich" : "clean", state.tempo),
  ].join(" ");
}

function buildLyrics(raw) {
  const text = raw.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!text) return "";
  if (/^\s*\[[A-Za-z][^\]]*\]/.test(text)) return text;
  return `[Verse]\n${text}`;
}

function lyricLineCount(text) {
  return text
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean).length;
}

function lineCountMessage(count) {
  if (count <= 0) return "貼上完整歌詞，一句一行。主歌和副歌都可以。";
  if (count < 8) return `已寫 ${count} 行。完整歌曲通常還會再長一點，也可以先到下面的結果。`;
  return `已寫 ${count} 行。可以到下面的結果。`;
}

function paintSelections() {
  document.querySelectorAll(".choice, .chip, .tile").forEach((el) => {
    const input = el.querySelector("input");
    el.classList.toggle("is-selected", Boolean(input && input.checked));
  });
}

function paintInstrumentSummary(state) {
  const names = state.instruments.map((id) => INSTRUMENT_ZH[id] || id);
  const extra = state.instrumentExtra.trim();
  if (extra) names.push(extra);
  instrumentCount.textContent = names.length ? `已選：${names.join("、")}` : "尚未選擇。";
}

function updateResult(state, flags) {
  const ready = flags.every(Boolean);
  lyricsReady.hidden = !flags[7];
  if (!ready) {
    latestStyle = "";
    latestLyrics = "";
    styleOut.textContent = "";
    lyricsOut.textContent = "";
    return;
  }
  latestStyle = buildStyle(state);
  latestLyrics = buildLyrics(lyricSource(state));
  styleOut.textContent = latestStyle;
  lyricsOut.textContent = latestLyrics;
}

function updateStepper(current) {
  const done = Math.min(current, REQUIRED_STEPS);
  progressCount.textContent = `${done}／${REQUIRED_STEPS}`;
  progressBar.style.width = `${(done / REQUIRED_STEPS) * 100}%`;
  progress.setAttribute("aria-valuenow", String(done));
  progress.setAttribute("aria-valuemax", String(REQUIRED_STEPS));
  stepperItems.forEach((item, index) => {
    const isCurrent = index === current;
    item.classList.toggle("is-current", isCurrent);
    item.classList.toggle("is-done", index < current);
    item.disabled = index > current;
    if (isCurrent) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  const currentItem = stepperItems[current];
  if (currentItem && booted && current !== lastStepperIndex) {
    const row = currentItem.parentElement;
    const left = currentItem.offsetLeft - (row.clientWidth - currentItem.clientWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? "auto" : "smooth" });
  }
  lastStepperIndex = current;
}

function update(options = {}) {
  const state = readState();
  const flags = validityOf(state);
  const current = currentIndex(flags);
  const revealCount = current + 1;

  steps.forEach((step, index) => {
    step.hidden = index > current;
    step.classList.toggle("is-current", index === current);
    step.classList.toggle("is-done", index < current);
  });

  paintSelections();
  paintInstrumentSummary(state);
  lineCount.textContent = lineCountMessage(lyricLineCount(lyricSource(state)));
  updateResult(state, flags);
  updateStepper(current);

  if (!booted) {
    seenReveal = revealCount;
  } else if (revealCount > seenReveal) {
    const typing = textFieldIds.has(document.activeElement?.id);
    if (!typing) {
      steps[current].scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }
    announce(`下一步：${STEP_NAMES[current]}`);
    seenReveal = revealCount;
  } else {
    seenReveal = revealCount;
  }

  if (options.save !== false) save(state);
}

function save(state) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    /* Private mode can refuse storage. The wizard still works. */
  }
}

function restore() {
  let data = null;
  try {
    data = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
  } catch (err) {
    data = null;
  }
  if (!data || typeof data !== "object") return;

  const check = (name, value) => {
    const input = [...document.querySelectorAll(`input[name="${name}"]`)].find(
      (el) => el.value === value
    );
    if (input) input.checked = true;
  };

  if (typeof data.genre === "string") check("genre", data.genre);
  if (Array.isArray(data.instruments)) {
    data.instruments.forEach((value) => {
      if (typeof value === "string") check("instrument", value);
    });
  }
  if (typeof data.instrumentExtra === "string") instrumentExtraInput.value = data.instrumentExtra;
  if (typeof data.tempo === "string") check("tempo", data.tempo);
  if (typeof data.arrangement === "string") check("arrangement", data.arrangement);
  if (Array.isArray(data.moods)) {
    data.moods.forEach((value) => {
      if (typeof value === "string") check("mood", value);
    });
  }
  if (typeof data.moodExtra === "string") moodExtraInput.value = data.moodExtra;
  if (typeof data.language === "string") check("language", data.language);
  if (typeof data.vocal === "string") check("vocal", data.vocal);
  if (typeof data.thanksTo === "string") thanksInput.value = data.thanksTo;
  if (typeof data.seedLines === "string") seedInput.value = data.seedLines;
  if (Array.isArray(data.brainstormLines)) {
    data.brainstormLines.slice(0, 3).forEach((line, index) => {
      if (typeof line === "string" && brainstormInputs[index]) brainstormInputs[index].value = line;
    });
  }
  if (typeof data.lyrics === "string") lyricsInput.value = data.lyrics;
  if (typeof data.emphasis === "string") emphasisInput.value = data.emphasis;
}

function selectElementText(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.top = "0";
  helper.style.left = "0";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.focus();
  helper.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(helper);
  if (!ok) throw new Error("copy failed");
}

function showCopied(button) {
  const label = button.dataset.label || "複製";
  button.textContent = "已複製";
  button.classList.add("is-copied");
  window.clearTimeout(copyTimers.get(button));
  copyTimers.set(
    button,
    window.setTimeout(() => {
      button.textContent = label;
      button.classList.remove("is-copied");
    }, 1600)
  );
}

async function onCopy(button) {
  const target = document.getElementById(button.dataset.target);
  const text = button.dataset.target === "style-out" ? latestStyle : latestLyrics;
  if (!text) return;
  try {
    await copyText(text);
    showCopied(button);
    announce(`已複製：${button.dataset.announce || "內容"}`);
  } catch (err) {
    selectElementText(target);
    announce("未能自動複製，請長按文字再複製");
  }
}

function resetAll() {
  document
    .querySelectorAll('input[type="radio"], input[type="checkbox"]')
    .forEach((input) => {
      input.checked = false;
    });
  lyricsInput.value = "";
  thanksInput.value = "";
  seedInput.value = "";
  brainstormInputs.forEach((input) => {
    input.value = "";
  });
  instrumentExtraInput.value = "";
  moodExtraInput.value = "";
  emphasisInput.value = "";
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    /* Ignore. */
  }
  update({ save: false });
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  announce("已清除，可以重新開始");
}

document.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach((input) => {
  input.addEventListener("change", () => update());
});

[lyricsInput, instrumentExtraInput, moodExtraInput, emphasisInput, thanksInput, seedInput, ...brainstormInputs].forEach(
  (field) => {
    field.addEventListener("input", () => {
      if (field === thanksInput || field === seedInput || brainstormInputs.includes(field)) {
        geminiHint.hidden = true;
      }
      update();
    });
  }
);

copyGeminiBtn.addEventListener("click", async () => {
  const state = readState();
  if (!musicalChoicesReady(state)) {
    geminiHint.textContent =
      "請先完成前面的歌種、樂器、速度、編曲、氛圍、語言和人聲，再複製提示。也可以跳過 Gemini，直接寫歌詞。";
    geminiHint.hidden = false;
    announce("請先完成前面的音樂選擇，再複製 Gemini 提示。");
    return;
  }
  if (!state.thanksTo.trim() && !state.seedLines.trim() && filledBrainstorm(state).length === 0) {
    geminiHint.textContent =
      "請先填「感謝邊個」、你的起點，或至少一句構思歌詞，再複製提示。也可以跳過 Gemini，直接在下面寫歌詞。";
    geminiHint.hidden = false;
    announce("請先寫一點內容，再複製提示。也可以跳過 Gemini，直接寫歌詞。");
    return;
  }
  geminiHint.hidden = true;
  const prompt = buildGeminiPrompt(state);
  try {
    await copyText(prompt);
    showCopied(copyGeminiBtn);
    announce("已複製 Gemini 寫詞提示");
  } catch (err) {
    announce("未能自動複製，請再試一次");
  }
});

document.querySelectorAll(".copy-btn[data-target]").forEach((button) => {
  button.addEventListener("click", () => {
    onCopy(button);
  });
});

stepperItems.forEach((item) => {
  item.addEventListener("click", () => {
    if (item.disabled) return;
    const target = document.getElementById(item.dataset.target);
    if (!target || target.hidden) return;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
});

resetBtn.addEventListener("click", () => {
  if (!resetArmed) {
    resetArmed = true;
    resetBtn.textContent = "再按一次確認清除";
    resetTimer = window.setTimeout(() => {
      resetArmed = false;
      resetBtn.textContent = "重新開始";
    }, 2500);
    return;
  }
  window.clearTimeout(resetTimer);
  resetArmed = false;
  resetBtn.textContent = "重新開始";
  resetAll();
});

restore();
update({ save: false });
booted = true;
