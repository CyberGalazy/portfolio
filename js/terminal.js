/* ============================================================================
 * terminal.js — THE TERMINAL ENGINE
 * ----------------------------------------------------------------------------
 * Handles input, command history, tab-completion, the boot animation, theme
 * switching, sound, the live clock/status bar, clickable hints, and rendering.
 * No frameworks, no dependencies.
 * ========================================================================== */

/* ---- Shared helpers (used by commands.js) -------------------------------- */

// Escape text so it is safe to drop into innerHTML.
function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Build a safe anchor. label defaults to the href.
function link(href, label) {
  return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label || href)}</a>`;
}

/* ---- Sound (WebAudio, no files) ----------------------------------------- */

let soundEnabled = false;
let audioCtx = null;

function isSoundEnabled() {
  return soundEnabled;
}

function setSound(on) {
  soundEnabled = !!on;
  try {
    localStorage.setItem("portfolio-sound", soundEnabled ? "on" : "off");
  } catch (e) {
    /* ignore */
  }
  onSoundChange(soundEnabled);
}

let onSoundChange = function () {};

// Play a short tone. Created lazily so we respect browser autoplay rules.
function blip(freq, duration, gainVal) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.value = gainVal || 0.025;
    osc.connect(gain).connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    osc.start(now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (duration || 0.05));
    osc.stop(now + (duration || 0.05));
  } catch (e) {
    /* audio not available */
  }
}

/* ---- Banner -------------------------------------------------------------- */

function renderBanner() {
  const p = portfolioData.profile;
  const art = [
    "  ____            _    __       _ _       ",
    " |  _ \\ ___  _ __| |_ / _| ___ | (_) ___  ",
    " | |_) / _ \\| '__| __| |_ / _ \\| | |/ _ \\ ",
    " |  __/ (_) | |  | |_|  _| (_) | | | (_) |",
    " |_|   \\___/|_|   \\__|_|  \\___/|_|_|\\___/ ",
  ].join("\n");
  return (
    `<span class="accent">${art}</span>\n\n` +
    `<span class="accent">${esc(p.name)}</span> — ${esc(p.title)}\n` +
    `<span class="muted">${esc(p.tagline)}</span>\n\n` +
    `Type <span class="accent">help</span> to see available commands, ` +
    `or click a chip below.`
  );
}

/* ---- Terminal core ------------------------------------------------------- */

(function () {
  const scroll = document.getElementById("scroll");
  const output = document.getElementById("output");
  const input = document.getElementById("cmd-input");
  const cursor = document.getElementById("cursor");
  const promptLabel = document.getElementById("prompt-label");
  const inputLine = document.getElementById("input-line");
  const hints = document.getElementById("hints");
  const soundBtn = document.getElementById("sound-toggle");
  const clock = document.getElementById("clock");

  const history = [];
  let historyIndex = 0;
  let acceptingInput = false;

  const promptText = `${portfolioData.profile.handle}@portfolio:~$`;
  promptLabel.textContent = promptText;

  /* --- Output rendering --- */

  function printHTML(html, className) {
    const div = document.createElement("div");
    div.className = "line" + (className ? " " + className : "");
    div.innerHTML = html;
    output.appendChild(div);
    scrollToBottom();
    return div;
  }

  function echoCommand(cmd) {
    printHTML(
      `<span class="prompt">${esc(promptText)}</span> <span class="cmd-echo">${esc(cmd)}</span>`
    );
  }

  function scrollToBottom() {
    scroll.scrollTop = scroll.scrollHeight;
  }

  /* --- Command execution --- */

  function runCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    history.push(trimmed);
    historyIndex = history.length;

    echoCommand(trimmed);

    const [name, ...args] = trimmed.split(/\s+/);
    const key = name.toLowerCase();

    if (key === "clear") {
      output.innerHTML = "";
      return;
    }

    const command = commands[key];
    if (!command) {
      printHTML(
        `<span class="error">command not found: ${esc(name)}</span>\n` +
          `Type <span class="accent">help</span> for a list of commands.`,
        "output-block"
      );
      blip(180, 0.12, 0.03);
      return;
    }

    const result = command.run(args);
    if (result) printHTML(result, "output-block");
  }
  // Expose for clickable hints.
  window.__runCommand = runCommand;

  /* --- Tab completion --- */

  function autocomplete() {
    const value = input.value;
    if (value.includes(" ")) return; // only complete the command name

    const partial = value.trim().toLowerCase();
    if (!partial) return;

    const matches = Object.keys(commands).filter((c) => c.startsWith(partial));
    if (matches.length === 1) {
      input.value = matches[0] + " ";
      syncCursor();
    } else if (matches.length > 1) {
      input.value = longestCommonPrefix(matches);
      syncCursor();
      echoCommand(value);
      printHTML(matches.map((m) => `<span class="accent">${m}</span>`).join("   "));
    }
  }

  function longestCommonPrefix(strs) {
    let prefix = strs[0];
    for (const s of strs) {
      while (!s.startsWith(prefix)) prefix = prefix.slice(0, -1);
    }
    return prefix;
  }

  /* --- History navigation --- */

  function historyPrev() {
    if (!history.length) return;
    historyIndex = Math.max(0, historyIndex - 1);
    input.value = history[historyIndex] || "";
    moveCaretToEnd();
  }

  function historyNext() {
    if (!history.length) return;
    historyIndex = Math.min(history.length, historyIndex + 1);
    input.value = history[historyIndex] || "";
    moveCaretToEnd();
  }

  function moveCaretToEnd() {
    setTimeout(() => {
      input.setSelectionRange(input.value.length, input.value.length);
      syncCursor();
    }, 0);
  }

  // Show the idle block cursor only when the input is empty.
  function syncCursor() {
    cursor.classList.toggle("hidden", input.value.length > 0);
  }

  /* --- Keyboard handling --- */

  input.addEventListener("input", syncCursor);

  input.addEventListener("keydown", (e) => {
    if (!acceptingInput) return;

    // subtle keystroke blip for printable keys
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) blip(660, 0.025, 0.018);

    switch (e.key) {
      case "Enter": {
        e.preventDefault();
        const value = input.value;
        input.value = "";
        syncCursor();
        blip(880, 0.05, 0.02);
        runCommand(value);
        break;
      }
      case "ArrowUp":
        e.preventDefault();
        historyPrev();
        break;
      case "ArrowDown":
        e.preventDefault();
        historyNext();
        break;
      case "Tab":
        e.preventDefault();
        autocomplete();
        break;
      case "l":
      case "L":
        if (e.ctrlKey) {
          e.preventDefault();
          output.innerHTML = "";
        }
        break;
    }
  });

  // Keep focus on the input when clicking the window (unless selecting text or
  // clicking an interactive control).
  document.addEventListener("click", (e) => {
    if (window.getSelection().toString()) return;
    if (e.target.closest("button, a, .hint-chip, .swatch")) return;
    input.focus();
  });

  /* --- Build hint chips --- */

  const HINT_COMMANDS = ["about", "projects", "skills", "experience", "achievements", "contact", "help"];
  HINT_COMMANDS.forEach((cmd) => {
    const btn = document.createElement("button");
    btn.className = "hint-chip";
    btn.textContent = cmd;
    btn.addEventListener("click", () => {
      input.value = "";
      syncCursor();
      input.focus();
      runCommand(cmd);
    });
    hints.appendChild(btn);
  });

  /* --- Sound toggle --- */

  onSoundChange = function (on) {
    soundBtn.textContent = on ? "🔊" : "🔇";
    soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
  };
  soundBtn.addEventListener("click", () => {
    setSound(!soundEnabled);
    if (soundEnabled) blip(720, 0.06, 0.02); // confirmation chirp
  });

  /* --- Live clock --- */

  function tickClock() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* --- Boot / typewriter animation --- */

  function typeWrite(html, speed, done) {
    const div = document.createElement("div");
    div.className = "line output-block";
    output.appendChild(div);

    let i = 0;
    function step() {
      if (i >= html.length) {
        scrollToBottom();
        if (done) done();
        return;
      }
      if (html[i] === "<") {
        const close = html.indexOf(">", i);
        div.innerHTML += html.slice(i, close + 1);
        i = close + 1;
      } else {
        div.innerHTML += html[i];
        i++;
      }
      scrollToBottom();
      setTimeout(step, speed);
    }
    step();
  }

  function boot() {
    // Restore saved sound preference.
    let savedSound = "off";
    try {
      savedSound = localStorage.getItem("portfolio-sound") || "off";
    } catch (e) {
      /* ignore */
    }
    soundEnabled = savedSound === "on";
    onSoundChange(soundEnabled);

    syncCursor();
    inputLine.style.display = "none";

    const bootLines = [
      "<span class='muted'>booting portfolio.os ...</span>",
      "<span class='muted'>loading modules: profile, projects, skills ... ok</span>",
      "<span class='muted'>establishing connection ... ok</span>",
    ];

    let idx = 0;
    function nextLine() {
      if (idx < bootLines.length) {
        printHTML(bootLines[idx]);
        blip(440 + idx * 120, 0.04, 0.015);
        idx++;
        setTimeout(nextLine, 220);
      } else {
        printHTML("");
        typeWrite(renderBanner(), 6, () => {
          printHTML("");
          inputLine.style.display = "flex";
          acceptingInput = true;
          input.focus();
        });
      }
    }
    setTimeout(nextLine, 300);
  }

  boot();
})();
