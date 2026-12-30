// Tour videos play only for visitors who allow motion, and only once they scroll near them.
// The markup has no autoplay attribute, so reduced-motion visitors (and visitors without
// JavaScript) see the poster image and the video never downloads.
(() => {
  const videos = document.querySelectorAll("video[data-autoplay]");
  if (!videos.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const start = (video) => {
    if (reduce.matches || video.dataset.paused) return;
    video.muted = true;
    video.play().catch(() => {});
  };
  // Homepage clips get a pause button, so nobody is stuck with a moving picture.
  videos.forEach((video) => {
    const shot = video.closest(".fcard .shot");
    if (!shot) return;
    const name = shot.closest(".fcard").querySelector("h3").textContent;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "clip-toggle";
    const label = () => {
      button.textContent = video.paused ? "Play" : "Pause";
      button.setAttribute("aria-label", `${button.textContent} ${name} demo clip`);
    };
    button.addEventListener("click", () => {
      if (video.paused) {
        delete video.dataset.paused;
        video.muted = true;
        video.play().catch(() => {});
      } else {
        video.dataset.paused = "true";
        video.pause();
      }
    });
    video.addEventListener("play", label);
    video.addEventListener("pause", label);
    label();
    shot.append(button);
  });
  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? start(entry.target) : entry.target.pause()));
    }, { rootMargin: "200px 0px" });
    videos.forEach((video) => seen.observe(video));
  } else {
    videos.forEach(start);
  }
  reduce.addEventListener("change", () => {
    videos.forEach((video) => (reduce.matches ? video.pause() : start(video)));
  });
})();
