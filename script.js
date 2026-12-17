
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. MOBILE NAVIGATION
    // =====================================
    const menu = document.querySelector(".menu");
    const nav = document.querySelector(".nav");

    if (menu && nav) {
      menu.addEventListener("click", () => {
        const opened = nav.classList.toggle("open");
        menu.setAttribute("aria-expanded", String(opened));
      });
    }

    // =====================================
    // 2. REVEAL ANIMATION
    // =====================================
    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05 });

      revealElements.forEach(element => observer.observe(element));
    } else {
      revealElements.forEach(element => element.classList.add("visible"));
    }

    // =====================================
    // 3. PORTFOLIO DATA
    // =====================================
    const data = window.PORTFOLIO_DATA;

    if (data) {
      document.querySelectorAll("[data-profile]").forEach(element => {
        const key = element.dataset.profile;
        const value = data.profile?.[key];
        if (value !== undefined) element.textContent = value;
      });

      document.querySelectorAll("[data-about]").forEach(element => {
        const key = element.dataset.about;
        const value = data.about?.[key];
        if (value !== undefined) element.textContent = value;
      });

      document.querySelectorAll("[data-email]").forEach(element => {
        element.textContent = data.profile?.email || "";
        element.href = "mailto:" + (data.profile?.email || "");
      });

      // Skills renderer
      const skillContainer = document.querySelector("[data-skills-list]");

      if (skillContainer && Array.isArray(data.skills)) {
        skillContainer.innerHTML = data.skills.map((skill, index) => `
          <a class="skill-card" href="${skill.page || '#'}">
            <span class="skill-num">0${index + 1}</span>
            <div class="skill-glyph">${(skill.name || "?").charAt(0)}</div>
            <h3>${skill.name || "Skill"}</h3>
            <p>${skill.description || ""}</p>
            <span class="open">${skill.level || "LEARNING"} ↗</span>
          </a>
        `).join("");
      }

      // Projects renderer (only when a container exists)
      const projectContainer = document.querySelector("[data-projects-list]");

      if (projectContainer && Array.isArray(data.projects)) {
        projectContainer.innerHTML = data.projects.map(project => `
          <article class="letter-row">
            <div class="letter">${project.category || "P"}</div>
            <div class="letter-content">
              <span class="tag">${project.status || "PROJECT"}</span>
              <h2>${project.name || "Untitled Project"}</h2>
              <p>${project.description || ""}</p>
              <div class="chips">
                ${(project.technologies || []).map(tech => `<span>${tech}</span>`).join("")}
              </div>
            </div>
          </article>
        `).join("");
      }

      // Coding progress
      document.querySelectorAll("[data-coding]").forEach(element => {
        const platform = element.dataset.coding;
        const item = data.coding?.[platform];

        if (!item) return;

        const percentage = item.target > 0
          ? Math.min(100, Math.round(item.solved / item.target * 100))
          : 0;

        element.textContent = percentage + "%";
      });
    }

    // =====================================
    // 4. PIXEL PORTRAIT ANIMATION
    // =====================================
    const frame = document.querySelector(".portrait-frame");
    const img = document.getElementById("profilePhoto");
    const canvas = document.getElementById("pixelCanvas");

    if (!frame || !img || !canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let particles = [];
    let animationFrame = null;
    let started = false;

    const CONFIG = {
      pixelSize: 5,
      scatterDistance: 180,
      duration: 2600
    };

    function resizeCanvas() {
      const rect = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);

      canvas.style.width = rect.width + "px";
      canvas.style.height = rect.height + "px";

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticles() {
      const width = frame.clientWidth;
      const height = frame.clientHeight;

      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;

      const offctx = offscreen.getContext("2d", {
        willReadFrequently: true
      });

      if (!offctx || !img.naturalWidth) return;

      const scale = Math.max(
        width / img.naturalWidth,
        height / img.naturalHeight
      );

      const drawWidth = img.naturalWidth * scale;
      const drawHeight = img.naturalHeight * scale;

      const x = (width - drawWidth) / 2;
      const y = (height - drawHeight) / 2;

      offctx.drawImage(img, x, y, drawWidth, drawHeight);

      const pixels = offctx.getImageData(0, 0, width, height).data;

      particles = [];

      for (let py = 0; py < height; py += CONFIG.pixelSize) {
        for (let px = 0; px < width; px += CONFIG.pixelSize) {
          const index = (py * width + px) * 4;

          if (pixels[index + 3] < 100) continue;

          const angle = Math.random() * Math.PI * 2;
          const distance = CONFIG.scatterDistance *
            (0.5 + Math.random());

          particles.push({
            x: px,
            y: py,
            startX: px + Math.cos(angle) * distance,
            startY: py + Math.sin(angle) * distance,
            color: `rgb(${pixels[index]},${pixels[index + 1]},${pixels[index + 2]})`,
            size: CONFIG.pixelSize,
            delay: Math.random() * 0.45
          });
        }
      }
    }

    function easeOut(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function animate(timestamp) {
      if (!animate.startTime) animate.startTime = timestamp;

      const progress = Math.min(
        (timestamp - animate.startTime) / CONFIG.duration,
        1
      );

      ctx.clearRect(0, 0, frame.clientWidth, frame.clientHeight);

      particles.forEach(p => {
        const local = Math.max(
          0,
          Math.min(1, (progress - p.delay) / (1 - p.delay))
        );

        const eased = easeOut(local);

        const currentX = p.startX + (p.x - p.startX) * eased;
        const currentY = p.startY + (p.y - p.startY) * eased;

        ctx.fillStyle = p.color;
        ctx.fillRect(currentX, currentY, p.size, p.size);
      });

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, frame.clientWidth, frame.clientHeight);
        canvas.style.display = "none";
        img.style.opacity = "1";
        frame.classList.add("ready");
      }
    }

    function startAnimation() {
      if (started) return;
      if (!img.naturalWidth) return;

      started = true;

      resizeCanvas();
      createParticles();

      if (!particles.length) {
        img.style.opacity = "1";
        frame.classList.add("ready");
        return;
      }

      img.style.opacity = "0";
      canvas.style.display = "block";

      animate.startTime = null;
      animationFrame = requestAnimationFrame(animate);
    }

    function initialize() {
      if (img.complete && img.naturalWidth > 0) {
        startAnimation();
      } else {
        img.addEventListener("load", startAnimation, { once: true });
        img.addEventListener("error", () => {
          console.error("Portfolio portrait could not load.");
          img.style.opacity = "1";
        }, { once: true });
      }
    }

    initialize();

    window.addEventListener("resize", () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);

      if (started) {
        canvas.style.display = "none";
        img.style.opacity = "1";
        frame.classList.add("ready");
      }
    });

  });
})();
