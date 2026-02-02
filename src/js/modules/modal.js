function isVideo(src) {
    return /\.(mp4|mov|webm)$/i.test(src);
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

function isYouTube(src) {
    return Boolean(getYouTubeId(src));
}

function mainMediaMarkup(src) {
    if (isYouTube(src)) {
        const id = getYouTubeId(src);
        const embedSrc = `https://www.youtube.com/embed/${id}`;
        return `
      <iframe
        src="${embedSrc}"
        class="h-full w-full object-cover opacity-95"
        title="YouTube video player"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
      ></iframe>
    `;
    }
    if (isVideo(src)) {
        return `
      <video
        src="${src}"
        class="h-full w-full object-cover opacity-95"
        controls
        playsinline
        preload="metadata"
      ></video>
    `;
    }
    return `<img src="${src}" alt="" class="h-full w-full object-cover opacity-95" />`;
}

function thumbMarkup(src) {
    if (isYouTube(src)) {
        const id = getYouTubeId(src);
        const thumbSrc = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
        return `<img src="${thumbSrc}" alt="" class="h-20 w-32 object-cover opacity-90" loading="lazy" />`;
    }
    if (isVideo(src)) {
        return `
      <video
        src="${src}"
        class="h-20 w-32 object-cover opacity-90"
        muted
        playsinline
        preload="metadata"
      ></video>
    `;
    }
    return `<img src="${src}" alt="" class="h-20 w-32 object-cover opacity-90" loading="lazy" />`;
}

export function initProjectModal(projects) {
    const grid = document.getElementById("projectsGrid");
    const modal = document.getElementById("projectModal");
    const backdrop = document.getElementById("modalBackdrop");
    const btnClose = document.getElementById("modalClose");

    const modalTitle = document.getElementById("modalTitle");
    const modalCategory = document.getElementById("modalCategory");
    const modalContext = document.getElementById("modalContext");
    const modalRole = document.getElementById("modalRole");
    const modalTools = document.getElementById("modalTools");
    const modalMedia = document.getElementById("modalMedia");
    const modalThumbs = document.getElementById("modalThumbs");

    if (!grid || !modal || !backdrop || !btnClose) return;

    let isOpen = false;

    function showModal() {
        backdrop.classList.remove("hidden");
        modal.classList.remove("hidden");
        modal.classList.add("flex");
        document.documentElement.classList.add("overflow-hidden");

        const panel = modal.querySelector(":scope > div");
        if (panel) {
            panel.classList.remove("modal-leave-active");
            panel.classList.add("modal-enter");
            requestAnimationFrame(() => {
                panel.classList.add("modal-enter-active");
                panel.classList.remove("modal-enter");
            });
        }
    }

    function hideModal() {
        if (!isOpen) return;
        isOpen = false;

        const panel = modal.querySelector(":scope > div");
        if (panel) panel.classList.add("modal-leave-active");

        setTimeout(() => {
            modal.classList.add("hidden");
            modal.classList.remove("flex");
            backdrop.classList.add("hidden");
            document.documentElement.classList.remove("overflow-hidden");
            if (panel) panel.classList.remove("modal-enter-active", "modal-leave-active");
            modalMedia.innerHTML = "";
        }, 210);
    }

    function openModal(project) {
        isOpen = true;

        modalTitle.textContent = project.title;
        modalCategory.textContent = project.category;
        modalContext.textContent = project.context;
        modalRole.textContent = project.role;

        modalTools.innerHTML = project.tools
            .map(
                (t) =>
                    `<span class="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-zinc-200/90">${t}</span>`
            )
            .join("");

        const heroSrc = project.hero || project.cover;
        modalMedia.innerHTML = mainMediaMarkup(heroSrc);

        modalThumbs.innerHTML = (project.gallery || [])
            .map(
                (src, i) => `
        <button
          type="button"
          class="shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-black/20 hover:border-white/25"
          data-src="${src}"
          title="View ${i + 1}"
        >
          ${thumbMarkup(src)}
        </button>
      `
            )
            .join("");

        modalThumbs.querySelectorAll("button").forEach((b) => {
            b.addEventListener("click", () => {
                const src = b.dataset.src;
                if (!src) return;
                modalMedia.innerHTML = mainMediaMarkup(src);
            });
        });

        showModal();
    }

    grid.addEventListener("click", (e) => {
        const tile = e.target.closest(".tile");
        if (!tile) return;

        const id = tile.dataset.id;
        const project = projects.find((p) => p.id === id);
        if (project) openModal(project);
    });

    btnClose.addEventListener("click", hideModal);
    backdrop.addEventListener("click", hideModal);
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") hideModal();
    });
}
