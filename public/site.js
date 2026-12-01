// Landing page motion: reveal blocks as they scroll in, and count the proof figures up once.
// The figures and all text are already in the HTML; this only animates them.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const countUp = (node) => {
    const target = Number(node.dataset.count);
    const started = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - started) / 1100);
      node.textContent = Math.round(target * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const seen = new IntersectionObserver((entries) => {
    let order = 0;
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      setTimeout(() => {
        target.classList.add("in");
        target.querySelectorAll("[data-count]").forEach(countUp);
      }, 90 * order++);
    }
  }, { rootMargin: "0px 0px -8% 0px" });

  // Only blocks still below the screen are hidden, so nothing visible ever flashes.
  for (const node of document.querySelectorAll("[data-reveal]")) {
    if (node.getBoundingClientRect().top < innerHeight) continue;
    node.classList.add("reveal");
    seen.observe(node);
  }
}
