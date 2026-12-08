(() => {
  const panel = document.getElementById("toolPanel");
  const title = document.getElementById("toolTitle");
  const toast = document.getElementById("toast");
  let toastTimer;

  const notify = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2100);
  };

  const names = {
    words: "Word Counter",
    case: "Case Converter",
    color: "Color Generator",
    password: "Password Maker",
    notes: "Quick Notes"
  };

  const templates = {
    words: () => '<label for="wordInput">Enter or paste your text</label><textarea id="wordInput" placeholder="Start typing or paste your text here..."></textarea><div class="tool-stats"><span>Words: <b id="wordCount">0</b></span><span>Characters: <b id="charCount">0</b></span><span>Reading time: <b id="readTime">0 min</b></span></div><div class="panel-actions"><button class="small-button secondary" id="clearWords">Clear text</button></div>',
    case: () => '<label for="caseInput">Your text</label><textarea id="caseInput" placeholder="Type text to convert..."></textarea><div class="panel-actions"><button class="small-button" data-case="upper">UPPERCASE</button><button class="small-button" data-case="lower">lowercase</button><button class="small-button" data-case="title">Title Case</button><button class="small-button secondary" id="copyCase">Copy result</button></div><p class="inline-note" id="caseStatus">Choose a conversion style. Your text stays in this browser.</p>',
    color: () => '<label>Generated color</label><div class="color-preview" id="colorPreview"></div><div class="result-field"><input type="text" id="colorValue" value="#7654E8" readonly><button class="small-button" id="copyColor">Copy HEX</button></div><div class="panel-actions"><button class="small-button" id="newColor">Generate another color</button></div>',
    password: () => '<label for="passLength">Password length</label><input type="number" id="passLength" min="8" max="64" value="16"><div class="panel-actions"><button class="small-button" id="makePassword">Generate password</button></div><label for="passwordOutput" style="margin-top:20px">Your password</label><div class="result-field"><input type="text" id="passwordOutput" placeholder="Your password will appear here" readonly><button class="small-button" id="copyPassword">Copy</button></div><p class="inline-note">Generated locally in your browser using the Web Crypto API when available.</p>',
    notes: () => '<label for="notesInput">Your private note</label><textarea id="notesInput" placeholder="Write an idea, reminder, or quick note..."></textarea><div class="panel-actions"><button class="small-button" id="saveNote">Save note</button><button class="small-button secondary" id="downloadNote">Download .txt</button><button class="small-button secondary" id="clearNote">Clear</button></div><p class="inline-note" id="notesStatus">Notes are stored only in this browser on this device.</p>'
  };

  function copy(value) {
    if (!value) return notify("Nothing to copy yet.");
    if (!navigator.clipboard?.writeText) return notify("Clipboard access unavailable in this browser.");
    navigator.clipboard.writeText(value)
      .then(() => notify("Copied to clipboard."))
      .catch(() => notify("Clipboard access unavailable."));
  }

  function renderTool(key) {
    if (!templates[key]) return;
    title.textContent = names[key];
    panel.innerHTML = templates[key]();
    document.querySelectorAll(".side-tool").forEach(button => {
      button.classList.toggle("selected", button.dataset.tool === key);
    });

    if (key === "words") {
      const input = document.getElementById("wordInput");
      const update = () => {
        const text = input.value.trim();
        const words = text ? text.split(/\s+/).length : 0;
        document.getElementById("wordCount").textContent = words;
        document.getElementById("charCount").textContent = input.value.length;
        document.getElementById("readTime").textContent = words ? Math.max(1, Math.ceil(words / 200)) + " min" : "0 min";
      };
      input.addEventListener("input", update);
      document.getElementById("clearWords").addEventListener("click", () => {
        input.value = "";
        update();
        input.focus();
      });
    }

    if (key === "case") {
      const input = document.getElementById("caseInput");
      panel.querySelectorAll("[data-case]").forEach(button => {
        button.addEventListener("click", () => {
          const mode = button.dataset.case;
          if (mode === "upper") input.value = input.value.toUpperCase();
          if (mode === "lower") input.value = input.value.toLowerCase();
          if (mode === "title") input.value = input.value.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
          document.getElementById("caseStatus").textContent = button.textContent + " applied.";
        });
      });
      document.getElementById("copyCase").addEventListener("click", () => copy(input.value));
    }

    if (key === "color") {
      const generate = () => {
        const hex = "#" + Array.from({ length: 3 }, () =>
          Math.floor(Math.random() * 256).toString(16).padStart(2, "0")
        ).join("").toUpperCase();
        document.getElementById("colorPreview").style.background = hex;
        document.getElementById("colorValue").value = hex;
      };
      document.getElementById("newColor").addEventListener("click", generate);
      document.getElementById("copyColor").addEventListener("click", () => {
        copy(document.getElementById("colorValue").value);
      });
    }

    if (key === "password") {
      document.getElementById("makePassword").addEventListener("click", () => {
        const length = Math.min(64, Math.max(8, Number(document.getElementById("passLength").value) || 16));
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?";
        const bytes = new Uint32Array(length);
        if (window.crypto?.getRandomValues) {
          window.crypto.getRandomValues(bytes);
        } else {
          for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * chars.length);
        }
        document.getElementById("passwordOutput").value = Array.from(bytes, value => chars[value % chars.length]).join("");
      });
      document.getElementById("copyPassword").addEventListener("click", () => {
        copy(document.getElementById("passwordOutput").value);
      });
    }

    if (key === "notes") {
      const input = document.getElementById("notesInput");
      const status = document.getElementById("notesStatus");
      try {
        input.value = localStorage.getItem("hamzaCreativeQuickNote") || "";
      } catch (error) {
        status.textContent = "Local storage is unavailable in this browser.";
      }
      document.getElementById("saveNote").addEventListener("click", () => {
        try {
          localStorage.setItem("hamzaCreativeQuickNote", input.value);
          status.textContent = "Note saved on this device.";
        } catch (error) {
          status.textContent = "Could not save note in this browser.";
        }
      });
      document.getElementById("clearNote").addEventListener("click", () => {
        input.value = "";
        try {
          localStorage.removeItem("hamzaCreativeQuickNote");
          status.textContent = "Saved note cleared.";
        } catch (error) {
          status.textContent = "Storage is unavailable.";
        }
      });
      document.getElementById("downloadNote").addEventListener("click", () => {
        const blob = new Blob([input.value], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "hamza-quick-note.txt";
        link.click();
        URL.revokeObjectURL(url);
        notify("Note downloaded.");
      });
    }
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-tool]");
    if (button) {
      renderTool(button.dataset.tool);
      document.getElementById("workspace").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  renderTool("words");
})();