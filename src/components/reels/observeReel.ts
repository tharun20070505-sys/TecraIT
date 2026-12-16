// React 19 callback ref. Track only mounted reels, preserving manual pause.
export function observeReel(track: HTMLDivElement | null) {
  if (!track || !("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    track.toggleAttribute("data-offscreen", !entry.isIntersecting);
  }, { rootMargin: "100px" });
  observer.observe(track);
  return () => observer.disconnect();
}
