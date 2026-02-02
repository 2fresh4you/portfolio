export function initTimeline() {
  const section = document.getElementById("timeline");
  if (!section) {
    console.warn("initTimeline: #timeline nicht gefunden.");
    return;
  }

  const timeline = section.querySelector(".timeline");
  if (!timeline) {
    console.warn("initTimeline: .timeline nicht gefunden.");
    return;
  }

  const items = timeline.querySelectorAll(".timeline-item");
  const progressLine = timeline.querySelector(".timeline-line-progress");
  if (!progressLine) {
    console.warn("initTimeline: .timeline-line-progress nicht gefunden.");
    return;
  }

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let rafId = null;

  const updateLine = () => {
    rafId = null;
    const rect = timeline.getBoundingClientRect();
    if (rect.height <= 0) return;

    const viewportMid = window.innerHeight * 0.5;
    const progress = clamp((viewportMid - rect.top) / rect.height, 0, 1);
    timeline.style.setProperty("--timeline-progress", `${(progress * 100).toFixed(2)}%`);
  };

  const onScroll = () => {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(updateLine);
  };

  updateLine();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateLine);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    {
      threshold: 0.25,
      rootMargin: "0px 0px -10% 0px",
    }
  );

  items.forEach((item) => observer.observe(item));
}
