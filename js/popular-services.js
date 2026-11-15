const popularTrack = document.getElementById("popularServices");
const carouselButtons = document.querySelectorAll("[data-carousel-direction]");

if (popularTrack instanceof HTMLElement && carouselButtons.length > 0) {
  const updateCarouselButtons = () => {
    const maxScroll = popularTrack.scrollWidth - popularTrack.clientWidth;
    const atStart = popularTrack.scrollLeft <= 1;
    const atEnd = popularTrack.scrollLeft >= maxScroll - 1;

    carouselButtons.forEach((button) => {
      if (!(button instanceof HTMLButtonElement)) return;

      button.disabled =
        button.dataset.carouselDirection === "previous" ? atStart : atEnd;
    });
  };

  carouselButtons.forEach((button) => {
    if (!(button instanceof HTMLButtonElement)) return;

    button.addEventListener("click", () => {
      const firstCard = popularTrack.querySelector(".popular-card");
      if (!(firstCard instanceof HTMLElement)) return;

      const gap = Number.parseFloat(getComputedStyle(popularTrack).columnGap);
      const direction = button.dataset.carouselDirection === "next" ? 1 : -1;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      popularTrack.scrollBy({
        left: direction * (firstCard.getBoundingClientRect().width + gap),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    });
  });

  popularTrack.addEventListener("scroll", updateCarouselButtons, {
    passive: true,
  });
  window.addEventListener("resize", updateCarouselButtons);
  updateCarouselButtons();
}
