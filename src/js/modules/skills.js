export function initSkills(skills) {
  const container = document.getElementById("skillsContainer");
  if (!container) {
    console.warn("initSkills: #skillsContainer nicht gefunden.");
    return;
  }

  const grouped = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  Object.keys(grouped).forEach((category) => {
    const categorySection = document.createElement("div");
    categorySection.className = "mb-10";

    categorySection.innerHTML = `
      <h3 class="skill-category mb-5 text-xs tracking-[0.28em] uppercase text-zinc-300/70">
        ${category}
      </h3>
      <div class="space-y-4">
        ${grouped[category].map(skill => createSkillBar(skill)).join("")}
      </div>
    `;

    container.appendChild(categorySection);
  });

  initScrollAnimation();
}

function createSkillBar(skill) {
  return `
    <div class="skill-item" data-value="${skill.value}">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm text-zinc-200/90">${skill.name}</span>
        <span class="text-xs text-zinc-400/70 skill-value">0%</span>
      </div>
      
      <div class="skill-bar-outer">
        <div class="skill-bar-inner" style="width: 0%"></div>
      </div>
    </div>
  `;
}

function initScrollAnimation() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateSkillBar(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll(".skill-item").forEach((item) => {
    observer.observe(item);
  });
}

function animateSkillBar(item) {
  if (item.dataset.animated === "true") return;
  item.dataset.animated = "true";

  const targetValue = clampValue(parseInt(item.dataset.value, 10), 0, 100);
  const innerBar = item.querySelector(".skill-bar-inner");
  const valueLabel = item.querySelector(".skill-value");

  if (!innerBar || !valueLabel) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    innerBar.style.transition = "none";
    innerBar.style.width = `${targetValue}%`;
    valueLabel.textContent = `${targetValue}%`;
    return;
  }

  const duration = 2000;
  const start = performance.now();

  innerBar.style.transition = "width 2s cubic-bezier(0.22, 1, 0.36, 1)";
  innerBar.style.width = `${targetValue}%`;

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = easeOutExpo(progress);
    const value = Math.round(targetValue * eased);
    valueLabel.textContent = `${value}%`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
}

function clampValue(value, min, max) {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}
