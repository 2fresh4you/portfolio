export function renderProjectsGrid(projects) {
  const container = document.getElementById("projectsGrid");
  if (!container) {
    console.warn("renderProjectsGrid: #projectsGrid nicht gefunden.");
    return;
  }

  container.innerHTML = "";

  projects.forEach((project) => {
    const tile = document.createElement("div");
    tile.className = "tile group cursor-pointer";
    tile.dataset.id = project.id;
    tile.dataset.tag = project.tag || "all";
    tile.dataset.span = project.span || "sm";

    const mediaExt = getFileExtension(project.cover);
    const isYouTube = isYouTubeUrl(project.cover);
    const isVideo = !isYouTube && ["mp4", "mov", "webm"].includes(mediaExt);

    let mediaHTML = "";
    if (isYouTube) {
      const id = getYouTubeId(project.cover);
      const thumbSrc = id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : project.cover;
      mediaHTML = `
        <img 
          src="${thumbSrc}" 
          alt="${project.title}"
          loading="lazy"
        >
      `;
    } else if (isVideo) {
      mediaHTML = `
        <video 
          autoplay 
          loop 
          muted 
          playsinline
        >
          <source src="${project.cover}" type="video/${mediaExt === 'mov' ? 'quicktime' : mediaExt}">
        </video>
      `;
    } else {
      mediaHTML = `
        <img 
          src="${project.cover}" 
          alt="${project.title}"
          loading="lazy"
        >
      `;
    }

    tile.innerHTML = `
      <div class="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition-all duration-300 hover:border-white/30">
        <div class="tile-media relative">
          ${mediaHTML}
          
          <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
            <div class="p-5 w-full">
              <p class="text-xs tracking-[0.28em] uppercase text-zinc-300/70">${project.category}</p>
              <h3 class="mt-1 text-base font-medium leading-tight">${project.title}</h3>
            </div>
          </div>
        </div>
      </div>
    `;

    container.appendChild(tile);
  });
}

function getFileExtension(filename) {
  if (!filename) return "";
  return filename.split(".").pop().toLowerCase();
}

function getYouTubeId(src) {
  if (!src) return "";
  const shortMatch = src.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
  if (shortMatch) return shortMatch[1];
  const watchMatch = src.match(/[?&]v=([a-zA-Z0-9_-]+)/);
  if (watchMatch) return watchMatch[1];
  const embedMatch = src.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]+)/);
  if (embedMatch) return embedMatch[1];
  return "";
}

function isYouTubeUrl(src) {
  return Boolean(getYouTubeId(src));
}

