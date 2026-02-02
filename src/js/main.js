import { projects } from "./data/projects-data.js";
import { skills } from "./data/skills-data.js";
import { renderProjectsGrid } from "./modules/projects.js";
import { initFilters } from "./modules/filters.js";
import { initProjectModal } from "./modules/modal.js";
import { initHeroPortrait } from "./modules/hero.js";
import { initSkills } from "./modules/skills.js";
import { initGridBackground } from "./modules/gridBackground.js";
import { initTimeline } from "./modules/timeline.js";
import { initHeroScramble } from "./modules/textScramble.js";
import cvPdf from "../assets/CV_Bastiné_Pascal.pdf";

document.addEventListener("DOMContentLoaded", () => {
  initGridBackground();
  initHeroPortrait();
  initHeroScramble();
  renderProjectsGrid(projects);
  initFilters();
  initProjectModal(projects);
  initSkills(skills);
  initTimeline();

  const cvLink = document.getElementById("cvDownloadLink");
  if (cvLink) {
    cvLink.href = cvPdf;
    cvLink.setAttribute("download", "CV_Bastiné_Pascal.pdf");
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      const text = btn.dataset.copy;
      if (!text) return;

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).catch(() => { });
        return;
      }

      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "absolute";
      helper.style.left = "-9999px";
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand("copy");
      } catch (err) { }
      document.body.removeChild(helper);
    });
  });
});
