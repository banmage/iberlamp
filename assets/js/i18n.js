/* ==========================================================================
   Iberlamp — language helpers
   Exposes localized UI strings and the localized search index to main.js.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "iberlamp-lang";

  const lang = (document.documentElement.lang || "es").slice(0, 2);
  const supported = ["es", "en", "zh"];
  const current = supported.includes(lang) ? lang : "es";

  // 各语言对应的站点目录前缀（es 为根目录，无前缀）
  const langPrefix = {
    es: "",
    en: "en",
    zh: "zh"
  };

  // 语言切换按钮应展示的“目标语言”：
  // ES 页面显示 EN，EN 页面显示 ES，中文页面显示 ES
  const buttonTarget = {
    es: "en",
    en: "es",
    zh: "es"
  };

  // 会话级语言记忆：仅在当前浏览器会话内有效，
  // 关闭标签页/浏览器后清空，下次进入仍按默认 ES 展示。
  function getSavedLang() {
    try {
      return sessionStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }
  function setSavedLang(value) {
    try {
      sessionStorage.setItem(STORAGE_KEY, value);
    } catch (error) {}
  }

  // 去掉路径中的语言目录前缀，得到不带语言前缀的页面路径。
  // 语言目录的首页（如 /en/、/zh/）视为空路径。
  function pageBase(pathname) {
    let p = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
    if (p === "en" || p === "zh") return "";
    const match = p.match(/^(en|zh)\/(.*)$/);
    if (match) return match[2] || "";
    return p;
  }

  // 构造切换到目标语言后的完整路径
  function targetUrlFor(targetLang) {
    const base = pageBase(window.location.pathname);
    const prefix = langPrefix[targetLang];
    if (prefix) {
      return "/" + prefix + (base ? "/" + base : "/");
    }
    return "/" + (base ? base : "");
  }

  // 设置语言切换按钮的显示文本
  function updateLangButton() {
    const target = buttonTarget[current] || "en";
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.textContent = target.toUpperCase();
    });
  }
  updateLangButton();

  const searchIndex = {
    es: [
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
    ],
    en: [
      { title: "Home", type: "Page", url: "index.html", keywords: "home iberlamp outdoor lighting" },
      { title: "About us", type: "Page", url: "sobre-nosotros.html", keywords: "company history team values 1975" },
      { title: "Products", type: "Page", url: "productos.html", keywords: "catalogue outdoor lighting wall lights bollards floodlights" },
      { title: "Projects", type: "Page", url: "proyectos.html", keywords: "projects installations architecture landscape" },
      { title: "Blog", type: "Page", url: "blog.html", keywords: "news articles advice light journal" },
      { title: "Contact", type: "Page", url: "contacto.html", keywords: "contact address phone valencia alaquas" },
      { title: "Legal notice", type: "Page", url: "aviso-legal.html", keywords: "legal privacy cookies data" },
      { title: "Catalogue 2026", type: "Resource", url: "contacto.html", keywords: "catalogue pdf download" },
      { title: "Outdoor lighting types", type: "Article", url: "blog-iluminacion-exterior.html", keywords: "guide choose luminaires facade garden" },
      { title: "EPOXI + GRAFENO", type: "Article", url: "blog-epoxi-grafeno.html", keywords: "finish coating resistance weather" },
      { title: "Light and landscape: five keys", type: "Article", url: "blog-luz-paisaje.html", keywords: "garden landscape layers light" },
      { title: "Colour temperature", type: "Article", url: "blog-temperatura-color.html", keywords: "3000k 4000k warm neutral light" },
      { title: "Series Pilot", type: "Product", url: "productos.html", keywords: "pilot wall light led 12w ip65" },
      { title: "Series Fox", type: "Product", url: "productos.html", keywords: "fox wall light led 12w 20w ip65" },
      { title: "Series Zerouno", type: "Product", url: "productos.html", keywords: "zerouno wall light led 10w 12w ip65" },
      { title: "Series Cap", type: "Product", url: "productos.html", keywords: "cap wall light led 12w ip65" },
      { title: "Series Nome", type: "Product", url: "productos.html", keywords: "nome wall light led 12w ip65" },
      { title: "Series Slide", type: "Product", url: "productos.html", keywords: "slide wall light led 12w ip65" },
      { title: "Series Nevada", type: "Product", url: "productos.html", keywords: "nevada wall light led 12w ip65" },
      { title: "Series Arena", type: "Product", url: "productos.html", keywords: "arena wall light led 12w ip65" },
      { title: "Series Tower", type: "Product", url: "productos.html", keywords: "tower wall light led 16w ip65" }
    ],
    zh: [
      { title: "首页", type: "页面", url: "index.html", keywords: "首页 iberlamp 户外照明" },
      { title: "关于我们", type: "页面", url: "sobre-nosotros.html", keywords: "公司 历史 团队 价值观 1975" },
      { title: "产品", type: "页面", url: "productos.html", keywords: "目录 户外照明 壁灯 柱灯 投光灯" },
      { title: "项目", type: "页面", url: "proyectos.html", keywords: "项目 安装 建筑 景观" },
      { title: "博客", type: "页面", url: "blog.html", keywords: "新闻 文章 建议 光 日志" },
      { title: "联系", type: "页面", url: "contacto.html", keywords: "联系 地址 电话 瓦伦西亚 alaquas" },
      { title: "法律声明", type: "页面", url: "aviso-legal.html", keywords: "法律 隐私 cookie 数据" },
      { title: "2026 产品目录", type: "资源", url: "contacto.html", keywords: "目录 pdf 下载" },
      { title: "户外照明的种类", type: "文章", url: "blog-iluminacion-exterior.html", keywords: "指南 选择 灯具 立面 花园" },
      { title: "EPOXI + GRAFENO", type: "文章", url: "blog-epoxi-grafeno.html", keywords: "饰面 涂层 耐用 气候" },
      { title: "光与景观：五个关键", type: "文章", url: "blog-luz-paisaje.html", keywords: "花园 景观 层次 光" },
      { title: "色温", type: "文章", url: "blog-temperatura-color.html", keywords: "3000k 4000k 暖光 中性光" },
      { title: "系列 Pilot", type: "产品", url: "productos.html", keywords: "pilot 壁灯 led 12w ip65" },
      { title: "系列 Fox", type: "产品", url: "productos.html", keywords: "fox 壁灯 led 12w 20w ip65" },
      { title: "系列 Zerouno", type: "产品", url: "productos.html", keywords: "zerouno 壁灯 led 10w 12w ip65" },
      { title: "系列 Cap", type: "产品", url: "productos.html", keywords: "cap 壁灯 led 12w ip65" },
      { title: "系列 Nome", type: "产品", url: "productos.html", keywords: "nome 壁灯 led 12w ip65" },
      { title: "系列 Slide", type: "产品", url: "productos.html", keywords: "slide 壁灯 led 12w ip65" },
      { title: "系列 Nevada", type: "产品", url: "productos.html", keywords: "nevada 壁灯 led 12w ip65" },
      { title: "系列 Arena", type: "产品", url: "productos.html", keywords: "arena 壁灯 led 12w ip65" },
      { title: "系列 Tower", type: "产品", url: "productos.html", keywords: "tower 壁灯 led 16w ip65" }
    ]
  };

  const ui = {
    es: {
      searchEmpty: "Escribe para buscar productos, proyectos o páginas del sitio.",
      searchNoResults: "No hemos encontrado resultados. Prueba con “aplique”, “catálogo” o “contacto”.",
      productCount: (n) => `${String(n).padStart(2, "0")} producto${n === 1 ? "" : "s"}`,
      modalProduct: "Producto Iberlamp",
      series: (name) => `Serie ${name}`,
      formThanks: "Gracias. Hemos recibido tu mensaje y te responderemos muy pronto.",
      formSent: "Enviado",
      formSend: "Enviar"
    },
    en: {
      searchEmpty: "Type to search products, projects or pages on the site.",
      searchNoResults: "No results found. Try “wall light”, “catalogue” or “contact”.",
      productCount: (n) => `${String(n).padStart(2, "0")} product${n === 1 ? "" : "s"}`,
      modalProduct: "Iberlamp product",
      series: (name) => `Series ${name}`,
      formThanks: "Thank you. We have received your message and will reply soon.",
      formSent: "Sent",
      formSend: "Send"
    },
    zh: {
      searchEmpty: "输入关键词，搜索产品、项目或网站页面。",
      searchNoResults: "未找到结果。可尝试“壁灯”、“目录”或“联系”。",
      productCount: (n) => `${String(n).padStart(2, "0")} 款产品`,
      modalProduct: "Iberlamp 产品",
      series: (name) => `系列 ${name}`,
      formThanks: "感谢您。我们已收到您的留言，会尽快回复。",
      formSent: "已发送",
      formSend: "发送"
    }
  };

  window.IBERLAMP_I18N = Object.assign(
    { lang: current, searchIndex: searchIndex[current] },
    ui[current]
  );

  // 页面加载时：如果本会话已手动选择过语言，且当前页面语言不一致，
  // 则跳转到该语言下的同名页面，使菜单跳转后语言保持一致。
  // 若未选择过，则依据浏览器语言做首次自动导向（非中文/非西班牙语则导向 EN）。
  (function () {
    try {
      const saved = getSavedLang();
      if (saved && saved !== current) {
        const target = targetUrlFor(saved);
        if (target && target !== window.location.pathname) {
          location.replace(target);
        }
        return;
      }
      if (!saved) {
        var navLang = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
        if (navLang.indexOf("es") !== 0 && navLang) {
          var targetLang = navLang.indexOf("zh") === 0 ? "zh" : "en";
          if (targetLang !== current) {
            var target = targetUrlFor(targetLang);
            if (target && target !== window.location.pathname) {
              location.replace(target);
            }
          }
        }
      }
    } catch (error) {}
  })();

  // Remember the visitor's manual language choice for the current session
  // so navigating to other pages keeps the same language.
  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-lang]");
    if (!link) return;
    setSavedLang(link.getAttribute("data-lang"));
    // 点击语言选项后关闭下拉菜单
    const picker = link.closest(".lang-picker");
    if (picker) {
      const list = picker.querySelector(".lang-list");
      const btn = picker.querySelector(".lang-btn");
      if (list) list.hidden = true;
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  });

  // 语言下拉按钮切换（catalogue 按钮旁）
  document.addEventListener("click", (event) => {
    const btn = event.target.closest(".lang-btn");
    if (!btn) {
      // 点击外部区域关闭所有下拉
      document.querySelectorAll(".lang-list").forEach((list) => { list.hidden = true; });
      document.querySelectorAll(".lang-btn").forEach((b) => { b.setAttribute("aria-expanded", "false"); });
      return;
    }
    const picker = btn.closest(".lang-picker");
    const list = picker ? picker.querySelector(".lang-list") : null;
    const open = !list || !list.hidden;
    // 先关闭全部
    document.querySelectorAll(".lang-list").forEach((l) => { l.hidden = true; });
    document.querySelectorAll(".lang-btn").forEach((b) => { b.setAttribute("aria-expanded", "false"); });
    if (list && !open) {
      list.hidden = false;
      btn.setAttribute("aria-expanded", "true");
    }
  });
})();
