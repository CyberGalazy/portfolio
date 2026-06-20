# Terminal Portfolio

An interactive, CLI-style personal portfolio website. Visitors type commands
(`help`, `about`, `projects`, `skills`, `contact`, ...) into an in-browser
terminal to learn about you. Pure HTML/CSS/JavaScript — no build step, no
dependencies.

## Features

- ⌨️ **Real terminal feel** — typed commands, echoed input, scrolling output
- ⬆️⬇️ **Command history** — Arrow Up / Down recall previous commands
- ⇥ **Tab autocomplete** — completes command names
- 🎬 **Boot animation** — typewriter intro banner on load
- 🎨 **Theme switching** — clickable color swatches in the title bar *and* a
  `theme` command (`synthwave`, `cyberpunk`, `dark`, `dracula`, `matrix`,
  `light`, `solarized`); your choice is remembered via `localStorage`
- 🪟 **Glassmorphism UI** — frosted terminal window over an animated neon
  gradient, with glowing accents and fade-in output
- 🖱️ **Clickable command chips** — visitors who don't know CLIs can just click
- 🕒 **Live status bar** — ticking clock + current theme
- 🔊 **Sound effects** — toggleable keystroke/boot blips (default off);
  toggle with the 🔇 button or `sound on` / `sound off`

## Run it locally

Option A — just open the file:

> Double-click `index.html` (works in most browsers).

Option B — serve it (recommended; avoids any `file://` quirks):

```bash
cd /Users/apple/Projects/PortfolioWebsite
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Make it yours

**1. Edit your content** — open [`js/data.js`](js/data.js) and replace every
value marked `// TODO`. That's the only file you need to touch for your bio,
skills, projects, experience, education, and social links.

**2. (Optional) Add a command** — open [`js/commands.js`](js/commands.js) and
add an entry to the `commands` object:

```js
resume: {
  description: "Download my resume",
  run() {
    return `Grab it here: ${link("https://example.com/resume.pdf")}`;
  },
},
```

Helpers available inside `run()`:
- `esc(text)` — escape text before putting it in output (always use for data)
- `link(href, label?)` — build a safe external link
- `args` — array of words typed after the command name (e.g. `theme matrix`)

New commands automatically appear in `help` and in Tab autocomplete.

**3. (Optional) Add a theme** — add a palette in
[`css/style.css`](css/style.css) under a new `[data-theme="..."]` block, then
add its name to `AVAILABLE_THEMES` in [`js/terminal.js`](js/terminal.js).

## Available commands

`help` · `about` · `whoami` · `skills` · `projects` · `experience` ·
`education` · `contact` · `social` · `theme` · `sound` · `banner` · `echo` ·
`clear`

## Deploy

It's a static site — host it anywhere:

- **GitHub Pages:** push the repo, enable Pages on the `main` branch (root).
- **Netlify / Vercel:** drag-and-drop the folder, or connect the repo (no build
  command, publish directory = project root).
