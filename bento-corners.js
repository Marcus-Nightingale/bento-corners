(() => {
  function bentoCorners(options = {}) {
    const gridSelector = options.gridSelector || "[data-bento-grid]";
    const itemSelector = options.itemSelector || ".card";
    const cornerValue = options.cornerValue || "var(--radius-corner)";
    const baseValue = options.baseValue ?? "0px";
    const epsilon = typeof options.epsilon === "number" ? options.epsilon : 6;

    const grids = Array.from(document.querySelectorAll(gridSelector));
    if (!grids.length) {
      return { update() {} };
    }

    const rafByGrid = new Map();

    const isVisible = (el) => el.getClientRects().length > 0;

    const getItems = (grid) =>
      Array.from(grid.querySelectorAll(itemSelector)).filter(isVisible);

    const applyCorners = (grid) => {
      const items = getItems(grid);
      if (!items.length) return;

      const rects = items.map((el) => ({ el, rect: el.getBoundingClientRect() }));
      let minTop = Infinity;
      let maxBottom = -Infinity;
      let minLeft = Infinity;
      let maxRight = -Infinity;

      for (const { rect } of rects) {
        if (rect.top < minTop) minTop = rect.top;
        if (rect.bottom > maxBottom) maxBottom = rect.bottom;
        if (rect.left < minLeft) minLeft = rect.left;
        if (rect.right > maxRight) maxRight = rect.right;
      }

      for (const { el, rect } of rects) {
        const isTop = rect.top <= minTop + epsilon;
        const isBottom = rect.bottom >= maxBottom - epsilon;
        const isLeft = rect.left <= minLeft + epsilon;
        const isRight = rect.right >= maxRight - epsilon;

        el.style.setProperty("--corner-tl", isTop && isLeft ? cornerValue : baseValue);
        el.style.setProperty("--corner-tr", isTop && isRight ? cornerValue : baseValue);
        el.style.setProperty("--corner-br", isBottom && isRight ? cornerValue : baseValue);
        el.style.setProperty("--corner-bl", isBottom && isLeft ? cornerValue : baseValue);
      }
    };

    const schedule = (grid) => {
      if (rafByGrid.has(grid)) return;
      const raf = requestAnimationFrame(() => {
        rafByGrid.delete(grid);
        applyCorners(grid);
      });
      rafByGrid.set(grid, raf);
    };

    const updateAll = () => {
      grids.forEach(schedule);
    };

    updateAll();

    window.addEventListener("resize", updateAll);
    window.addEventListener("load", updateAll);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateAll).catch(() => {});
    }

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver((entries) => {
        const touched = new Set();
        for (const entry of entries) {
          const grid = entry.target.closest(gridSelector);
          if (grid && !touched.has(grid)) {
            touched.add(grid);
            schedule(grid);
          }
        }
      });

      grids.forEach((grid) => {
        ro.observe(grid);
        getItems(grid).forEach((item) => ro.observe(item));
      });
    }

    return { update: updateAll };
  }

  window["bento-corners"] = bentoCorners;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => bentoCorners());
  } else {
    bentoCorners();
  }
})();
