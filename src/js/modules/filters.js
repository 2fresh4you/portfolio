export function initFilters() {
    const buttons = document.querySelectorAll(".filter-btn");
    if (!buttons.length) {
        console.warn("initFilters: Keine .filter-btn Buttons gefunden.");
        return;
    }

    function setActive(value) {
        buttons.forEach((btn) => {
            const active = btn.dataset.filter === value;
            btn.classList.toggle("is-active", active);
        });
    }

    function applyFilter(value) {
        const tiles = document.querySelectorAll(".tile");
        tiles.forEach((tile) => {
            const tag = tile.dataset.tag;
            const show = value === "all" || value === tag;
            tile.classList.toggle("hidden", !show);
        });
    }

    setActive("all");
    applyFilter("all");

    buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const value = btn.dataset.filter || "all";
            setActive(value);
            applyFilter(value);
        });
    });
}
