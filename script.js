const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");

if (menuButton && mobileNav) {
  menuButton.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("open");
    document.body.classList.toggle("menu-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");

    const icon = menuButton.querySelector("i");
    icon.className = isOpen
      ? "hgi hgi-stroke hgi-cancel-01"
      : "hgi hgi-stroke hgi-menu-01";
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      document.body.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      menuButton.querySelector("i").className =
        "hgi hgi-stroke hgi-menu-01";
    });
  });
}

if (document.documentElement.classList.contains("page-refresh")) {
  const heroLetters = document.querySelectorAll(".hero-letter");
  const lastHeroLetter = heroLetters[heroLetters.length - 1];
  const finishRefreshAnimation = () => {
    document.documentElement.classList.remove("page-refresh");
  };

  if (lastHeroLetter) {
    lastHeroLetter.addEventListener(
      "animationend",
      (event) => {
        if (event.animationName === "hero-letter-drop") {
          finishRefreshAnimation();
        }
      },
      { once: true },
    );
    window.setTimeout(finishRefreshAnimation, 1500);
  }

  heroLetters.forEach((letter) => {
    letter.addEventListener("pointerenter", finishRefreshAnimation, { once: true });
  });
}

if (document.documentElement.classList.contains("copy-refresh")) {
  const heroDescription = document.querySelector(".hero-description");
  const finishCopyReveal = () => {
    document.documentElement.classList.remove("copy-refresh");
  };

  if (heroDescription) {
    heroDescription.addEventListener(
      "animationend",
      (event) => {
        if (event.animationName === "hero-copy-reveal") {
          finishCopyReveal();
        }
      },
      { once: true },
    );
    window.setTimeout(finishCopyReveal, 2400);
  }
}

const experienceStats = document.querySelector(".experience-stats");

if (
  experienceStats &&
  "IntersectionObserver" in window &&
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches
) {
  const statNumbers = [...experienceStats.querySelectorAll(".stat-value")].map(
    (statValue) => ({
      number: statValue.firstChild,
      target: Number(statValue.dataset.count),
    }),
  );
  const duration = 1400;

  const statsObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) {
      return;
    }

    statsObserver.disconnect();
    statNumbers.forEach(({ number }) => {
      number.textContent = "0";
    });

    const startTime = performance.now();
    const countUp = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easedProgress = 1 - (1 - progress) ** 3;

      statNumbers.forEach(({ number, target }) => {
        number.textContent = String(Math.floor(target * easedProgress));
      });

      if (progress < 1) {
        requestAnimationFrame(countUp);
      }
    };

    requestAnimationFrame(countUp);
  }, { threshold: 0.25 });

  statsObserver.observe(experienceStats);
}
