/* ============================================================================
 * commands.js — COMMAND REGISTRY
 * ----------------------------------------------------------------------------
 * Each command is: name -> { description, run(args) -> HTML string }
 * To add a command, just add an entry to the `commands` object below.
 * `args` is an array of the words typed after the command name.
 * Helpers (esc, link) and sound controls come from terminal.js.
 * ========================================================================== */

const commands = {
  help: {
    description: "List all available commands",
    run() {
      const rows = Object.keys(commands)
        .sort()
        .map((name) => {
          const pad = name.padEnd(12, " ");
          return `  <span class="accent">${pad}</span> ${esc(commands[name].description)}`;
        })
        .join("\n");
      return (
        `Available commands:\n\n${rows}\n\n` +
        `<span class="muted">Tip: use Tab to autocomplete, ↑/↓ for history.</span>`
      );
    },
  },

  about: {
    description: "Who I am",
    run() {
      return portfolioData.about.map((p) => esc(p)).join("\n\n");
    },
  },

  whoami: {
    description: "Quick one-line intro",
    run() {
      const p = portfolioData.profile;
      return `<span class="accent">${esc(p.name)}</span> — ${esc(p.title)}. ${esc(p.tagline)}`;
    },
  },

  skills: {
    description: "Technologies I work with",
    run() {
      return Object.entries(portfolioData.skills)
        .map(([group, items]) => {
          const list = items.map((i) => `<span class="chip">${esc(i)}</span>`).join(" ");
          return `<span class="accent">${esc(group)}</span>\n  ${list}`;
        })
        .join("\n\n");
    },
  },

  projects: {
    description: "Things I've built",
    run() {
      return portfolioData.projects
        .map((proj, i) => {
          const tech = proj.tech ? proj.tech.join(", ") : "";
          const head = `<span class="accent">${i + 1}. ${esc(proj.name)}</span>`;
          const desc = `   ${esc(proj.description)}`;
          const stack = tech ? `\n   <span class="muted">stack:</span> ${esc(tech)}` : "";
          const url = proj.link ? `\n   ${link(proj.link)}` : "";
          return `${head}\n${desc}${stack}${url}`;
        })
        .join("\n\n");
    },
  },

  experience: {
    description: "My work history",
    run() {
      return portfolioData.experience
        .map((job) => {
          const head =
            `<span class="accent">${esc(job.role)}</span> @ ${esc(job.company)} ` +
            `<span class="muted">(${esc(job.period)})</span>`;
          let body = "";
          if (job.highlights && job.highlights.length) {
            body = job.highlights
              .map((h) => `  <span class="muted">▸</span> ${esc(h)}`)
              .join("\n");
          } else if (job.summary) {
            body = `  ${esc(job.summary)}`;
          }
          return body ? `${head}\n${body}` : head;
        })
        .join("\n\n");
    },
  },

  education: {
    description: "Where I studied",
    run() {
      return portfolioData.education
        .map((ed) => {
          return (
            `<span class="accent">${esc(ed.degree)}</span>\n  ${esc(ed.school)} ` +
            `<span class="muted">(${esc(ed.period)})</span>`
          );
        })
        .join("\n\n");
    },
  },

  achievements: {
    description: "Awards & recognition",
    run() {
      return portfolioData.achievements
        .map((a) => `<span class="accent">▸</span> ${esc(a)}`)
        .join("\n");
    },
  },

  certifications: {
    description: "Courses & certifications",
    run() {
      return portfolioData.certifications
        .map((c) => `<span class="chip">${esc(c)}</span>`)
        .join(" ");
    },
  },

  contact: {
    description: "How to reach me",
    run() {
      const p = portfolioData.profile;
      const lines = [
        `<span class="accent">Email:</span>    ${link("mailto:" + p.email, p.email)}`,
        `<span class="accent">Location:</span> ${esc(p.location)}`,
      ];
      if (p.available) lines.push(`<span class="muted">/ Solving problems currently</span>`);
      return lines.join("\n") + "\n\n" + commands.social.run();
    },
  },

  social: {
    description: "My links around the web",
    run() {
      const entries = Object.entries(portfolioData.social).filter(([, url]) => url);
      if (!entries.length) return "No social links configured yet.";
      return entries
        .map(([name, url]) => `<span class="accent">${esc(name.padEnd(9, " "))}</span> ${link(url)}`)
        .join("\n");
    },
  },

  sound: {
    description: "Toggle sound effects — `sound on|off`",
    run(args) {
      const arg = (args[0] || "").toLowerCase();
      if (arg === "on") {
        setSound(true);
        return `Sound <span class="accent">on</span>. 🔊`;
      }
      if (arg === "off") {
        setSound(false);
        return `Sound <span class="accent">off</span>. 🔇`;
      }
      // No arg: toggle and report.
      setSound(!isSoundEnabled());
      return `Sound <span class="accent">${isSoundEnabled() ? "on" : "off"}</span>. ` +
        `<span class="muted">Usage: sound on|off</span>`;
    },
  },

  banner: {
    description: "Show the intro banner again",
    run() {
      return renderBanner();
    },
  },

  echo: {
    description: "Print text back — `echo hello`",
    run(args) {
      return esc(args.join(" "));
    },
  },

  clear: {
    description: "Clear the screen",
    // Handled specially by the terminal engine; run() is a no-op.
    run() {
      return "";
    },
  },
};
