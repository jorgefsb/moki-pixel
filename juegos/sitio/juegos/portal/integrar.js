/* Integración del portal de juegos de Moki Studio:
   1) Muestra las entradas nuevas de /vitrina.json en la página de cada juego.
   2) Carga el archivo completo de Moki Jump (/bitacora/moki-jump-archivo.html + /bitacora.json)
      en Shadow DOM, con scroll automático a las anclas (#bitacora, #gameStage, #entries, etc.).
   3) Carga dinámicamente en Shadow DOM y sin scripts el contenido completo de las subpáginas
      de cada juego (cómo se hizo, diseño, moodboard, tres frases), excluyendo «otros juegos». */
(function () {
  "use strict";

  var TZ = "America/Mexico_City";
  var MESES_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var MESES_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lang() {
    return (document.documentElement.lang || "es").slice(0, 2) === "en" ? "en" : "es";
  }

  function toRoot(u) {
    if (!u) return "";
    var s = String(u).trim();
    if (/^(?:https?:|mailto:|tel:|data:|#|\/)/i.test(s)) return s;
    return "/" + s.replace(/^\.\//, "");
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c];
    });
  }

  function toIsoDay(raw) {
    if (raw == null) return null;
    var s = String(raw).trim();
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (m) {
      var y = +m[1], mo = +m[2], d = +m[3];
      if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
      var check = new Date(Date.UTC(y, mo - 1, d));
      if (check.getUTCFullYear() !== y || check.getUTCMonth() + 1 !== mo || check.getUTCDate() !== d) return null;
      return s;
    }
    var ms = Date.parse(s);
    if (!isFinite(ms)) return null;
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(new Date(ms));
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      if (map.year && map.month && map.day) return toIsoDay(map.year + "-" + map.month + "-" + map.day);
    } catch (e) {}
    return null;
  }

  function fmtShortDate(iso) {
    var v = toIsoDay(iso);
    if (!v) return "";
    var p = v.split("-");
    var y = +p[0], mo = +p[1] - 1, d = +p[2];
    return lang() === "en" ? (MESES_EN[mo] + " " + d + ", " + y) : (d + " " + MESES_ES[mo] + " " + y);
  }

  /* ------------------------------------------------------------------
     1. Entradas nuevas desde /vitrina.json
     ------------------------------------------------------------------ */
  function initVitrinaUpdates() {
    var box = document.querySelector("[data-vitrina-nov]");
    if (!box) return;
    var gameId = box.getAttribute("data-vitrina-nov");
    var l = lang();
    fetch("/vitrina.json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (data) {
        var g = data && data.juegos && data.juegos[gameId];
        var list = ((g && g.entradas) || []).filter(function (e) { return e && toIsoDay(e.fecha); });
        if (!list.length) return;
        list.sort(function (a, b) {
          var da = toIsoDay(a.fecha), db = toIsoDay(b.fecha);
          return da < db ? 1 : da > db ? -1 : 0;
        });
        box.hidden = false;
        var h = document.createElement("h2");
        h.textContent = l === "en" ? "Recent updates" : "Novedades recientes";
        var ol = document.createElement("ol");
        ol.className = "vitrina-nov-lista";
        list.forEach(function (e) {
          var iso = toIsoDay(e.fecha);
          var li = document.createElement("li");
          var tm = document.createElement("time");
          tm.setAttribute("datetime", iso);
          tm.textContent = fmtShortDate(iso);
          var p = document.createElement("p");
          p.textContent = (l === "en" ? (e.en || e.es) : (e.es || e.en)) || "";
          li.appendChild(tm);
          li.appendChild(p);
          ol.appendChild(li);
        });
        box.innerHTML = "";
        box.appendChild(h);
        box.appendChild(ol);
      })
      .catch(function () {});
  }

  /* ------------------------------------------------------------------
     2. Archivo completo de Moki Jump en Shadow DOM
     ------------------------------------------------------------------ */
  var mokiShadow = null;
  var anchorCancelled = false;
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (ev) {
    addEventListener(ev, function () { anchorCancelled = true; }, { passive: true, capture: true });
  });

  function renderBitacoraInRoot(root, data, l) {
    function t(obj) { return (obj && (obj[l] || obj.es)) || ""; }
    function el(tag, cls, txt) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (txt && typeof txt === "object") {
        n.setAttribute("data-es", txt.es || "");
        n.setAttribute("data-en", txt.en || txt.es || "");
        n.textContent = t(txt);
      } else if (txt != null) {
        n.textContent = txt;
      }
      return n;
    }
    function fmtLong(iso) {
      var d = new Date(iso + "T12:00:00");
      try {
        return d.toLocaleDateString(l === "en" ? "en-US" : "es-MX", { weekday: "long", day: "numeric", month: "long" });
      } catch (e) {
        return iso;
      }
    }
    function barChart(g, opts) {
      opts = opts || {};
      var rows = g.barras || [];
      var max = Math.max.apply(null, rows.map(function (r) { return r.valor; }).concat([1]));
      var W = 520, rowH = 30;
      var labelW = opts.labelW || Math.max(70, Math.max.apply(null, rows.map(function (r) { return t(r.etiqueta).length; })) * 6.6 + 14);
      var pad = 6, H = rows.length * rowH + pad * 2;
      var unit = g.unidad ? " " + t(g.unidad) : "";
      var parts = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t(g.titulo)) + '">'];
      parts.push('<line class="axis" x1="' + labelW + '" y1="' + pad + '" x2="' + labelW + '" y2="' + (H - pad) + '"/>');
      rows.forEach(function (r, i) {
        var y = pad + i * rowH;
        var w = Math.max(2, (W - labelW - 70) * (r.valor / max));
        parts.push('<text class="lbl" x="' + (labelW - 8) + '" y="' + (y + 19) + '" text-anchor="end">' + esc(t(r.etiqueta)) + "</text>");
        parts.push('<rect class="bar' + (r.suave ? " soft" : "") + '" x="' + (labelW + 1) + '" y="' + (y + 6) + '" width="' + w.toFixed(1) + '" height="18" rx="4"/>');
        parts.push('<text class="val" x="' + (labelW + w + 8) + '" y="' + (y + 19) + '">' + esc(r.valor + unit) + "</text>");
      });
      parts.push("</svg>");
      var wrap = el("div", "chart");
      wrap.innerHTML = parts.join("");
      return wrap;
    }

    function renderEntry(e) {
      var art = el("article", "entry");
      var media = el("div", "entry-media");
      if (e.imagen) {
        var img = document.createElement("img");
        img.src = toRoot(e.imagen);
        img.loading = "lazy";
        img.decoding = "async";
        img.alt = t(e.imagen_alt);
        media.appendChild(img);
      }
      if (e.grafico) {
        var ch = el("div", "entry-chart");
        ch.appendChild(el("h5", "", e.grafico.titulo));
        ch.appendChild(barChart(e.grafico));
        media.appendChild(ch);
      }
      (e.graficos || []).forEach(function (g) {
        var c2 = el("div", "entry-chart");
        c2.appendChild(el("h5", "", g.titulo));
        c2.appendChild(barChart(g));
        media.appendChild(c2);
      });
      (e.imagenes || []).forEach(function (im) {
        var f = document.createElement("figure");
        f.className = "entry-fig";
        var i2 = document.createElement("img");
        i2.src = toRoot(im.src);
        i2.loading = "lazy";
        i2.decoding = "async";
        i2.alt = t(im.alt || im.pie || "");
        f.appendChild(i2);
        if (im.pie) f.appendChild(el("figcaption", "", im.pie));
        media.appendChild(f);
      });
      var body = el("div", "entry-body");
      var date = el("span", "entry-date");
      date.textContent = fmtLong(e.fecha);
      date.dataset.fecha = e.fecha;
      body.appendChild(date);
      body.appendChild(el("h4", "", e.titulo));
      (e.historia || []).forEach(function (p) { body.appendChild(el("p", "", p)); });
      if (e.la_regamos) {
        var rg = el("div", "entry-oops");
        rg.appendChild(el("b", "", { es: "En qué la regamos", en: "Where we messed up" }));
        rg.appendChild(el("p", "", e.la_regamos));
        body.appendChild(rg);
      }
      if (e.disyuntiva) {
        var dy = e.disyuntiva, dv = el("div", "entry-dilema");
        dv.appendChild(el("b", "", dy.titulo || { es: "La disyuntiva", en: "The dilemma" }));
        var row = el("div", "dilema-opts");
        ["a", "b"].forEach(function (k) {
          var o = el("div", "dilema-opt" + (dy.elegimos === k ? " is-chosen" : ""));
          o.appendChild(el("span", "dilema-k", { es: dy.elegimos === k ? "Elegimos" : "Opción", en: dy.elegimos === k ? "We chose" : "Option" }));
          o.appendChild(el("p", "", dy[k]));
          row.appendChild(o);
        });
        dv.appendChild(row);
        if (dy.porque) dv.appendChild(el("p", "dilema-why", dy.porque));
        body.appendChild(dv);
      }
      if (e.aprendimos) {
        var lr = el("div", "lca");
        lr.appendChild(el("b", "", { es: "Lo que aprendimos", en: "What we learned" }));
        lr.appendChild(el("p", "", e.aprendimos));
        body.appendChild(lr);
      }
      if (e.decisiones && e.decisiones.length) {
        var dz = el("div", "next");
        dz.appendChild(el("b", "", { es: "Por dónde decidimos seguir", en: "Where we decided to go" }));
        var ul = el("ul", "decisions");
        e.decisiones.forEach(function (x) { ul.appendChild(el("li", "", x)); });
        dz.appendChild(ul);
        body.appendChild(dz);
      }
      if (e.pregunta) {
        var q = el("div", "entry-q");
        q.appendChild(el("b", "", { es: "Te preguntamos", en: "We ask you" }));
        q.appendChild(el("p", "", e.pregunta));
        body.appendChild(q);
      }
      if (e.juega && e.juega.href) {
        var jg = document.createElement("a");
        jg.className = "entry-play";
        jg.href = toRoot(e.juega.href);
        jg.appendChild(el("span", "", e.juega.texto || { es: "Juega esto", en: "Play this" }));
        body.appendChild(jg);
      }
      if (e.sigue) {
        var n = el("div", "next");
        n.appendChild(el("b", "", { es: "Lo que sigue", en: "What’s next" }));
        n.appendChild(el("p", "", e.sigue));
        body.appendChild(n);
      }
      art.appendChild(media);
      art.appendChild(body);
      return art;
    }

    var byId = function (id) { return root.querySelector("#" + id); };
    var j = data.juego || {};
    var ver = byId("gameVersion");
    if (ver && j.version) {
      var esV = "Versión del " + j.version_es;
      var enV = "Build of " + (j.version_en || j.version_es);
      ver.setAttribute("data-es", esV);
      ver.setAttribute("data-en", enV);
      ver.textContent = l === "en" ? enV : esV;
    }
    var list = byId("gameChanges");
    if (list && j.cambios) {
      list.innerHTML = "";
      j.cambios.forEach(function (x) { list.appendChild(el("li", "", x)); });
    }
    var vBox = byId("gameVersions");
    var vs = data.versiones || [];
    if (vBox && vs.length) {
      vBox.innerHTML = "";
      vBox.appendChild(el("h4", "", { es: "Todas las versiones (se guardan para siempre)", en: "Every build (kept forever)" }));
      var ol = el("ol", "versions");
      vs.slice().reverse().forEach(function (v) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = toRoot(v.ruta);
        a.className = "v-link";
        var d = el("span", "v-date entry-date");
        d.textContent = fmtLong(v.fecha);
        d.dataset.fecha = v.fecha;
        a.appendChild(d);
        a.appendChild(el("strong", "", v.titulo));
        li.appendChild(a);
        li.appendChild(el("p", "", v.nota));
        ol.appendChild(li);
      });
      vBox.appendChild(ol);
    }
    var evo = byId("evo");
    if (evo && data.evolucion) {
      evo.innerHTML = "";
      data.evolucion.forEach(function (f) {
        var fig = document.createElement("figure");
        var im = document.createElement("img");
        im.src = toRoot(f.imagen);
        im.loading = "lazy";
        im.decoding = "async";
        im.alt = t(f.titulo);
        var cap = document.createElement("figcaption");
        cap.appendChild(el("b", "", f.titulo));
        cap.appendChild(el("span", "", f.cuando));
        fig.appendChild(im);
        fig.appendChild(cap);
        evo.appendChild(fig);
      });
    }
    var box = byId("entries");
    if (box && data.entradas) {
      box.innerHTML = "";
      var all = data.entradas.slice().sort(function (a, b) {
        if (a.fecha !== b.fecha) return a.fecha < b.fecha ? 1 : -1;
        return (b.orden || 1) - (a.orden || 1);
      });
      all.forEach(function (e, i) {
        var a = renderEntry(e);
        if (i >= 3) a.hidden = true;
        box.appendChild(a);
      });
      if (all.length > 3) {
        var more = el("button", "more-btn", { es: "Ver días anteriores", en: "See earlier days" });
        more.type = "button";
        more.addEventListener("click", function () {
          box.querySelectorAll("article[hidden]").forEach(function (a) { a.hidden = false; });
          more.remove();
        });
        box.appendChild(more);
      }
    }
    var wide = byId("chartDays");
    if (wide && data.por_dia) {
      wide.innerHTML = "";
      wide.appendChild(el("h5", "", { es: "Cambios guardados por día", en: "Saved changes per day" }));
      wide.appendChild(barChart({
        titulo: { es: "Cambios guardados por día", en: "Saved changes per day" },
        barras: data.por_dia.map(function (d, i, arr) {
          return { etiqueta: { es: d.etiqueta_es, en: d.etiqueta_en }, valor: d.valor, suave: i < arr.length - 1 };
        })
      }, { labelW: 120 }));
    }

    root.querySelectorAll("[data-en][data-es]").forEach(function (n) {
      n.textContent = n.getAttribute("data-" + l) || n.getAttribute("data-es") || "";
    });
    ["alt", "aria-label"].forEach(function (attr) {
      root.querySelectorAll("[data-en-" + attr + "]").forEach(function (n) {
        var val = n.getAttribute("data-" + l + "-" + attr);
        if (val != null) n.setAttribute(attr, val);
      });
    });

    var play = byId("gamePlay");
    if (play && !play.dataset.bound) {
      play.dataset.bound = "1";
      play.addEventListener("click", function () {
        var stage = byId("gameStage");
        if (!stage) return;
        var f = document.createElement("iframe");
        f.src = toRoot(play.getAttribute("data-src") || "/juegos/un-salto-mas/?embed=1");
        f.title = l === "en" ? "Moki: One More Jump" : "Moki: Un salto más";
        f.allow = "autoplay; fullscreen; gamepad";
        f.setAttribute("allowfullscreen", "");
        stage.appendChild(f);
        play.remove();
        f.focus();
      });
    }
  }

  function scrollToHash() {
    var raw = location.hash;
    if (!raw || raw.length < 2) return;
    var id = decodeURIComponent(raw.slice(1));
    var target = document.getElementById(id);
    if (!target && mokiShadow) {
      target = mokiShadow.getElementById(id);
    }
    if (!target) return;
    var det = target.closest && target.closest("details");
    if (det) det.open = true;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function initMokiArchivo() {
    var host = document.querySelector("[data-moki-archivo]");
    if (!host) return;
    var l = lang();
    var shadow = host.shadowRoot || host.attachShadow({ mode: "open" });
    mokiShadow = shadow;

    Promise.all([
      fetch("/bitacora/moki-jump-archivo.html", { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      }),
      fetch("/bitacora.json", { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      }).catch(function () { return null; })
    ]).then(function (res) {
      var htmlText = res[0];
      var bitData = res[1];
      var doc = new DOMParser().parseFromString(htmlText, "text/html");
      var main = doc.getElementById("archivoContenido");
      if (!main) return;
      main.querySelectorAll("script, noscript").forEach(function (n) { n.remove(); });

      shadow.innerHTML = "";
      Array.from(doc.head.children).forEach(function (node) {
        if (node.tagName === "STYLE") {
          var baseStyle = document.createElement("style");
          baseStyle.textContent = node.textContent.replace(/:root\b/g, ":host").replace(/\bbody\b/g, ":host");
          shadow.appendChild(baseStyle);
        } else if (node.tagName === "LINK" && node.getAttribute("rel") === "stylesheet") {
          var lk = document.createElement("link");
          lk.rel = "stylesheet";
          lk.href = node.getAttribute("href");
          shadow.appendChild(lk);
        }
      });
      var hostStyle = document.createElement("style");
      hostStyle.textContent = ":host{display:block;background:#0A0A0A;color:#F4E8D5;font-family:'Inter',system-ui,sans-serif;}[id]{scroll-margin-top:96px;}";
      shadow.appendChild(hostStyle);

      var box = document.createElement("div");
      box.className = "moki-archivo-inner";
      Array.from(main.children).forEach(function (ch) {
        box.appendChild(document.importNode(ch, true));
      });
      shadow.appendChild(box);

      /* Enlaces internos dentro del Shadow DOM */
      shadow.addEventListener("click", function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest("a[href^='#']") : null;
        if (!a) return;
        var h = a.getAttribute("href");
        if (!h || h.length < 2) return;
        var tEl = shadow.getElementById(h.slice(1));
        if (tEl) {
          ev.preventDefault();
          try { history.replaceState(null, "", h); } catch (e) {}
          tEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        }
      });

      if (bitData) {
        renderBitacoraInRoot(shadow, bitData, l);
      } else {
        shadow.querySelectorAll("[data-en][data-es]").forEach(function (n) {
          n.textContent = n.getAttribute("data-" + l) || n.getAttribute("data-es") || "";
        });
      }

      /* Mantener el ancla mientras CSS, imágenes y novedades cambian la altura. */
      function alineado(instant) {
        if (anchorCancelled || !location.hash) return;
        var raw;
        try { raw = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
        var target = document.getElementById(raw) || shadow.getElementById(raw);
        if (!target) return;
        if (instant) target.scrollIntoView({ behavior: "instant", block: "start" });
        else scrollToHash();
      }
      scrollToHash();
      var frame = 0;
      function realinear() {
        if (anchorCancelled || frame) return;
        frame = requestAnimationFrame(function () {
          frame = 0;
          alineado(true);
        });
      }
      var observer = window.ResizeObserver ? new ResizeObserver(realinear) : null;
      if (observer) {
        observer.observe(document.body);
        observer.observe(host);
      }
      Array.from(shadow.querySelectorAll("link[rel=stylesheet]")).forEach(function (lk) {
        lk.addEventListener("load", realinear, { once: true });
      });
      addEventListener("load", realinear, { once: true });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(realinear);
      [250, 800, 1600, 3000, 4500].forEach(function (ms) {
        setTimeout(function () { alineado(true); }, ms);
      });
      setTimeout(function () {
        anchorCancelled = true;
        if (observer) observer.disconnect();
        removeEventListener("load", realinear);
      }, 6000);
    }).catch(function () {
      host.innerHTML = '<p class="lee">' +
        (l === "en"
          ? 'Could not load the embedded archive. <a href="/bitacora/moki-jump-archivo.html?lang=en">Open the full Moki Jump archive →</a>'
          : 'No se pudo cargar el archivo aquí. <a href="/bitacora/moki-jump-archivo.html">Abrir el archivo completo de Moki Jump →</a>') +
        "</p>";
    });
  }

  /* ------------------------------------------------------------------
     3. Carga dinámica de subpáginas en <details> usando Shadow DOM (sin scripts)
     ------------------------------------------------------------------ */
  function rewriteRelativeUrls(root, baseUrl) {
    var resolve = function (val) {
      if (!val) return val;
      var s = val.trim();
      if (!s || /^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(s)) return val;
      try { return new URL(s, baseUrl).href; } catch (e) { return val; }
    };
    root.querySelectorAll("[src]").forEach(function (n) {
      n.setAttribute("src", resolve(n.getAttribute("src")));
    });
    root.querySelectorAll("[poster]").forEach(function (n) {
      n.setAttribute("poster", resolve(n.getAttribute("poster")));
    });
    root.querySelectorAll("a[href]").forEach(function (n) {
      var h = n.getAttribute("href");
      if (h && !h.startsWith("#")) n.setAttribute("href", resolve(h));
    });
    root.querySelectorAll("[srcset]").forEach(function (n) {
      var fixed = n.getAttribute("srcset").split(",").map(function (part) {
        var bits = part.trim().split(/\s+/);
        if (!bits[0]) return part;
        bits[0] = resolve(bits[0]);
        return bits.join(" ");
      }).join(", ");
      n.setAttribute("srcset", fixed);
    });
  }

  function loadSubpage(detailsEl) {
    if (detailsEl.dataset.loaded) return;
    detailsEl.dataset.loaded = "loading";
    var url = detailsEl.getAttribute("data-subpagina");
    var host = detailsEl.querySelector(".sub-host");
    if (!url || !host) return;
    var l = lang();
    var absUrl = new URL(url, location.origin).href;

    host.textContent = l === "en" ? "Loading page..." : "Cargando contenido...";

    fetch(absUrl, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.text(); })
      .then(function (htmlText) {
        var doc = new DOMParser().parseFromString(htmlText, "text/html");
        /* Quitar scripts, iframes, canvas, cabeceras, pies y secciones repetidas de otros juegos */
        doc.querySelectorAll(
          "script, iframe, canvas, noscript, header.top, nav.sub, .sitio, .barra, footer, .pega, .sigue, .saltar, .creditos"
        ).forEach(function (n) { n.remove(); });

        /* Filtrado de idioma para páginas bilingües como /juegos/la-lampara/diseno/ */
        var langBlocks = doc.querySelectorAll("[data-l]");
        if (langBlocks.length > 1) {
          langBlocks.forEach(function (b) {
            if (b.getAttribute("data-l") !== l) b.remove();
          });
        }

        /* Elegir el contenedor principal */
        var content = doc.querySelector("main") ||
          doc.querySelector('[data-l="' + l + '"]') ||
          doc.body;

        rewriteRelativeUrls(content, absUrl);

        /* En páginas con pasos interactivos ocultos por clase .no sin JS, mostrar las imágenes */
        content.querySelectorAll(".escena img.no").forEach(function (im) {
          im.classList.remove("no");
        });

        var shadow = host.shadowRoot || host.attachShadow({ mode: "open" });
        host.textContent = "";
        shadow.innerHTML = "";

        /* Hojas de estilo de la subpágina (excluyendo menu.css) */
        doc.querySelectorAll('link[rel="stylesheet"]').forEach(function (lk) {
          var href = lk.getAttribute("href") || "";
          if (!href || href.indexOf("menu.css") >= 0) return;
          var copy = document.createElement("link");
          copy.rel = "stylesheet";
          copy.href = new URL(href, absUrl).href;
          shadow.appendChild(copy);
        });

        var inlineCss = "";
        doc.querySelectorAll("style").forEach(function (st) {
          inlineCss += st.textContent + "\n";
        });
        var stEl = document.createElement("style");
        stEl.textContent = inlineCss
          .replace(/:root\b/g, ":host")
          .replace(/\bhtml\b/g, ":host")
          .replace(/\bbody\b/g, ":host") +
          "\n:host{display:block;background:#0A0A0A;color:#F4E8D5;}" +
          "\n.sub-wrap{border-radius:14px;overflow:hidden;}" +
          "\n.escena{display:grid;gap:12px;}" +
          "\n.escena img{position:static!important;opacity:1!important;width:100%;height:auto;border-radius:12px;}";
        shadow.appendChild(stEl);

        var wrapper = document.createElement("div");
        wrapper.className = "sub-wrap";
        wrapper.setAttribute("lang", l === "en" ? "en" : "es-MX");
        Array.from(content.children).forEach(function (ch) {
          wrapper.appendChild(document.importNode(ch, true));
        });
        shadow.appendChild(wrapper);

        /* Enlaces con ancla interna dentro del Shadow DOM */
        shadow.addEventListener("click", function (ev) {
          var a = ev.target && ev.target.closest ? ev.target.closest("a[href^='#']") : null;
          if (!a) return;
          var h = a.getAttribute("href");
          if (!h || h.length < 2) return;
          var tEl = shadow.getElementById(h.slice(1));
          if (tEl) {
            ev.preventDefault();
            tEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
          }
        });

        detailsEl.dataset.loaded = "ok";
      })
      .catch(function () {
        detailsEl.dataset.loaded = "err";
        host.innerHTML = '<p class="lee">' +
          (l === "en"
            ? 'Could not load this section here. <a href="' + esc(url) + '">Open the original page →</a>'
            : 'No se pudo cargar esta sección aquí. <a href="' + esc(url) + '">Abrir la página original →</a>') +
          "</p>";
      });
  }

  function initSubpages() {
    document.querySelectorAll("details[data-subpagina]").forEach(function (det) {
      det.addEventListener("toggle", function () {
        if (det.open) loadSubpage(det);
      });
      if (det.open) loadSubpage(det);
    });
  }

  initVitrinaUpdates();
  initMokiArchivo();
  initSubpages();
  addEventListener("hashchange", scrollToHash);
})();
