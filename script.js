(() => {
  const baseContent = window.KALAATVA_CONTENT || { projects: [], services: [], contactEmail: "hello@yourdomain.com" };
  const STORAGE_KEY = "kalaatvaPortfolioDraft_v1";
  let content = loadContent();
  let activeFilter = "All";
  let activeBrandIndex = 0;
  let brandAutoplayTimer = null;
  let toastTimer;

  function loadContent() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return structuredClone(baseContent);
      const savedContent = JSON.parse(saved);
      return {
        ...structuredClone(baseContent),
        ...savedContent,
        brands: Array.isArray(savedContent.brands) ? savedContent.brands : structuredClone(baseContent.brands || [])
      };
    } catch (error) {
      console.warn("Could not load local portfolio draft", error);
      return structuredClone(baseContent);
    }
  }

  function saveContent() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
      showToast("Saved in this browser. Export to publish the changes.");
    } catch (error) {
      showToast("Browser storage is full. Export your data and remove large items.");
    }
    renderProjects();
    renderEditorList();
  }

  function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
  }

  function renderProjects() {
    const grid = document.getElementById("project-grid");
    if (!grid) return;
    const projects = (content.projects || []).filter(project => activeFilter === "All" || project.category === activeFilter);
    document.getElementById("visible-count").textContent = String(projects.length).padStart(2, "0");
    grid.innerHTML = projects.map((project, index) => `
      <article class="project-card" tabindex="0" role="button" aria-label="View ${safeText(project.title)}" data-project-id="${safeText(project.id)}" style="animation-delay:${index * 70}ms">
        <div class="project-image-wrap">
          <img src="${safeText(project.image)}" alt="${safeText(project.title)} — ${safeText(project.category)} artwork" loading="lazy" onerror="this.style.opacity='.18';this.alt='Add artwork at ${safeText(project.image)}'">
          ${project.tag ? `<span class="project-tag">${safeText(project.tag)}</span>` : ""}
        </div>
        <div class="project-meta"><div><h3>${safeText(project.title)}</h3><span class="project-category">${safeText(project.category)}</span></div><span class="project-year">${safeText(project.year || "")}</span></div>
      </article>`).join("");
    grid.querySelectorAll(".project-card").forEach(card => {
      card.addEventListener("click", () => openProject(card.dataset.projectId));
      card.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openProject(card.dataset.projectId); } });
    });
  }

  function renderServices() {
    const grid = document.getElementById("service-grid");
    if (!grid) return;
    grid.innerHTML = (content.services || []).map((service, index) => `
      <article class="service-card reveal" style="--delay:${(index % 3) * .08}s">
        <div class="service-card-top"><span class="service-number">${safeText(service.number || String(index + 1).padStart(2,"0"))} / EXPERTISE</span><span class="service-arrow">↗</span></div>
        <div class="service-art"><img src="${safeText(service.image)}" alt="${safeText(service.alt || service.title)}" loading="lazy"></div>
        <h3>${safeText(service.title)}</h3><p>${safeText(service.description)}</p>
      </article>`).join("");
    observeReveals();
  }


  function renderBrandSlides() {
    const track = document.getElementById("brand-slider-track");
    const dotsWrap = document.getElementById("brand-slider-dots");
    const shell = document.getElementById("brand-slider-shell");
    if (!track || !dotsWrap || !shell) return;
    const brands = content.brands || [];
    const current = document.getElementById("brand-current");
    const total = document.getElementById("brand-total");
    const progress = document.getElementById("brand-slider-progress");
    const previous = shell.querySelector("[data-brand-prev]");
    const next = shell.querySelector("[data-brand-next]");

    if (!brands.length) {
      track.innerHTML = "<p class='brand-empty'>Add brand slides to the brands array in content.js.</p>";
      dotsWrap.innerHTML = "";
      if (current) current.textContent = "00";
      if (total) total.textContent = "00";
      return;
    }

    track.innerHTML = brands.map((brand, index) => `
      <article class="brand-slide ${index === 0 ? "is-active" : ""}" data-brand-slide="${index}" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${brands.length}" aria-hidden="${index === 0 ? "false" : "true"}">
        <div class="brand-slide-art brand-art-${safeText(brand.theme || "lyfcare")}">
          <div class="brand-art-grid" aria-hidden="true"></div>
          <div class="brand-art-top"><span>KALAATVA / BRAND STUDY</span><span>${String(index + 1).padStart(2, "0")} — ${String(brands.length).padStart(2, "0")}</span></div>
          <div class="brand-art-halo" aria-hidden="true"></div>
          <div class="brand-product-set" aria-hidden="true">
            <div class="brand-product brand-product-back"><span>${safeText(brand.name)}</span><i>✳</i><small>${safeText(brand.artLabel || "BRAND WORLD")}</small></div>
            <div class="brand-product brand-product-main"><span class="brand-product-overline">${safeText(brand.category)}</span><strong>${safeText(brand.name)}</strong><span class="brand-product-rule"></span><span class="brand-product-copy">${safeText(brand.artLabel || "MADE WITH INTENT")}</span><i>✳</i><small>BRAND / PACKAGING / STORY</small></div>
            <div class="brand-product brand-product-side"><span>${safeText(brand.name)}</span><i>✳</i><small>${safeText(brand.artLabel || "BRAND WORLD")}</small></div>
          </div>
          <div class="brand-art-bottom"><span>${safeText(brand.category)}</span><span>ART DIRECTION PREVIEW</span></div>
          <div class="brand-art-number">${String(index + 1).padStart(2, "0")}</div>
        </div>
        <div class="brand-slide-copy">
          <div class="brand-slide-meta"><span>SELECTED BRAND / ${String(index + 1).padStart(2, "0")}</span><span><i></i> BRAND WORLD</span></div>
          <p class="eyebrow">${safeText(brand.category)}</p>
          <h3>${safeText(brand.name)}</h3>
          <h4>${safeText(brand.headline || "Built to mean something.")}</h4>
          <p class="brand-slide-description">${safeText(brand.description || "A distinct brand world with its own story and point of view.")}</p>
          <div class="brand-slide-tags">${(brand.tags || []).map(tag => `<span>${safeText(tag)}</span>`).join("")}</div>
          <a href="#work" class="brand-slide-link">EXPLORE THE PORTFOLIO <span>↗</span></a>
          <span class="brand-slide-watermark">${safeText(brand.name)}</span>
        </div>
      </article>`).join("");

    dotsWrap.innerHTML = brands.map((brand, index) => `<button type="button" class="brand-dot ${index === 0 ? "is-active" : ""}" data-brand-to="${index}" aria-label="Show ${safeText(brand.name)}" aria-current="${index === 0 ? "true" : "false"}"><span></span></button>`).join("");
    if (total) total.textContent = String(brands.length).padStart(2, "0");
    if (previous) previous.disabled = brands.length < 2;
    if (next) next.disabled = brands.length < 2;

    const slides = Array.from(track.querySelectorAll("[data-brand-slide]"));
    const dots = Array.from(dotsWrap.querySelectorAll("[data-brand-to]"));
    function showBrand(index) {
      activeBrandIndex = (index + brands.length) % brands.length;
      slides.forEach((slide, i) => {
        const active = i === activeBrandIndex;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
        slide.inert = !active;
      });
      dots.forEach((dot, i) => {
        const active = i === activeBrandIndex;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-current", String(active));
      });
      if (current) current.textContent = String(activeBrandIndex + 1).padStart(2, "0");
      if (progress) progress.style.transform = `scaleX(${(activeBrandIndex + 1) / brands.length})`;
    }

    previous?.addEventListener("click", () => showBrand(activeBrandIndex - 1));
    next?.addEventListener("click", () => showBrand(activeBrandIndex + 1));
    dotsWrap.addEventListener("click", event => {
      const dot = event.target.closest("[data-brand-to]");
      if (dot) showBrand(Number(dot.dataset.brandTo));
    });

    let swipeStartX = null;
    track.addEventListener("pointerdown", event => { if (event.pointerType === "touch") swipeStartX = event.clientX; }, { passive: true });
    track.addEventListener("pointerup", event => {
      if (swipeStartX === null || event.pointerType !== "touch") return;
      const delta = event.clientX - swipeStartX;
      swipeStartX = null;
      if (Math.abs(delta) > 48) showBrand(activeBrandIndex + (delta < 0 ? 1 : -1));
    }, { passive: true });
    track.addEventListener("pointercancel", () => { swipeStartX = null; }, { passive: true });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let brandIsVisible = false;
    function stopBrandAutoplay() { if (brandAutoplayTimer) { clearInterval(brandAutoplayTimer); brandAutoplayTimer = null; } }
    function startBrandAutoplay() {
      stopBrandAutoplay();
      if (reducedMotion || !brandIsVisible || brands.length < 2 || document.hidden) return;
      brandAutoplayTimer = setInterval(() => showBrand(activeBrandIndex + 1), 5600);
    }
    if ("IntersectionObserver" in window) {
      const brandVisibilityObserver = new IntersectionObserver(entries => {
        brandIsVisible = entries.some(entry => entry.isIntersecting);
        brandIsVisible ? startBrandAutoplay() : stopBrandAutoplay();
      }, { threshold: 0.25 });
      brandVisibilityObserver.observe(shell);
    } else {
      brandIsVisible = true;
    }
    shell.addEventListener("mouseenter", stopBrandAutoplay);
    shell.addEventListener("mouseleave", startBrandAutoplay);
    shell.addEventListener("focusin", stopBrandAutoplay);
    shell.addEventListener("focusout", event => { if (!shell.contains(event.relatedTarget)) startBrandAutoplay(); });
    document.addEventListener("visibilitychange", () => document.hidden ? stopBrandAutoplay() : startBrandAutoplay());
    showBrand(0);
    startBrandAutoplay();
  }

  function openProject(id) {
    const project = (content.projects || []).find(item => item.id === id);
    if (!project) return;
    document.getElementById("modal-category").textContent = `${project.category || "PROJECT"} / SELECTED WORK`;
    document.getElementById("modal-title").textContent = project.title || "Untitled project";
    document.getElementById("modal-description").textContent = project.description || "";
    document.getElementById("modal-year").textContent = project.year || "";
    const image = document.getElementById("modal-image");
    image.src = project.image || "";
    image.alt = project.title || "Project artwork";
    document.getElementById("project-modal").classList.add("is-open");
    document.getElementById("project-modal").setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeProject() {
    document.getElementById("project-modal").classList.remove("is-open");
    document.getElementById("project-modal").setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  function observeReveals() {
    const elements = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) { elements.forEach(el => el.classList.add("is-visible")); return; }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: .12, rootMargin: "0px 0px -30px 0px" });
    elements.forEach(el => observer.observe(el));
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3000);
  }

  function openEditor() {
    document.getElementById("editor-panel").classList.add("is-open");
    document.getElementById("editor-panel").setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    renderEditorList();
  }

  function closeEditor() {
    document.getElementById("editor-panel").classList.remove("is-open");
    document.getElementById("editor-panel").setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  function renderEditorList() {
    const list = document.getElementById("editor-project-list");
    if (!list) return;
    list.innerHTML = (content.projects || []).map(project => `
      <div class="editor-project-row"><div><b>${safeText(project.title)}</b><span>${safeText(project.category)} · ${safeText(project.year || "")}</span></div>
      <div class="editor-row-actions"><button type="button" data-edit="${safeText(project.id)}">Edit</button><button type="button" data-delete="${safeText(project.id)}" aria-label="Delete ${safeText(project.title)}">×</button></div></div>`).join("") || "<p class='editor-help'>No projects yet. Add your first project.</p>";
    list.querySelectorAll("[data-edit]").forEach(button => button.addEventListener("click", () => populateForm(button.dataset.edit)));
    list.querySelectorAll("[data-delete]").forEach(button => button.addEventListener("click", () => {
      const project = content.projects.find(item => item.id === button.dataset.delete);
      if (!project || !window.confirm(`Delete “${project.title}” from this portfolio draft?`)) return;
      content.projects = content.projects.filter(item => item.id !== button.dataset.delete);
      saveContent();
    }));
  }

  function populateForm(id) {
    const project = content.projects.find(item => item.id === id);
    if (!project) return;
    document.getElementById("edit-id").value = project.id;
    document.getElementById("edit-title").value = project.title || "";
    document.getElementById("edit-category").value = project.category || "Identity";
    document.getElementById("edit-year").value = project.year || "";
    document.getElementById("edit-description").value = project.description || "";
    document.getElementById("edit-image").value = project.image || "";
    document.getElementById("edit-title").focus();
  }

  function resetForm() { document.getElementById("project-form").reset(); document.getElementById("edit-id").value = ""; }

  function exportContent() {
    const exported = `/* KALAATVA CREATIVES — EDITABLE CONTENT FILE */\n/* Replace your existing content.js with this file to publish your portfolio edits. */\nwindow.KALAATVA_CONTENT = ${JSON.stringify(content, null, 2)};\n`;
    const blob = new Blob([exported], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "content.js"; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    showToast("Updated content.js downloaded. Replace the website's existing file before publishing.");
  }

  // Portfolio filters
  document.querySelectorAll(".filter-chip").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(item => item.classList.remove("is-active"));
    button.classList.add("is-active"); activeFilter = button.dataset.filter; renderProjects();
  }));

  // Project modal
  document.querySelectorAll("[data-close-modal]").forEach(button => button.addEventListener("click", closeProject));
  document.getElementById("close-editor").addEventListener("click", closeEditor);
  document.addEventListener("keydown", event => { if (event.key === "Escape") { closeProject(); closeEditor(); } });

  // Mobile navigation
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.classList.toggle("is-open");
    nav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("is-open"); menuToggle.classList.remove("is-open"); menuToggle.setAttribute("aria-expanded", "false");
  }));

  // Portfolio editor: use ?edit=1 in the address bar.
  document.querySelector(".editor-shortcut").addEventListener("click", event => { event.preventDefault(); history.replaceState({}, "", `${location.pathname}?edit=1`); openEditor(); });
  if (new URLSearchParams(location.search).get("edit") === "1") openEditor();
  document.getElementById("add-project").addEventListener("click", resetForm);
  document.getElementById("reset-form").addEventListener("click", resetForm);
  document.getElementById("project-form").addEventListener("submit", event => {
    event.preventDefault();
    const id = document.getElementById("edit-id").value || `project-${Date.now()}`;
    const project = {
      id,
      title: document.getElementById("edit-title").value.trim(),
      category: document.getElementById("edit-category").value,
      year: document.getElementById("edit-year").value.trim(),
      description: document.getElementById("edit-description").value.trim(),
      image: document.getElementById("edit-image").value.trim(),
      tag: ""
    };
    if (!project.title || !project.image) { showToast("Add a project title and image path first."); return; }
    const index = content.projects.findIndex(item => item.id === id);
    if (index >= 0) content.projects[index] = { ...content.projects[index], ...project };
    else content.projects.unshift(project);
    activeFilter = "All";
    document.querySelectorAll(".filter-chip").forEach(item => item.classList.toggle("is-active", item.dataset.filter === "All"));
    saveContent(); resetForm();
  });
  document.getElementById("export-content").addEventListener("click", exportContent);
  document.getElementById("reset-portfolio").addEventListener("click", () => {
    if (!window.confirm("Discard all local portfolio edits and restore the original demo projects?")) return;
    localStorage.removeItem(STORAGE_KEY); content = structuredClone(baseContent); renderProjects(); renderEditorList(); resetForm(); showToast("Demo portfolio restored in this browser.");
  });

  // Replace the sample contact address in all visible mail links.
  if (content.contactEmail) {
    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
      const subject = link.href.includes("subject=") ? "?subject=Let%27s%20build%20something%20great" : "";
      link.href = `mailto:${content.contactEmail}${subject}`;
      if (link.textContent.includes("@")) link.textContent = content.contactEmail.toUpperCase();
    });
  }

  // An expressive custom cursor: a warm pinpoint, a lagging halo and context labels.
  if (window.matchMedia("(pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    const label = document.querySelector(".cursor-label");
    let x = -100, y = -100, rx = -100, ry = -100;
    window.addEventListener("pointermove", event => {
      x = event.clientX; y = event.clientY;
      dot.style.opacity = ring.style.opacity = "1";
      dot.style.left = `${x}px`; dot.style.top = `${y}px`;
      label.style.left = `${x}px`; label.style.top = `${y}px`;
    }, { passive: true });
    function moveRing() {
      rx += (x - rx) * .16; ry += (y - ry) * .16;
      ring.style.left = `${rx}px`; ring.style.top = `${ry}px`;
      requestAnimationFrame(moveRing);
    }
    moveRing();
    document.addEventListener("pointerover", event => {
      const target = event.target.closest("a,button,.project-card,.why-card,.brand-world,.brand-slide,.service-card");
      if (!target) return;
      ring.classList.add("is-hover");
      label.textContent = target.closest(".project-card") ? "VIEW" : target.closest(".brand-world,.brand-slide") ? "DISCOVER" : target.closest(".why-card,.service-card") ? "EXPLORE" : "OPEN";
      label.classList.add("is-visible");
    });
    document.addEventListener("pointerout", event => {
      const leaving = event.target.closest("a,button,.project-card,.why-card,.brand-world,.brand-slide,.service-card");
      const entering = event.relatedTarget && event.relatedTarget.closest && event.relatedTarget.closest("a,button,.project-card,.why-card,.brand-world,.brand-slide,.service-card");
      if (leaving && !entering) { ring.classList.remove("is-hover"); label.classList.remove("is-visible"); }
    });
    window.addEventListener("pointerout", event => {
      if (!event.relatedTarget) { dot.style.opacity = ring.style.opacity = "0"; label.classList.remove("is-visible"); }
    });
  }

  // The opening logo softly lifts, scales and dissolves as the visitor enters the site.
  const introScene = document.getElementById("intro");
  const introCenter = document.querySelector("[data-intro-center]");
  const progressBar = document.querySelector(".scroll-progress span");
  const siteHeader = document.querySelector(".site-header");
  let scrollFrame = 0;
  function updateScrollExperience() {
    scrollFrame = 0;
    const y = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
    if (siteHeader) siteHeader.classList.toggle("is-scrolled", y > 55);
    if (introScene && introCenter) {
      const progress = Math.min(1, Math.max(0, y / (introScene.offsetHeight * .82)));
      introScene.style.setProperty("--intro-progress", progress.toFixed(3));
      const opacity = Math.max(0, 1 - progress * 1.42);
      const lift = progress * 92;
      const scale = 1 - progress * .13;
      introCenter.style.opacity = opacity.toFixed(3);
      introCenter.style.filter = `blur(${(progress * 6).toFixed(2)}px)`;
      introCenter.style.transform = `translate(-50%, calc(-50% - ${lift.toFixed(1)}px)) scale(${scale.toFixed(3)})`;
      introCenter.style.pointerEvents = progress > .7 ? "none" : "auto";
    }
  }
  window.addEventListener("scroll", () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollExperience);
  }, { passive: true });
  window.addEventListener("resize", updateScrollExperience, { passive: true });
  updateScrollExperience();

  // Gentle magnetic movement for the key calls to action.
  if (window.matchMedia("(pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".button,.nav-contact,.contact-cta,.intro-enter").forEach(element => {
      element.addEventListener("pointermove", event => {
        const rect = element.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) / rect.width;
        const dy = (event.clientY - rect.top - rect.height / 2) / rect.height;
        element.style.setProperty("--mag-x", `${(dx * 7).toFixed(1)}px`);
        element.style.setProperty("--mag-y", `${(dy * 7).toFixed(1)}px`);
      });
      element.addEventListener("pointerleave", () => {
        element.style.setProperty("--mag-x", "0px");
        element.style.setProperty("--mag-y", "0px");
      });
    });
  }

  // Small parallax movement in the hero artwork.
  const parallax = document.querySelector("[data-parallax]");
  if (parallax && window.matchMedia("(pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener("mousemove", event => {
      const rect = parallax.getBoundingClientRect();
      const px = (event.clientX - rect.left - rect.width / 2) / rect.width;
      const py = (event.clientY - rect.top - rect.height / 2) / rect.height;
      parallax.style.transform = `translate(${px * 10}px, ${py * 10}px)`;
    });
  }

  document.getElementById("year").textContent = new Date().getFullYear();
  renderProjects(); renderServices(); renderBrandSlides(); observeReveals();
})();
