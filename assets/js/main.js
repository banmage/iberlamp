/* ==========================================================================
   Iberlamp — interactions
   ========================================================================== */

(function () {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const I18N = window.IBERLAMP_I18N || {};

  /* ------------------------------------------------------------------------
     Preloader
     ------------------------------------------------------------------------ */

  const preloader = $(".preloader");
  const hidePreloader = () => {
    if (!preloader) return;
    preloader.classList.add("is-hidden");
    window.setTimeout(() => preloader.remove(), 900);
  };

  window.addEventListener("load", () => window.setTimeout(hidePreloader, 450));
  window.setTimeout(hidePreloader, 2600);

  /* ------------------------------------------------------------------------
     Header, scroll progress and back-to-top
     ------------------------------------------------------------------------ */

  const header = $(".header");
  const progress = $(".scroll-progress");
  const toTop = $(".to-top");

  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;

    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (toTop) toTop.classList.toggle("is-visible", y > 680);

    if (progress) {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${height > 0 ? Math.min(y / height, 1) : 0})`;
    }

    updateParallax();
  };

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        onScroll();
        ticking = false;
      });
    },
    { passive: true }
  );

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     Parallax
     ------------------------------------------------------------------------ */

  const parallaxItems = $$("[data-parallax]");

  function updateParallax() {
    if (prefersReducedMotion || !parallaxItems.length) return;
    const vh = window.innerHeight;
    parallaxItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      const speed = parseFloat(el.dataset.parallax) || 0.08;
      const offset = (rect.top + rect.height / 2 - vh / 2) * speed;
      el.style.setProperty("--parallax", `${offset.toFixed(1)}px`);
    });
  }

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */

  const burger = $(".burger");
  const mobileMenu = $(".mobile-menu");
  const mobileClose = $(".mobile-menu__close");

  const setMenu = (open) => {
    if (!mobileMenu || !burger) return;
    mobileMenu.classList.toggle("is-open", open);
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
  };

  if (burger) {
    burger.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("is-open")));
  }
  if (mobileClose) mobileClose.addEventListener("click", () => setMenu(false));
  $$(".mobile-menu a").forEach((link) => link.addEventListener("click", () => setMenu(false)));

  /* ------------------------------------------------------------------------
     Search
     ------------------------------------------------------------------------ */

  const searchPanel = $(".search-panel");
  const searchOpen = $("[data-search-open]");
  const searchClose = $(".search-panel__close");
  const searchInput = $(".search-panel input");
  const searchResults = $(".search-results");

  const searchIndex = I18N.searchIndex || [
    { title: "Inicio", type: "Página", url: "index.html", keywords: "home inicio iberlamp" },
    { title: "Sobre nosotros", type: "Página", url: "sobre-nosotros.html", keywords: "empresa historia equipo valores 1975" },
    { title: "Productos", type: "Página", url: "productos.html", keywords: "catálogo iluminación exterior apliques balizas proyectores" },
    { title: "Proyectos", type: "Página", url: "proyectos.html", keywords: "obras instalaciones arquitectura paisaje" },
    { title: "Blog", type: "Página", url: "blog.html", keywords: "noticias artículos consejos luz journal" },
    { title: "Contacto", type: "Página", url: "contacto.html", keywords: "contacto dirección teléfono valencia alaquàs" },
    { title: "Aviso legal", type: "Página", url: "aviso-legal.html", keywords: "legal privacidad cookies datos" },
    { title: "Catálogo 2026", type: "Recurso", url: "contacto.html", keywords: "catálogo pdf descargar" },
    { title: "Variedades de iluminación exterior", type: "Artículo", url: "blog-iluminacion-exterior.html", keywords: "guía elegir luminarias fachada jardín" },
    { title: "EPOXI + GRAFENO", type: "Artículo", url: "blog-epoxi-grafeno.html", keywords: "acabado recubrimiento resistencia clima" },
    { title: "Luz y paisaje: cinco claves", type: "Artículo", url: "blog-luz-paisaje.html", keywords: "jardín paisaje capas luz" },
    { title: "Temperatura de color", type: "Artículo", url: "blog-temperatura-color.html", keywords: "3000k 4000k luz cálida neutra" },
    { title: "Serie Pilot", type: "Producto", url: "productos.html", keywords: "pilot aplique led 12w ip65" },
    { title: "Serie Fox", type: "Producto", url: "productos.html", keywords: "fox aplique led 12w 20w ip65" },
    { title: "Serie Zerouno", type: "Producto", url: "productos.html", keywords: "zerouno aplique led 10w 12w ip65" },
    { title: "Serie Cap", type: "Producto", url: "productos.html", keywords: "cap aplique led 12w ip65" },
    { title: "Serie Nome", type: "Producto", url: "productos.html", keywords: "nome aplique led 12w ip65" },
    { title: "Serie Slide", type: "Producto", url: "productos.html", keywords: "slide aplique led 12w ip65" },
    { title: "Serie Nevada", type: "Producto", url: "productos.html", keywords: "nevada aplique led 12w ip65" },
    { title: "Serie Arena", type: "Producto", url: "productos.html", keywords: "arena aplique led 12w ip65" },
    { title: "Serie Tower", type: "Producto", url: "productos.html", keywords: "tower aplique led 16w ip65" }
  ];

  function renderSearch(query) {
    if (!searchResults) return;
    const term = query.trim().toLowerCase();

    if (!term) {
      searchResults.innerHTML =
        `<p class="search-results__empty">${I18N.searchEmpty || "Escribe para buscar productos, proyectos o páginas del sitio."}</p>`;
      return;
    }

    const matches = searchIndex.filter((item) =>
      `${item.title} ${item.keywords}`.toLowerCase().includes(term)
    );

    if (!matches.length) {
      searchResults.innerHTML =
        `<p class="search-results__empty">${I18N.searchNoResults || "No hemos encontrado resultados. Prueba con “aplique”, “catálogo” o “contacto”."}</p>`;
      return;
    }

    searchResults.innerHTML = matches
      .map(
        (item) => `
        <a href="${item.url}">
          <span><strong>${item.title}</strong><small>${item.type}</small></span>
          <svg width="34" height="12" viewBox="0 0 34 12" fill="none" aria-hidden="true"><path d="M0 6h32M27 1l5 5-5 5" stroke="currentColor" stroke-width="1.2"/></svg>
        </a>`
      )
      .join("");
  }

  const setSearch = (open) => {
    if (!searchPanel) return;
    searchPanel.classList.toggle("is-open", open);
    searchPanel.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
    if (open) {
      window.setTimeout(() => searchInput && searchInput.focus(), 320);
      renderSearch(searchInput ? searchInput.value : "");
    }
    if (searchInput) searchInput.value = "";
    if (searchResults) searchResults.innerHTML = "";
  };

  if (searchOpen) searchOpen.addEventListener("click", () => setSearch(true));
  if (searchClose) searchClose.addEventListener("click", () => setSearch(false));
  if (searchInput) searchInput.addEventListener("input", (event) => renderSearch(event.target.value));

  /* ------------------------------------------------------------------------
     Escape key
     ------------------------------------------------------------------------ */

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    setMenu(false);
    setSearch(false);
    closeModal();
  });

  /* ------------------------------------------------------------------------
     Hero slider
     ------------------------------------------------------------------------ */

  const hero = $("[data-hero-slider]");

  if (hero) {
    const slides = $$(".hero__slide", hero);
    const dots = $$(".hero__dot", hero);
    const current = $("[data-current]", hero);
    const nextBtn = $("[data-hero-next]", hero);
    const prevBtn = $("[data-hero-prev]", hero);
    let index = 0;
    let timer = null;
    let clearTimer = null;
    let leaveTimer = null;
    const interval = 6500;
    const clearDelay = 2000;
    const crossfade = 1400;

    const goTo = (next) => {
      if (!slides.length) return;
      const prevIndex = index;
      index = (next + slides.length) % slides.length;

      slides.forEach((slide, i) => {
        slide.classList.toggle("is-active", i === index);
        slide.setAttribute("aria-hidden", String(i !== index));
      });

      const incoming = slides[index];
      const outgoing = slides[prevIndex];

      // Bring the text back and (re)start the photo zoom on the incoming
      // slide. The reflow lets a recycled slide replay its animation.
      incoming.classList.remove("is-cleared", "is-zooming");
      void incoming.offsetWidth;
      if (!prefersReducedMotion) incoming.classList.add("is-zooming");

      // Keep the outgoing photo zoomed until it has faded out, so it never
      // springs back to its original size while still visible.
      if (outgoing && outgoing !== incoming) {
        window.clearTimeout(leaveTimer);
        leaveTimer = window.setTimeout(() => {
          if (!outgoing.classList.contains("is-active")) {
            outgoing.classList.remove("is-zooming", "is-cleared");
          }
        }, crossfade);
      }

      dots.forEach((dot, i) => {
        dot.classList.remove("is-active");
        dot.setAttribute("aria-selected", String(i === index));
        // Restart the progress animation.
        void dot.offsetWidth;
        if (i === index) dot.classList.add("is-active");
      });

      if (current) current.textContent = String(index + 1).padStart(2, "0");
    };

    const scheduleCycle = () => {
      const slide = slides[index];
      if (!slide) return;
      clearTimer = window.setTimeout(() => slide.classList.add("is-cleared"), clearDelay);
      timer = window.setTimeout(() => {
        goTo(index + 1);
        scheduleCycle();
      }, interval);
    };

    const start = () => {
      stop();
      if (prefersReducedMotion) return;
      hero.classList.remove("is-paused");
      scheduleCycle();
    };

    const stop = () => {
      [timer, clearTimer].forEach((pending) => {
        if (pending) window.clearTimeout(pending);
      });
      timer = clearTimer = null;
      hero.classList.add("is-paused");
      const slide = slides[index];
      if (slide) slide.classList.remove("is-cleared");
    };

    const manual = (next) => {
      goTo(next);
      start();
    };

    dots.forEach((dot, i) => dot.addEventListener("click", () => manual(i)));
    if (nextBtn) nextBtn.addEventListener("click", () => manual(index + 1));
    if (prevBtn) prevBtn.addEventListener("click", () => manual(index - 1));

    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);
    hero.addEventListener("focusin", stop);
    hero.addEventListener("focusout", start);

    // Touch / pointer swipe.
    let startX = null;
    hero.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      startX = event.clientX;
    });
    hero.addEventListener("pointerup", (event) => {
      if (startX === null) return;
      const delta = event.clientX - startX;
      startX = null;
      if (Math.abs(delta) < 45) return;
      manual(delta < 0 ? index + 1 : index - 1);
    });

    goTo(0);
    start();
  }

  /* ------------------------------------------------------------------------
     Page hero — reveal the text and dim the image after a short pause
     ------------------------------------------------------------------------ */

  const autoFadeHero = $(".page-hero--fade");
  if (autoFadeHero) {
    if (prefersReducedMotion) {
      autoFadeHero.classList.add("is-revealed");
    } else {
      let heroRevealed = false;
      const revealHero = () => {
        if (heroRevealed) return;
        heroRevealed = true;
        window.setTimeout(() => autoFadeHero.classList.add("is-revealed"), 3000);
      };

      if (document.readyState === "complete") {
        revealHero();
      } else {
        window.addEventListener("load", revealHero, { once: true });
        window.setTimeout(revealHero, 5000); // safety net if load never fires
      }
    }
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  const revealItems = $$("[data-reveal]");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-in"));
  }

  /* ------------------------------------------------------------------------
     Counters
     ------------------------------------------------------------------------ */

  const counterItems = $$("[data-count]");

  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    const duration = 1700;
    const start = performance.now();
    const decimals = (el.dataset.count.split(".")[1] || "").length;

    const frame = (now) => {
      const progressValue = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (progressValue < 1) window.requestAnimationFrame(frame);
      else el.textContent = target.toFixed(decimals);
    };

    window.requestAnimationFrame(frame);
  }

  if (counterItems.length) {
    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.5 }
      );
      counterItems.forEach((item) => counterObserver.observe(item));
    } else {
      counterItems.forEach((item) => {
        item.textContent = item.dataset.count;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Product slider
     ------------------------------------------------------------------------ */

  $$("[data-slider]").forEach((slider) => {
    const viewport = $("[data-slider-viewport]", slider);
    const prev = $("[data-slider-prev]", slider);
    const next = $("[data-slider-next]", slider);
    if (!viewport) return;

    const step = () => {
      const card = $(".product-card", viewport);
      if (!card) return viewport.clientWidth * 0.8;
      const gap = parseFloat(getComputedStyle(viewport).columnGap || "24") || 24;
      return card.getBoundingClientRect().width + gap;
    };

    if (prev) prev.addEventListener("click", () => viewport.scrollBy({ left: -step(), behavior: "smooth" }));
    if (next) next.addEventListener("click", () => viewport.scrollBy({ left: step(), behavior: "smooth" }));
  });

  /* ------------------------------------------------------------------------
     Product filtering
     ------------------------------------------------------------------------ */

  const filterButtons = $$("[data-filter]");
  const productsGrid = $("[data-products-grid]");
  const filterCount = $("[data-products-count]");

  if (filterButtons.length && productsGrid) {
    const cards = $$(".product-card", productsGrid);

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const group = button.dataset.filter;
        filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));

        let visible = 0;
        cards.forEach((card) => {
          const match = group === "all" || card.dataset.group === group;
          card.classList.toggle("is-hidden", !match);
          card.classList.remove("is-filtering");
          if (match) {
            visible += 1;
            // Restart the entrance animation.
            void card.offsetWidth;
            card.classList.add("is-filtering");
          }
        });

        if (filterCount) {
          filterCount.textContent = I18N.productCount
            ? I18N.productCount(visible)
            : `${String(visible).padStart(2, "0")} producto${visible === 1 ? "" : "s"}`;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Quick view modal
     ------------------------------------------------------------------------ */

  const modal = $(".modal");
  const modalImage = $(".modal__media img");
  const modalSeries = $("[data-modal-series]");
  const modalTitle = $("[data-modal-title]");
  const modalSpec = $("[data-modal-spec]");
  const modalDesc = $("[data-modal-desc]");
  const modalWatt = $("[data-modal-watt]");
  const modalIp = $("[data-modal-ip]");
  const modalTemp = $("[data-modal-temp]");
  let lastFocused = null;

  function openModal(card) {
    if (!modal || !card) return;
    lastFocused = document.activeElement;

    if (modalImage) {
      modalImage.src = card.dataset.img || "";
      modalImage.alt = card.dataset.name || I18N.modalProduct || "Producto Iberlamp";
    }
    if (modalSeries) modalSeries.textContent = I18N.series ? I18N.series(card.dataset.series || "") : `Serie ${card.dataset.series || ""}`;
    if (modalTitle) modalTitle.textContent = card.dataset.name || "";
    if (modalSpec) modalSpec.textContent = card.dataset.spec || "";
    if (modalDesc) modalDesc.textContent = card.dataset.desc || "";
    if (modalWatt) modalWatt.textContent = card.dataset.watt ? `${card.dataset.watt} W` : "—";
    if (modalIp) modalIp.textContent = card.dataset.ip || "IP65";
    if (modalTemp) modalTemp.textContent = card.dataset.temp || "3000K / 4000K";

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");

    window.setTimeout(() => {
      const closeButton = $(".modal__close", modal);
      if (closeButton) closeButton.focus();
    }, 220);
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  $$("[data-quickview]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const card = trigger.closest(".product-card");
      if (card) openModal(card);
    });
  });

  if (modal) {
    $$(".modal__close, .modal__backdrop", modal).forEach((el) => el.addEventListener("click", closeModal));
  }

  /* ------------------------------------------------------------------------
     Forms
     ------------------------------------------------------------------------ */

  $$("[data-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const required = $$("[required]", form);
      let valid = true;

      required.forEach((field) => {
        const value = field.type === "checkbox" ? field.checked : field.value.trim();
        if (!value) {
          valid = false;
          field.style.borderColor = "#c05252";
          window.setTimeout(() => {
            field.style.borderColor = "";
          }, 2200);
        }
      });

      if (!valid) return;

      form.classList.add("is-sent");
      const success =
        $(".form__success", form) ||
        (form.parentElement ? $(".form__success", form.parentElement) : null);
      if (success) success.textContent = success.dataset.message || I18N.formThanks || "Gracias. Hemos recibido tu mensaje.";

      const button = $("button[type='submit']", form);
      if (button) {
        const original = button.querySelector("span");
        if (original) original.textContent = I18N.formSent || "Enviado";
      }

      window.setTimeout(() => {
        form.reset();
        form.classList.remove("is-sent");
        if (button) {
          const label = button.querySelector("span");
          if (label) label.textContent = button.dataset.label || I18N.formSend || "Enviar";
        }
      }, 6000);
    });
  });

  /* ------------------------------------------------------------------------
     Active navigation & current year
     ------------------------------------------------------------------------ */

  const path = window.location.pathname.split("/").pop() || "index.html";
  const navMap = {
    "index.html": "index.html",
    "": "index.html",
    "sobre-nosotros.html": "sobre-nosotros.html",
    "productos.html": "productos.html",
    "proyectos.html": "proyectos.html",
    "blog.html": "blog.html",
    "blog-iluminacion-exterior.html": "blog.html",
    "contacto.html": "contacto.html",
    "aviso-legal.html": "aviso-legal.html"
  };

  $$(".nav__link").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === navMap[path]) link.classList.add("is-active");
    else link.classList.remove("is-active");
  });

  $$("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ------------------------------------------------------------------------
     Initial state
     ------------------------------------------------------------------------ */

  renderSearch("");
  onScroll();
})();
