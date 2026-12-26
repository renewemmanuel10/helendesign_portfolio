
  // 1) Brand name: letters sharpen in one after another
  const brand = document.getElementById('brand');
  if (brand) {
    [...'ELIANA'].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'letter';
      s.textContent = ch;
      s.style.animationDelay = (0.3 + i * 0.1) + 's';
      brand.appendChild(s);
    });
  }

  // 2) Typewriter cycling through the products
  const phrases = ['lip gloss.', 'beaded jewelry.', 'waist beads.', 'hair accessories.'];
  const typed = document.getElementById('typed');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typed) {
    if (reduced) {
      typed.textContent = phrases[0];
    } else {
      let p = 0, c = 0, deleting = false;
      const tick = () => {
        const word = phrases[p];
        c += deleting ? -1 : 1;
        typed.textContent = word.slice(0, c);
        let delay = deleting ? 45 : 90;
        if (!deleting && c === word.length) { delay = 1700; deleting = true; }
        else if (deleting && c === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 350; }
        setTimeout(tick, delay);
      };
      setTimeout(tick, 2300);
    }
  }






document.addEventListener("DOMContentLoaded", () => {
  const filterButtons = document.querySelectorAll("#gallery-filters button");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((filterButton) => {
        filterButton.className =
          "px-5 py-2 rounded-full bg-surface-container border border-outline-variant/30 text-on-surface text-label-caps font-label-caps uppercase hover:bg-surface-container-high transition-colors";
      });
      button.className =
        "px-5 py-2 rounded-full bg-inverse-surface text-surface text-label-caps font-label-caps uppercase transition-colors";
    });
  });

  const revealTracks = document.querySelectorAll(
    "#male-beaded-necklaces [data-carousel-track], #male-female-hand-bead [data-carousel-track]",
  );
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  if (
    revealTracks.length &&
    !reducedMotion.matches &&
    "IntersectionObserver" in window
  ) {
    revealTracks.forEach((track) => {
      const cards = track.querySelectorAll(
        ".male-necklace-card, .male-female-bead-card",
      );
      if (!cards.length) return;

      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.remove("is-reveal-pending");
              entry.target.classList.add("is-revealed");
              observer.unobserve(entry.target);
            }
          });
        },
        { root: track, threshold: 0.2 },
      );

      reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) {
          revealObserver.disconnect();
          cards.forEach((card) => {
            card.classList.remove("is-reveal-pending");
            card.classList.add("is-revealed");
          });
        }
      });

      cards.forEach((card, index) => {
        card.style.setProperty("--reveal-delay", `${(index % 3) * 90}ms`);
        card.classList.add("is-reveal-pending");
        revealObserver.observe(card);
      });
    });
  }

  const initializeCarousel = (carousel) => {
    if (carousel.dataset.initialized === "true") return;
    carousel.dataset.initialized = "true";
    const track = carousel.querySelector("[data-carousel-track]");
    const previousButton = carousel.querySelector("[data-carousel-previous]");
    const nextButton = carousel.querySelector("[data-carousel-next]");
    const toggleButton = carousel.querySelector("[data-carousel-toggle]");
    const toggleIcon = toggleButton?.querySelector("[data-carousel-icon]");
    const counter = carousel.querySelector("[data-carousel-counter]");
    if (
      !track ||
      !previousButton ||
      !nextButton ||
      !toggleButton ||
      !toggleIcon ||
      !counter
    ) {
      delete carousel.dataset.initialized;
      return;
    }

    const cards = Array.from(track.children);
    if (!cards.length) {
      delete carousel.dataset.initialized;
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let autoplayTimer;
    let isPaused = reducedMotion.matches;
    let isVisible = !("IntersectionObserver" in window);

    const getStep = () => {
      const gap = parseFloat(window.getComputedStyle(track).gap) || 0;
      return cards[0].getBoundingClientRect().width + gap;
    };

    const updateCounter = () => {
      const step = getStep();
      if (!step) return;
      const maxIndex = Math.round(
        (track.scrollWidth - track.clientWidth) / step,
      );
      const currentIndex = Math.min(
        maxIndex,
        Math.round(track.scrollLeft / step),
      );
      counter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
    };

    const updateToggleButton = () => {
      toggleButton.disabled = reducedMotion.matches;
      toggleButton.setAttribute("aria-pressed", String(isPaused));
      toggleButton.setAttribute(
        "aria-label",
        reducedMotion.matches
          ? "Automatic carousel disabled by reduced motion setting"
          : isPaused
            ? "Play automatic carousel"
            : "Pause automatic carousel",
      );
      toggleIcon.textContent = isPaused ? "play_arrow" : "pause";
    };

    const moveCarousel = (direction) => {
      const step = getStep();
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (!step || maxScroll <= 0) return;

      const target = track.scrollLeft + step * direction;
      let left = target;
      if (direction > 0 && target >= maxScroll - 1) {
        left = 0;
      } else if (direction < 0 && target <= 1) {
        left = maxScroll;
      } else {
        left = Math.max(0, Math.min(maxScroll, target));
      }

      track.scrollTo({
        left,
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    };

    const stopAutoplay = () => window.clearInterval(autoplayTimer);
    const startAutoplay = () => {
      stopAutoplay();
      if (
        isPaused ||
        reducedMotion.matches ||
        !isVisible ||
        document.hidden
      ) {
        return;
      }
      autoplayTimer = window.setInterval(() => moveCarousel(1), 4500);
    };

    previousButton.addEventListener("click", () => moveCarousel(-1));
    nextButton.addEventListener("click", () => moveCarousel(1));
    toggleButton.addEventListener("click", () => {
      isPaused = !isPaused;
      updateToggleButton();
      if (isPaused) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });
    track.addEventListener("scroll", updateCounter, { passive: true });
    document.addEventListener("visibilitychange", startAutoplay);
    window.addEventListener("resize", updateCounter);
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) {
        isPaused = true;
        stopAutoplay();
      }
      updateToggleButton();
      startAutoplay();
    });

    if ("IntersectionObserver" in window) {
      const visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            startAutoplay();
          } else {
            stopAutoplay();
          }
        },
        { threshold: 0.1 },
      );
      visibilityObserver.observe(carousel);
    }

    updateToggleButton();
    updateCounter();
    startAutoplay();
  };

  window.initializeCarousel = initializeCarousel;
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    if (carousel.closest(".glam-hero")) initializeCarousel(carousel);
  });
});
