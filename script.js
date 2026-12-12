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

function getProjectFocus(project) {
  if (project.slug === "robotics-and-software-tutoring") {
    return "Robotics and software education";
  }
  if (project.filter === "mobile") {
    return "Mobile product experience";
  }
  if (project.filter === "web" || project.filter === "web-development") {
    return "Web product experience";
  }
  if (project.filter === "consulting") {
    return "Product strategy and UX";
  }
  return "Digital product design";
}

function getProjectAssetUrl(path) {
  return path.startsWith("assets/") ? path : `assets/phena-site/${path}`;
}

function createProjectGalleryFigure(project, imageData, index) {
  const figure = document.createElement("figure");
  const image = document.createElement("img");
  image.src = getProjectAssetUrl(imageData.src);
  image.alt = imageData.alt || `${project.title} project screen ${index}`;
  image.loading = "lazy";
  image.decoding = "async";
  const caption = document.createElement("figcaption");
  caption.textContent = `${project.title} · ${String(index).padStart(2, "0")}`;
  figure.append(image, caption);
  return figure;
}

function renderProjectGallery(project, gallery) {
  gallery.dataset.projectSlug = project.slug;
  gallery.setAttribute("aria-busy", "true");
  const loadingMessage = document.createElement("p");
  loadingMessage.className = "project-gallery-message";
  loadingMessage.textContent = "Loading project screens…";
  gallery.replaceChildren(loadingMessage);

  if (project.gallery?.length) {
    const figures = project.gallery.map((image, index) =>
      createProjectGalleryFigure(project, image, index + 2),
    );
    gallery.replaceChildren(...figures);
    gallery.setAttribute("aria-busy", "false");
    return;
  }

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
      if (filenameIndex < 0 || routesIndex < 0) {
        throw new Error("The project image manifest is missing required columns.");
      }

      const route = `/work/${project.slug}`;
      const images = lines
        .map((line) => line.split(","))
        .filter((row) => row[routesIndex]?.split("; ").includes(route))
        .map((row) => row[filenameIndex])
        .filter((filename) => filename && filename !== project.cover);

      if (gallery.dataset.projectSlug !== project.slug) {
        return;
      }

      if (!images.length) {
        const message = document.createElement("p");
        message.className = "project-gallery-message";
        message.textContent =
          "There are no additional project images in this case study.";
        gallery.replaceChildren(message);
        gallery.setAttribute("aria-busy", "false");
        return;
      }

      const figures = images.map((filename, index) =>
        createProjectGalleryFigure(project, { src: filename }, index + 1),
      );
      gallery.replaceChildren(...figures);
      gallery.setAttribute("aria-busy", "false");
    })
    .catch((error) => {
      if (gallery.dataset.projectSlug !== project.slug) {
        return;
      }
      console.error(`Could not load gallery for project "${project.slug}".`, error);
      const message = document.createElement("p");
      message.className = "project-gallery-message";
      message.textContent =
        "Project images could not be loaded. Please try refreshing this page.";
      gallery.replaceChildren(message);
      gallery.setAttribute("aria-busy", "false");
    });
}

function createProjectModal(projects) {
  const dialog = document.createElement("dialog");
  dialog.className = "project-modal";
  dialog.setAttribute("aria-labelledby", "project-modal-title");

  const header = document.createElement("div");
  header.className = "project-modal-header";
  const category = document.createElement("p");
  category.className = "project-modal-category";
  const closeButton = document.createElement("button");
  closeButton.className = "project-modal-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Close project details");
  closeButton.textContent = "×";
  header.append(category, closeButton);

  const body = document.createElement("div");
  body.className = "project-modal-body";

  const intro = document.createElement("section");
  intro.className = "project-modal-intro";
  const introCopy = document.createElement("div");
  const title = document.createElement("h2");
  title.className = "project-modal-title";
  title.id = "project-modal-title";
  const summary = document.createElement("p");
  summary.className = "project-modal-summary";
  introCopy.append(title, summary);

  const cover = document.createElement("img");
  cover.className = "project-modal-cover";
  cover.decoding = "async";
  intro.append(introCopy, cover);

  const overview = document.createElement("section");
  overview.className = "project-modal-overview";
  overview.setAttribute("aria-labelledby", "project-modal-overview-title");
  const overviewHeading = document.createElement("div");
  const overviewEyebrow = document.createElement("p");
  overviewEyebrow.className = "section-eyebrow";
  overviewEyebrow.textContent = "Project overview";
  const overviewTitle = document.createElement("h3");
  overviewTitle.className = "section-title";
  overviewTitle.id = "project-modal-overview-title";
  overviewTitle.textContent = "Thoughtful work, built around real needs.";
  overviewHeading.append(overviewEyebrow, overviewTitle);

  const overviewContent = document.createElement("div");
  const overviewCopy = document.createElement("p");
  overviewCopy.className = "about-copy project-modal-overview-copy";
  const details = document.createElement("dl");
  details.className = "project-details";
  const disciplineRow = document.createElement("div");
  const disciplineLabel = document.createElement("dt");
  disciplineLabel.textContent = "Discipline";
  const disciplineValue = document.createElement("dd");
  disciplineRow.append(disciplineLabel, disciplineValue);
  const focusRow = document.createElement("div");
  const focusLabel = document.createElement("dt");
  focusLabel.textContent = "Focus";
  const focusValue = document.createElement("dd");
  focusRow.append(focusLabel, focusValue);
  details.append(disciplineRow, focusRow);
  overviewContent.append(overviewCopy, details);
  overview.append(overviewHeading, overviewContent);

  const gallerySection = document.createElement("section");
  gallerySection.className = "project-modal-gallery-section";
  gallerySection.setAttribute("aria-labelledby", "project-modal-gallery-title");
  const galleryHeading = document.createElement("div");
  galleryHeading.className = "project-gallery-heading";
  const galleryEyebrow = document.createElement("p");
  galleryEyebrow.className = "section-eyebrow";
  galleryEyebrow.textContent = "Selected screens";
  const galleryTitle = document.createElement("h3");
  galleryTitle.className = "section-title";
  galleryTitle.id = "project-modal-gallery-title";
  galleryTitle.textContent = "Inside the project.";
  galleryHeading.append(galleryEyebrow, galleryTitle);
  const gallery = document.createElement("div");
  gallery.className = "project-gallery";
  gallery.setAttribute("aria-live", "polite");
  gallerySection.append(galleryHeading, gallery);

  const footer = document.createElement("div");
  footer.className = "project-modal-footer";
  const nextButton = document.createElement("button");
  nextButton.className = "project-modal-next";
  nextButton.type = "button";
  footer.append(nextButton);

  body.append(intro, overview, gallerySection, footer);
  dialog.append(header, body);
  document.body.append(dialog);

  let activeProject;
  const openProject = (project) => {
    activeProject = project;
    category.textContent = project.category;
    title.textContent = project.title;
    summary.textContent = project.summary;
    cover.src = getProjectAssetUrl(project.cover);
    cover.alt = project.alt;
    overviewCopy.textContent = project.summary;
    disciplineValue.textContent = project.category;
    focusValue.textContent = getProjectFocus(project);

    const currentIndex = projects.indexOf(project);
    const nextProject = projects[(currentIndex + 1) % projects.length];
    nextButton.textContent = `Next project: ${nextProject.title} →`;
    renderProjectGallery(project, gallery);

    if (!dialog.open) {
      document.documentElement.classList.add("project-modal-open");
      dialog.showModal();
    }
  };

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("project-modal-open");
  });
  nextButton.addEventListener("click", () => {
    if (!activeProject) {
      return;
    }
    const currentIndex = projects.indexOf(activeProject);
    openProject(projects[(currentIndex + 1) % projects.length]);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  return openProject;
}

function createProjectCard(project, openProject) {
  const link = document.createElement("a");
  link.className = "project-card";
  link.href = `project.html?project=${encodeURIComponent(project.slug)}`;
  link.setAttribute("aria-label", `View ${project.title} project`);
  link.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    openProject(project);
  });

  const imageFrame = document.createElement("div");
  imageFrame.className = "project-card-image";

  const image = document.createElement("img");
  image.src = getProjectAssetUrl(project.cover);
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

function initializePortfolio(data) {
  const projects = data.projects;
  const toolsById = new Map(data.tools.map((tool) => [tool.id, tool]));
  const openProjectModal = document.querySelector(
    "#featured-projects, #all-projects",
  )
    ? createProjectModal(projects)
    : null;
  const featuredProjects = document.querySelector("#featured-projects");
  if (featuredProjects) {
    const categories = data.categories;
    const activeCategoryName = document.querySelector(".work-category-name");
    const activeCategoryCount = document.querySelector(".work-category-count");
    const categoryMenu = document.querySelector(".work-filter-options");
    const categoryDetails = document.querySelector(".work-filter");
    const toolsList = document.querySelector("#work-tools");
    const toolTemplates = new Map(
      [...toolsList.querySelectorAll("[data-tool-id]")].map((item) => [
        item.dataset.toolId,
        item,
      ]),
    );
    const categoryButtons = new Map();
    let activeCategory = categories.find(
      (category) => category.id === data.defaultCategory,
    );
    const featuredCount = document.querySelector("#featured-project-count");
    const scrollButtons = [
      ...document.querySelectorAll("[data-featured-scroll]"),
    ];

    const updateScrollButtons = () => {
      const maxScroll = featuredProjects.scrollWidth - featuredProjects.clientWidth;
      const scrollPosition = featuredProjects.scrollLeft;

      scrollButtons.forEach((button) => {
        const direction = Number(button.dataset.featuredScroll);
        button.disabled =
          direction < 0 ? scrollPosition <= 1 : scrollPosition >= maxScroll - 1;
      });
    };

    const createToolItem = (tool) => {
      if (tool.icon) {
        const item = document.createElement("li");
        item.className = "work-tool";
        const icon = document.createElement("span");
        icon.className = "work-tool-icon work-tool-icon-image";
        icon.setAttribute("aria-hidden", "true");
        const image = document.createElement("img");
        image.src = tool.icon;
        image.alt = "";
        icon.append(image);
        const name = document.createElement("span");
        name.className = "work-tool-name";
        name.textContent = tool.name;
        item.append(icon, name);
        return item;
      }

      const template = toolTemplates.get(tool.id);
      if (template) {
        const item = template.cloneNode(true);
        item.querySelector(".work-tool-name").textContent = tool.name;
        return item;
      }

      const item = document.createElement("li");
      item.className = "work-tool";
      const icon = document.createElement("span");
      icon.className = "work-tool-icon work-tool-icon-generic";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = tool.mark || tool.name.charAt(0).toUpperCase();
      const name = document.createElement("span");
      name.className = "work-tool-name";
      name.textContent = tool.name;
      item.append(icon, name);
      return item;
    };

    const renderSelectedWork = () => {
      const matchingProjects =
        activeCategory.id === "all"
          ? projects
          : projects.filter((project) => project.filter === activeCategory.id);
      const matchingTools = activeCategory.tools.map((toolId) =>
        toolsById.get(toolId),
      );

      activeCategoryName.textContent = activeCategory.label;
      activeCategoryCount.textContent = String(matchingProjects.length);
      featuredProjects.replaceChildren(
        ...matchingProjects.map((project) =>
          createProjectCard(project, openProjectModal),
        ),
      );
      featuredProjects.scrollLeft = 0;
      toolsList.replaceChildren(...matchingTools.map(createToolItem));
      toolsList.hidden = matchingTools.length === 0;
      if (featuredCount) {
        featuredCount.textContent = `${matchingProjects.length} ${
          matchingProjects.length === 1 ? "project" : "projects"
        }`;
      }
      categoryButtons.forEach((button, categoryId) => {
        button.setAttribute(
          "aria-pressed",
          String(categoryId === activeCategory.id),
        );
      });
      updateScrollButtons();
    };

    categories.forEach((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = category.label;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        activeCategory = category;
        renderSelectedWork();
        categoryDetails.open = false;
      });
      categoryButtons.set(category.id, button);
      categoryMenu.append(button);
    });

    if (!activeCategory) {
      throw new Error(
        `The default portfolio category "${data.defaultCategory}" is not defined.`,
      );
    }

    if (scrollButtons.length > 0) {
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
    }

    renderSelectedWork();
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
          ...matchingProjects.map((project) =>
            createProjectCard(project, openProjectModal),
          ),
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
        getProjectFocus(project);

      const cover = document.querySelector("#project-cover");
      cover.src = getProjectAssetUrl(project.cover);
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
      renderProjectGallery(project, gallery);
    }
  }

}

function validatePortfolioData(data) {
  if (
    !data ||
    !Array.isArray(data.projects) ||
    !Array.isArray(data.categories) ||
    !Array.isArray(data.tools)
  ) {
    throw new TypeError("Portfolio data must include projects, categories, and tools arrays.");
  }

  data.tools.forEach((tool) => {
    if (
      !tool ||
      typeof tool.id !== "string" ||
      typeof tool.name !== "string" ||
      (tool.icon !== undefined && typeof tool.icon !== "string")
    ) {
      throw new TypeError("Each portfolio tool needs an id, name, and optional icon path.");
    }
  });

  const toolIds = new Set(data.tools.map((tool) => tool.id));
  data.categories.forEach((category) => {
    if (
      typeof category.id !== "string" ||
      typeof category.label !== "string" ||
      !Array.isArray(category.tools)
    ) {
      throw new TypeError("Each portfolio category needs an id, label, and tools array.");
    }

    category.tools.forEach((toolId) => {
      if (!toolIds.has(toolId)) {
        throw new Error(
          `Portfolio category "${category.id}" references unknown tool "${toolId}".`,
        );
      }
    });
  });

  if (!data.categories.some((category) => category.id === data.defaultCategory)) {
    throw new Error(
      `The default portfolio category "${data.defaultCategory}" is not defined.`,
    );
  }
}

async function loadPortfolioData() {
  const response = await fetch("portfolio-data.json");
  if (!response.ok) {
    throw new Error(`Could not load portfolio data (${response.status}).`);
  }

  const data = await response.json();
  validatePortfolioData(data);
  initializePortfolio(data);
}

loadPortfolioData().catch((error) => {
  console.error("Portfolio data could not be loaded.", error);
});

document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});
