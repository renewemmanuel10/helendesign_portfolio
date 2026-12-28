(function () {
  "use strict";

  const configureImages = () => {
    document.querySelectorAll("main section:not(.glam-hero) img").forEach((image) => {
      if (!image.hasAttribute("loading")) image.loading = "lazy";
      if (!image.hasAttribute("decoding")) image.decoding = "async";
    });

    document.querySelectorAll(".glam-hero img, header img").forEach((image) => {
      image.loading = "eager";
      if (!image.hasAttribute("decoding")) image.decoding = "async";
    });
  };

  const addRevealClass = (element, className) => {
    const hasHoverTransform = Array.from(element.classList).some((name) =>
      /^(?:hover|group-hover|focus-hover|active):(?:scale|rotate|translate|skew)/.test(
        name,
      ),
    );
    if (
      element.closest(".glam-hero") ||
      element.closest("header") ||
      element.classList.contains("is-reveal-pending") ||
      hasHoverTransform
    ) {
      return;
    }
    element.classList.add(className);
  };

  const prepareSectionElements = (section) => {
    section.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((heading) => {
      addRevealClass(heading, "reveal-heading");
    });

    section.querySelectorAll("p").forEach((paragraph) => {
      addRevealClass(paragraph, "reveal-paragraph");
    });

    section.querySelectorAll("img").forEach((image) => {
      addRevealClass(image, "reveal-image");
    });

    section.querySelectorAll("article").forEach((card) => {
      addRevealClass(card, "reveal-card");
    });

    section.querySelectorAll("[data-carousel-track]").forEach((track) => {
      Array.from(track.children).forEach((card) => {
        addRevealClass(card, "reveal-card");
      });
    });

    section.querySelectorAll("[class*='grid']").forEach((grid) => {
      Array.from(grid.children).forEach((block) => {
        if (
          block.children.length &&
          !block.matches("article") &&
          !block.closest("[data-carousel-track]")
        ) {
          addRevealClass(block, "reveal-block");
        }
      });
    });
  };

  const revealSectionElements = (section) => {
    const elements = Array.from(
      section.querySelectorAll(
        ".reveal-heading, .reveal-paragraph, .reveal-image, .reveal-block, .reveal-card",
      ),
    ).filter((element) => !element.closest(".glam-hero"));

    elements.forEach((element, index) => {
      const revealType = Array.from(element.classList).find((name) =>
        name.startsWith("reveal-") && name !== "reveal-visible",
      );
      const groupIndex = elements.slice(0, index).filter((candidate) =>
        candidate.classList.contains(revealType),
      ).length;
      const delay = Math.min(groupIndex * 70, 350);
      element.style.setProperty("--reveal-delay", `${delay}ms`);
      element.classList.add("reveal-visible");
    });
  };

  const initializeSection = (section) => {
    if (section.dataset.sectionInitialized === "true") return;
    section.dataset.sectionInitialized = "true";

    section.querySelectorAll("[data-carousel]").forEach((carousel) => {
      if (typeof window.initializeCarousel === "function") {
        window.initializeCarousel(carousel);
      }
    });

    revealSectionElements(section);
  };

  const revealImmediately = (section) => {
    section.dataset.sectionInitialized = "true";
    section
      .querySelectorAll(
        ".reveal-heading, .reveal-paragraph, .reveal-image, .reveal-block, .reveal-card",
      )
      .forEach((element) => {
        element.style.removeProperty("--reveal-delay");
        element.classList.add("reveal-visible");
      });
  };

  document.addEventListener("DOMContentLoaded", () => {
    configureImages();

    const sections = Array.from(document.querySelectorAll("main section"));
    const hero = document.querySelector("main section.glam-hero");
    const revealSections = sections.filter((section) => section !== hero);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    revealSections.forEach(prepareSectionElements);

    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      revealSections.forEach(revealImmediately);
      revealSections.forEach((section) => {
        section.querySelectorAll("[data-carousel]").forEach((carousel) => {
          if (typeof window.initializeCarousel === "function") {
            window.initializeCarousel(carousel);
          }
        });
      });
      return;
    }

    document.body.classList.add("reveal-enabled");

    const sectionObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          initializeSection(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "250px 0px", threshold: 0.01 },
    );

    window.requestAnimationFrame(() => {
      revealSections.forEach((section) => sectionObserver.observe(section));
    });

    let scrollFrame = null;
    const revealPassedSections = () => {
      const viewportBottom = window.scrollY + window.innerHeight + 250;
      revealSections.forEach((section) => {
        if (
          section.dataset.sectionInitialized !== "true" &&
          section.getBoundingClientRect().top + window.scrollY <= viewportBottom
        ) {
          initializeSection(section);
          sectionObserver.unobserve(section);
        }
      });
    };

    const onViewportChange = () => {
      if (scrollFrame !== null) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = null;
        revealPassedSections();
      });
    };

    window.addEventListener("scroll", onViewportChange, { passive: true });
    window.addEventListener("resize", onViewportChange);
    revealPassedSections();

    reducedMotion.addEventListener("change", (event) => {
      if (!event.matches) return;
      sectionObserver.disconnect();
      window.removeEventListener("scroll", onViewportChange);
      window.removeEventListener("resize", onViewportChange);
      revealSections.forEach(revealImmediately);
      document.body.classList.remove("reveal-enabled");
    });
  });
})();
