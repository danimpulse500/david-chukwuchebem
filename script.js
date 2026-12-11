const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");

if (menuButton && mobileNav) {
  menuButton.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("open");
    document.body.classList.toggle("menu-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");

    const icon = menuButton.querySelector("i");
    if (icon) {
      icon.className = isOpen
        ? "hgi hgi-stroke hgi-cancel-01"
        : "hgi hgi-stroke hgi-menu-01";
    }
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      document.body.classList.remove("menu-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      const icon = menuButton.querySelector("i");
      if (icon) {
        icon.className = "hgi hgi-stroke hgi-menu-01";
      }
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

const projects = window.portfolioProjects || [];

function createProjectCard(project) {
  const link = document.createElement("a");
  link.className = "project-card";
  link.href = `project.html?project=${encodeURIComponent(project.slug)}`;
  link.setAttribute("aria-label", `View ${project.title} project`);

  const imageFrame = document.createElement("div");
  imageFrame.className = "project-card-image";

  const image = document.createElement("img");
  image.src = `assets/phena-site/${project.cover}`;
  image.alt = project.alt;
  image.loading = "lazy";
  image.decoding = "async";

  const arrow = document.createElement("span");
  arrow.className = "project-card-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  imageFrame.append(image, arrow);

  const info = document.createElement("div");
  info.className = "project-card-info";
  const title = document.createElement("h3");
  title.className = "project-card-title";
  title.textContent = project.title;
  const category = document.createElement("span");
  category.className = "project-card-category";
  category.textContent = project.category;
  info.append(title, category);

  const summary = document.createElement("p");
  summary.className = "project-card-summary";
  summary.textContent = project.summary;
  link.append(imageFrame, info, summary);

  return link;
}

const featuredProjects = document.querySelector("#featured-projects");
if (featuredProjects) {
  const featuredProjectData = projects.filter((project) => project.featured);
  featuredProjects.replaceChildren(...featuredProjectData.map(createProjectCard));

  const featuredCount = document.querySelector("#featured-project-count");
  if (featuredCount) {
    featuredCount.textContent = `${featuredProjectData.length} projects`;
  }

  const scrollButtons = [
    ...document.querySelectorAll("[data-featured-scroll]"),
  ];

  if (scrollButtons.length > 0) {
    const updateScrollButtons = () => {
      const maxScroll = featuredProjects.scrollWidth - featuredProjects.clientWidth;
      const scrollPosition = featuredProjects.scrollLeft;

      scrollButtons.forEach((button) => {
        const direction = Number(button.dataset.featuredScroll);
        button.disabled =
          direction < 0 ? scrollPosition <= 1 : scrollPosition >= maxScroll - 1;
      });
    };

    featuredProjects.addEventListener(
      "wheel",
      (event) => {
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
          return;
        }

        const maxScroll =
          featuredProjects.scrollWidth - featuredProjects.clientWidth;
        const canScroll =
          event.deltaY > 0
            ? featuredProjects.scrollLeft < maxScroll - 1
            : featuredProjects.scrollLeft > 1;

        if (canScroll) {
          event.preventDefault();
          featuredProjects.scrollLeft += event.deltaY;
        }
      },
      { passive: false },
    );

    scrollButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const firstCard = featuredProjects.querySelector(".project-card");
        if (!firstCard) {
          return;
        }

        const gap = Number.parseFloat(
          getComputedStyle(featuredProjects).columnGap,
        );
        const distance = firstCard.getBoundingClientRect().width + gap;
        featuredProjects.scrollBy({
          left: distance * Number(button.dataset.featuredScroll),
          behavior: "smooth",
        });
      });
    });

    featuredProjects.addEventListener("scroll", updateScrollButtons, {
      passive: true,
    });
    window.addEventListener("resize", updateScrollButtons);
    updateScrollButtons();
  }
}

const allProjectsGrid = document.querySelector("#all-projects");
if (allProjectsGrid) {
  const filterButtons = [
    ...document.querySelectorAll("[data-project-filter]"),
  ];
  const searchInput = document.querySelector("#project-search");
  const resultCount = document.querySelector("#project-results-count");
  const validFilters = new Set([
    "all",
    ...projects.map((project) => project.filter),
  ]);
  const requestedFilter = new URLSearchParams(window.location.search).get(
    "category",
  );
  let activeFilter = validFilters.has(requestedFilter)
    ? requestedFilter
    : "all";

  const renderAllProjects = () => {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const matchingProjects = projects.filter((project) => {
      const matchesFilter =
        activeFilter === "all" || project.filter === activeFilter;
      const searchableText =
        `${project.title} ${project.category} ${project.summary}`.toLowerCase();
      return matchesFilter && searchableText.includes(searchTerm);
    });

    filterButtons.forEach((button) => {
      const filter = button.dataset.projectFilter;
      button.classList.toggle("is-active", filter === activeFilter);
      button.setAttribute("aria-pressed", String(filter === activeFilter));
      const count = document.querySelector(
        `[data-filter-count="${filter}"]`,
      );
      if (count) {
        count.textContent = projects.filter(
          (project) => filter === "all" || project.filter === filter,
        ).length;
      }
    });

    resultCount.textContent = `${matchingProjects.length} ${
      matchingProjects.length === 1 ? "project" : "projects"
    }`;
    if (matchingProjects.length) {
      allProjectsGrid.replaceChildren(
        ...matchingProjects.map(createProjectCard),
      );
      return;
    }

    const emptyState = document.createElement("p");
    emptyState.className = "project-empty-state";
    emptyState.textContent =
      "No projects match that search. Try another title or category.";
    allProjectsGrid.replaceChildren(emptyState);
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.projectFilter;
      renderAllProjects();
    });
  });
  searchInput.addEventListener("input", renderAllProjects);
  renderAllProjects();
}

const projectDetail = document.querySelector("#project-detail");
if (projectDetail) {
  const projectSlug = new URLSearchParams(window.location.search).get("project");
  const project = projects.find((item) => item.slug === projectSlug);
  const title = document.querySelector("#project-title");

  if (!project) {
    document.title = "Project not found — DEXTRUS";
    title.textContent = "Project not found.";
    document.querySelector("#project-summary").textContent =
      "This project link may be out of date. Browse the full work collection to find another project.";
    document.querySelector("#project-cover").hidden = true;
    document.querySelector("#project-gallery").textContent = "";
  } else {
    document.title = `${project.title} — DEXTRUS`;
    title.textContent = project.title;
    document.querySelector("#project-category").textContent = project.category;
    document.querySelector("#project-summary").textContent = project.summary;
    document.querySelector("#project-overview-copy").textContent =
      project.summary;
    document.querySelector("#project-discipline").textContent =
      project.category;
    document.querySelector("#project-focus").textContent =
      project.filter === "mobile"
        ? "Mobile product experience"
        : project.filter === "web"
          ? "Web product experience"
          : project.filter === "consulting"
            ? "Product strategy and UX"
            : "Digital product design";

    const cover = document.querySelector("#project-cover");
    cover.src = `assets/phena-site/${project.cover}`;
    cover.alt = project.alt;

    const currentIndex = projects.indexOf(project);
    const nextProject = projects[(currentIndex + 1) % projects.length];
    const nextLink = document.querySelector("#next-project-link");
    nextLink.href = `project.html?project=${encodeURIComponent(
      nextProject.slug,
    )}`;
    document.querySelector("#next-project-title").textContent =
      nextProject.title;

    const gallery = document.querySelector("#project-gallery");
    fetch("assets/phena-site/manifest.csv")
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Could not load the project image manifest (${response.status}).`,
          );
        }
        return response.text();
      })
      .then((csv) => {
        const [header, ...lines] = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
        const columns = header.split(",");
        const filenameIndex = columns.indexOf("filename");
        const routesIndex = columns.indexOf("used_on");
        const route = `/work/${project.slug}`;
        const images = lines
          .map((line) => line.split(","))
          .filter((row) =>
            row[routesIndex]?.split("; ").includes(route),
          )
          .map((row) => row[filenameIndex])
          .filter((filename) => filename && filename !== project.cover);

        if (!images.length) {
          const message = document.createElement("p");
          message.className = "project-gallery-message";
          message.textContent =
            "There are no additional project images in this case study.";
          gallery.replaceChildren(message);
          return;
        }

        const figures = images.map((filename, index) => {
          const figure = document.createElement("figure");
          const image = document.createElement("img");
          image.src = `assets/phena-site/${filename}`;
          image.alt = `${project.title} project screen ${index + 1}`;
          image.loading = "lazy";
          image.decoding = "async";
          const caption = document.createElement("figcaption");
          caption.textContent = `${project.title} · ${String(index + 1).padStart(
            2,
            "0",
          )}`;
          figure.append(image, caption);
          return figure;
        });
        gallery.replaceChildren(...figures);
      })
      .catch((error) => {
        console.error(error);
        const message = document.createElement("p");
        message.className = "project-gallery-message";
        message.textContent =
          "Project images could not be loaded. Please try refreshing this page.";
        gallery.replaceChildren(message);
      });
  }
}

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});
