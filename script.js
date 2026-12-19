/* Quizzit landing — mobile navigation, step tabs and live derivative demo */
(() => {
  const menuToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav-menu");

  if (menuToggle && nav) {
    const setMenu = (open) => {
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };

    menuToggle.addEventListener("click", () => {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.matchMedia("(min-width: 921px)").addEventListener("change", (event) => {
      if (event.matches) setMenu(false);
    });
  }

  const tabs = Array.from(document.querySelectorAll(".step-tab[role='tab']"));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  if (tabs.length) {
    const selectTab = (index, focusTab = true) => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        const panel = panels[i];
        if (!panel) return;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
      if (focusTab) tabs[index].focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => selectTab(index, false));
      tab.addEventListener("keydown", (event) => {
        let next = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % tabs.length;
        else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        if (next !== null) {
          event.preventDefault();
          selectTab(next);
        }
      });
    });
  }

  const form = document.getElementById("demo-form");
  const input = document.getElementById("derivada-input");
  const feedback = document.getElementById("derivada-feedback");
  const hintButton = document.getElementById("demo-hint");
  const pizarraStep = document.getElementById("pizarra-step");
  const pizarraLine = document.getElementById("pizarra-line");
  const pizarraCaption = document.getElementById("pizarra-caption");

  if (!form || !input || !feedback || !hintButton || !pizarraStep || !pizarraLine || !pizarraCaption) return;

  const validAnswers = new Set(["6x+2", "2+6x"]);
  let hintVisible = false;
  let result = "idle";

  const normalize = (value) =>
    value
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/\*/g, "")
      .replace(/−/g, "-")
      .replace(/²/g, "^2");

  const setFeedback = (html, tone = "") => {
    feedback.className = "demo-feedback" + (tone ? " " + tone : "");
    feedback.innerHTML = html;
  };

  const renderFeedback = () => {
    if (result === "correct") {
      setFeedback(
        "<strong>Correcto · 6x + 2.</strong> Aplicaste la regla de la potencia término a término. La derivada de la constante es cero.",
        "is-ok",
      );
    } else if (hintVisible) {
      setFeedback(
        '<strong>Pista.</strong> Deriva cada término por separado: multiplica por el exponente y réstale uno al exponente. <span class="feedback-hint">La derivada de una constante es 0.</span>',
      );
    } else if (result === "empty") {
      setFeedback("Escribe una derivada para comprobarla.", "is-bad");
    } else if (result === "wrong") {
      setFeedback("<strong>Todavía no.</strong> Revisa el procedimiento y vuelve a intentarlo.", "is-bad");
    } else {
      setFeedback("");
    }
  };

  const setButtonLabel = () => {
    if (result === "correct") hintButton.textContent = "Probar otra vez";
    else hintButton.textContent = hintVisible ? "Ocultar pista" : "Ver pista";
  };

  const resetDemo = () => {
    result = "idle";
    hintVisible = false;
    input.value = "";
    input.removeAttribute("aria-invalid");
    input.classList.remove("is-ok");
    pizarraStep.textContent = "Paso 1 de 3";
    pizarraLine.innerHTML = '<span class="math">3x<sup>2</sup></span><span class="arrow" aria-hidden="true">→</span><span class="math accent">6x</span>';
    pizarraCaption.textContent = "Multiplica por el exponente y réstale uno al exponente.";
    renderFeedback();
    setButtonLabel();
    input.focus();
  };

  const showSuccess = () => {
    result = "correct";
    hintVisible = false;
    input.setAttribute("aria-invalid", "false");
    input.classList.add("is-ok");
    pizarraStep.textContent = "Paso 3 de 3";
    pizarraLine.innerHTML = '<span class="math">f′(x) =</span><span class="math accent">6x + 2</span>';
    pizarraCaption.textContent = "3x² → 6x, 2x → 2 y −5 → 0. Suma los resultados: 6x + 2.";
    renderFeedback();
    setButtonLabel();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    hintVisible = false;
    if (!input.value.trim()) {
      result = "empty";
      input.setAttribute("aria-invalid", "true");
      input.classList.remove("is-ok");
      renderFeedback();
      setButtonLabel();
      return;
    }
    if (validAnswers.has(normalize(input.value))) {
      showSuccess();
      return;
    }
    result = "wrong";
    input.setAttribute("aria-invalid", "true");
    input.classList.remove("is-ok");
    renderFeedback();
    setButtonLabel();
  });

  input.addEventListener("input", () => {
    if (result === "correct") return;
    input.removeAttribute("aria-invalid");
    input.classList.remove("is-ok");
  });

  hintButton.addEventListener("click", () => {
    if (result === "correct") {
      resetDemo();
      return;
    }
    hintVisible = !hintVisible;
    renderFeedback();
    setButtonLabel();
  });
})();
