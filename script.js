(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Theme Management
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "light" ? "#f8fafc" : "#070b14");
    }
  }

  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
  }

  themeToggle?.addEventListener("click", () => {
    const nextTheme = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
  });

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function setDrawerOpen(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.hidden = !open;
  }

  mobileMenuBtn?.addEventListener("click", () => {
    const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
    setDrawerOpen(!isExpanded);
  });

  mobileDrawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  /* ------------------------------------------------------------------------
     3. Scroll Progress & Active Section Nav Highlight
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scrollProgressBar");
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  let tickingScroll = false;

  function updateScrollProgress() {
    tickingScroll = false;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) {
      progressBar.style.width = `${ratio}%`;
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!tickingScroll) {
        tickingScroll = true;
        window.requestAnimationFrame(updateScrollProgress);
      }
    },
    { passive: true }
  );
  updateScrollProgress();

  if (sections.length > 0 && "IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     4. Reveal on Scroll & Animated Metric Counters
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");

  function animateCounter(el) {
    if (el.dataset.counted === "true") return;
    el.dataset.counted = "true";

    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion || !target) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }

    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          window.setTimeout(() => {
            entry.target.classList.add("is-visible");
            entry.target.querySelectorAll(".counter").forEach(animateCounter);
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => {
      item.classList.add("is-visible");
      item.querySelectorAll(".counter").forEach(animateCounter);
    });
  }

  /* ------------------------------------------------------------------------
     5. Spotlight Hover Effect for Cards
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Interactive Skills Category Filter
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll(".filter-pill");
  const skillGroups = document.querySelectorAll(".skill-group");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillGroups.forEach((group) => {
        const matches = filter === "all" || group.dataset.category === filter;
        group.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Project Architecture Inspection Modal
     ------------------------------------------------------------------------ */
  const projectDetails = {
    trading: {
      badge: "Jan 2025 – Apr 2025 // Multi-Agent LLM",
      title: "AI Trading Debate System",
      summary:
        "Multi-agent AI trading platform orchestrated with LangGraph, coordinating 9 specialized agents through an LLM-based debate framework and confidence scoring for explainable Buy/Sell/Hold decisions.",
      blocks: [
        {
          heading: "Multi-Agent Orchestration",
          items: [
            "Coordinated 9 specialized agents across market, sentiment, news, and risk analysis roles using LangGraph state graphs.",
            "Structured LLM-based debate rounds synthesize bullish/bearish arguments with confidence scoring to emit explainable Buy/Sell/Hold recommendations."
          ]
        },
        {
          heading: "Contextual Memory & Retrieval Efficiency",
          items: [
            "Integrated financial APIs with FAISS and ChromaDB vector stores for persistent contextual memory.",
            "Applied NLP-driven sentiment analysis across news and market feeds, cutting redundant data retrieval by 30% across iterative decision cycles."
          ]
        },
        {
          heading: "Core Stack",
          items: ["LangGraph, LangChain, FAISS, ChromaDB, Python, NLP"]
        }
      ]
    },
    eeg: {
      badge: "Aug 2024 – Dec 2024 // Spatio-Temporal Deep Learning",
      title: "Emotion Recognition using EEG Signals",
      summary:
        "End-to-end EEG signal processing and spatio-temporal GCN+LSTM deep learning pipeline trained on the DEAP dataset for emotion classification.",
      blocks: [
        {
          heading: "Signal Processing & Model Design",
          items: [
            "Engineered an EEG signal preprocessing and FFT-based frequency feature extraction pipeline on the DEAP dataset.",
            "Designed a hybrid Graph Convolutional Network (GCN) + LSTM architecture to jointly capture spatial brain connectivity and temporal EEG dynamics."
          ]
        },
        {
          heading: "Measured Performance",
          items: [
            "Achieved 94% subject-dependent emotion classification accuracy.",
            "Achieved 75% cross-subject accuracy, outperforming CNN and SVM baselines by 8% and 12% respectively."
          ]
        },
        {
          heading: "Core Stack",
          items: ["GCN, LSTM, TensorFlow, FFT, Python"]
        }
      ]
    }
  };

  const modal = document.getElementById("projectModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalBadge = document.getElementById("modalBadge");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  let lastFocusedTrigger = null;

  function openProjectModal(key, triggerEl) {
    const data = projectDetails[key];
    if (!data || !modal || !modalBody) return;

    lastFocusedTrigger = triggerEl;
    modalBadge.textContent = data.badge;
    modalTitle.textContent = data.title;

    modalBody.innerHTML = "";
    const intro = document.createElement("p");
    intro.textContent = data.summary;
    modalBody.appendChild(intro);

    data.blocks.forEach((block) => {
      const section = document.createElement("div");
      section.className = "modal-block";

      const heading = document.createElement("h4");
      heading.textContent = block.heading;
      section.appendChild(heading);

      const list = document.createElement("ul");
      block.items.forEach((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        list.appendChild(li);
      });
      section.appendChild(list);
      modalBody.appendChild(section);
    });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn?.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    lastFocusedTrigger?.focus();
  }

  document.querySelectorAll(".project-inspect-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.dataset.project, btn);
    });
  });

  modalCloseBtn?.addEventListener("click", closeProjectModal);
  modalBackdrop?.addEventListener("click", closeProjectModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
      setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     8. Copy-to-Clipboard & Toast Notification
     ------------------------------------------------------------------------ */
  const toast = document.getElementById("toast");
  let toastTimeout = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  document.querySelectorAll("[data-copy]").forEach((el) => {
    el.addEventListener("click", async () => {
      const value = el.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied ${value}`);
      } catch {
        showToast(value);
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. Hero Multi-Agent Topology Canvas
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("agentNetworkCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const pointer = { x: null, y: null };
    let width = 0;
    let height = 0;
    let nodes = [];
    let rafId = null;

    function initCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.max(18, Math.min(42, Math.floor(width / 32)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.8 + 1.2
      }));
    }

    function drawNetwork() {
      ctx.clearRect(0, 0, width, height);
      const isLight = htmlEl.getAttribute("data-theme") === "light";
      const nodeColor = isLight ? "rgba(2, 132, 199, 0.5)" : "rgba(56, 189, 248, 0.55)";
      const maxDist = 145;

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        if (pointer.x !== null && pointer.y !== null) {
          const dxp = pointer.x - a.x;
          const dyp = pointer.y - a.y;
          const distP = Math.hypot(dxp, dyp);
          if (distP < 160 && distP > 1) {
            a.x += (dxp / distP) * 0.25;
            a.y += (dyp / distP) * 0.25;
          }
        }

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isLight ? 0.16 : 0.22);
            ctx.strokeStyle = isLight
              ? `rgba(2, 132, 199, ${alpha})`
              : `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = nodeColor;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(drawNetwork);
    }

    canvas.parentElement.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener("pointerleave", () => {
      pointer.x = null;
      pointer.y = null;
    });

    window.addEventListener("resize", initCanvas);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(drawNetwork);
      }
    });

    initCanvas();
    drawNetwork();
  }

  /* ------------------------------------------------------------------------
     10. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
