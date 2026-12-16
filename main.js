const page = document.body.dataset.page;
const hashLanguage = /^#lang=(ko|en)$/.exec(location.hash);
let lang = hashLanguage ? hashLanguage[1] : new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ko";
let t = lang === "en" ? english : korean;
const main = document.querySelector("main");
document.documentElement.lang = lang;
const titles = { index: "Home", exploration: english.exploration, news: english.allNews };
document.title = page === "index" ? english.name : (page === "news" ? "News" : titles.exploration) + " | " + english.name;

function englishTitle(tag, text) {
  const title = el(tag, "", text);
  title.lang = "en";
  return title;
}

function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children.filter(Boolean));
  return node;
}

function link(label, url) {
  const node = el("a", "", label);
  node.href = url;
  return node;
}

function pageUrl(target, language = lang) {
  return "./" + target + ".html?lang=" + language;
}

function pageLink(label, target, language = lang) {
  const node = link(label, pageUrl(target, language));
  if (page === target && lang === language) node.setAttribute("aria-current", "page");
  return node;
}

function links(urls) {
  const items = Object.entries(urls || {}).filter(([, url]) => url)
    .map(([label, url]) => link(label, url));
  return items.length && el("div", "links", ...items);
}

function media(kind, src, label, alt = "") {
  if (!src) return el("div", kind + " placeholder", label);
  const img = el("img", kind);
  img.src = src;
  img.alt = alt;
  return img;
}

function tags(values) {
  return el("ul", "tags", ...values.map(value => el("li", "", value)));
}

function meta(...parts) {
  const text = parts.filter(Boolean).join(" · ");
  return text && el("p", "meta", text);
}

function newsList(limit) {
  const items = site.news.filter(item => item.date && item[lang]);
  const rows = items
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
    .map(item => el("li", "", el("span", "date", item.date), item[lang]));
  return rows.length && el("ul", "news", ...rows);
}

function publication(item) {
  const authors = el("p");
  item.authors.forEach((id, index) => {
    if (index) authors.append(", ");
    authors.append(id === "me" ? el("strong", "", t.authors[id]) : t.authors[id]);
  });
  const folder = "./assets/publications/";
  const resources = Object.entries(item.links).map(([label, file]) => {
    if (!file) {
      const disabled = el("span", "", label);
      disabled.setAttribute("aria-disabled", "true");
      return disabled;
    }
    const pdf = link(label, folder + file);
    pdf.target = "_blank";
    pdf.rel = "noopener";
    return pdf;
  });
  return el("article", "paper", el("div", "thumbnail", media("", folder + item.image, "", t.thumbnail)),
    el("div", "", el("h3", "", t.publications[item.id]), authors,
      meta(t.publicationVenue, item.presentation), el("div", "links", ...resources)));
}

function record(item) {
  return el("article", "record",
    el("div", "", el("h3", "", item.title), meta(item.organization, item.role, item.detail)),
    item.period && el("span", "date", item.period));
}

function experience(item) {
  return record({ ...t.experience[item.id], period: item.period });
}

function project(item) {
  const title = t.projects[item.id];
  const images = item.images.map(file => {
    const img = el("img");
    img.loading = "lazy";
    img.alt = t.projectAlt[file] || title;
    img.addEventListener("error", () => { img.style.visibility = "hidden"; });
    img.src = "./assets/projects/" + file;
    return el("div", "project-view", img);
  });
  const cover = el("div", "cover", el("div", "project-images", ...images));
  cover.dataset.project = item.id;
  const card = el("article", "project", cover,
    el("div", "", el("h3", "", item.url && !item.linkLabel ? link(title, item.url) : title),
      meta(item.year, item.role, item.topic)));
  if (item.linkLabel) {
    const label = item.url ? link(item.linkLabel, item.url) : el("span", "", item.linkLabel);
    if (item.url) {
      label.target = "_blank";
      label.rel = "noopener";
    }
    label.className = "project-link";
    card.className = "project with-link";
    card.append(label);
  }
  return card;
}

function section(id, items, action) {
  const container = document.getElementById(id);
  container.hidden = !items.length;
  if (!items.length) return;
  const heading = el("div", "heading", englishTitle("h2", english.headings[id]));
  if (id === "news") heading.append(englishTitle("p", "Recent updates"));
  container.replaceChildren(heading,
    el("div", "items", ...items, action));
}

function setupMotion(profile) {
  const enabled = matchMedia("(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const desktop = profile.querySelector(".desktop");
  const folder = desktop.querySelector(".folder");
  const preview = profile.querySelector(".preview");
  const objects = [preview, folder, desktop.querySelector(".note")];
  let frame = 0;
  function move(node, x, y) {
    if (node === preview) {
      // 사진 창은 이동이 끝났을 때 물리 픽셀 사이에 걸리지 않도록 합니다.
      const ratio = window.devicePixelRatio || 1;
      const snap = value => Math.round(value * 3.5 * ratio) / ratio;
      const dx = snap(x);
      const dy = snap(y);
      node.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : "none";
      return;
    }
    node.style.setProperty("--x", x);
    node.style.setProperty("--y", y);
    if (node === folder) {
      desktop.style.setProperty("--cursor-x", x);
      desktop.style.setProperty("--cursor-y", y);
    }
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    objects.forEach(node => move(node, 0, 0));
  }
  profile.addEventListener("pointermove", event => {
    if (!enabled.matches || event.pointerType !== "mouse") return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = objects.map(node => node.getBoundingClientRect());
      bounds.forEach((box, index) => {
        const dx = box.left + box.width / 2 - event.clientX;
        const dy = box.top + box.height / 2 - event.clientY;
        // 각 창의 가장자리에서 24px 이내에만 반응합니다.
        const distance = Math.hypot(Math.max(0, Math.abs(dx) - box.width / 2),
          Math.max(0, Math.abs(dy) - box.height / 2));
        const x = dx * 2 / box.width;
        const y = dy * 2 / box.height;
        const strength = Math.max(0, 1 - distance / 24) / Math.max(1, Math.hypot(x, y));
        move(objects[index], x * strength, y * strength);
      });
    });
  });
  profile.addEventListener("pointerleave", reset);
  profile.addEventListener("pointercancel", reset);
  enabled.addEventListener("change", reset);
  window.addEventListener("blur", reset);
  window.addEventListener("resize", () => move(preview, 0, 0));
  window.addEventListener("scroll", reset, { passive: true });
}

function emailDetails(address) {
  const box = el("div", "email-box", el("span", "address", address));
  const group = el("div", "email", el("span", "", "Email"), box);
  if (!navigator.clipboard || !navigator.clipboard.writeText) return group;

  const button = el("button", "", "Copy");
  button.type = "button";
  button.setAttribute("aria-label", copyLabel());
  const status = el("span", "copy-status");
  status.setAttribute("role", "status");
  let timer;
  button.addEventListener("click", async () => {
    clearTimeout(timer);
    status.textContent = "";
    button.textContent = "Copy";
    try {
      await navigator.clipboard.writeText(address);
      button.textContent = "Copied!";
      status.textContent = lang === "ko" ? "복사 완료" : "Copied!";
    } catch (error) {
      status.textContent = lang === "ko" ? "주소를 선택해 직접 복사해 주세요." : "Select the address to copy it manually.";
    }
    timer = setTimeout(() => {
      button.textContent = "Copy";
      status.textContent = "";
    }, 1800);
  });
  box.append(button, status);
  return group;
}

function contactLinks(bottom) {
  const items = Object.entries(site.contacts).map(([label, value]) => {
    const url = value.trim();
    if (label !== "Email") {
      if (!url) return el("span", "inactive", label);
      const anchor = link(label, url);
      if (label === "CV") {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }
      return anchor;
    }
    const address = url.replace(/^mailto:/i, "").split(/[?#]/)[0].trim();
    if (!address) return el("span", "inactive", label);
    if (bottom) return emailDetails(address);
    return link(label, /^mailto:/i.test(url) ? url : "mailto:" + address);
  });
  return el("div", "links", ...items);
}

function setupKonami() {
  const enabled = matchMedia("(min-width: 761px) and (hover: hover) and (pointer: fine)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sequence = [
    "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
    "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a", "Enter"
  ];
  const effects = ["rain", "ripple", "grid"];
  let position = 0;
  let next = 0;
  let active = null;

  function stop() {
    position = 0;
    if (!active) return;
    cancelAnimationFrame(active.frame);
    active.image.onload = active.image.onerror = null;
    active.window.remove();
    active = null;
  }

  function play(kind) {
    const image = new Image();
    const pane = el("div", "potato-effect");
    pane.setAttribute("aria-hidden", "true");
    const run = { image, window: pane, frame: 0 };
    active = run;
    image.onerror = stop;
    image.onload = () => {
      if (active !== run) return;
      const still = reduced.matches;
      const duration = still ? 1400 : 3600;
      const draw = potatoScene(pane, image, kind, still);
      document.body.append(pane);
      next = (next + 1) % effects.length;
      const start = performance.now();
      function tick(now) {
        const t = Math.max(0, (now - start) / duration);
        if (t >= 1) return stop();
        pane.style.opacity = Math.min(1, t / .09, (1 - t) / .13);
        draw(t);
        run.frame = requestAnimationFrame(tick);
      }
      tick(start);
    };
    image.src = "./assets/easter-eggs/potato-" + kind + ".webp";
  }

  enabled.addEventListener("change", stop);
  reduced.addEventListener("change", stop);
  window.addEventListener("pagehide", stop);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") return stop();
    if (!enabled.matches || active || event.repeat || event.key === "Shift") return;
    if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey ||
        event.target.isContentEditable || event.target.closest("input, textarea, select, [role=textbox]")) {
      position = 0;
      return;
    }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    position = key === sequence[position] ? position + 1 : 0;
    if (position === sequence.length) {
      position = 0;
      play(effects[next]);
    }
  });
}

// 원본 선화의 중심과 표시 배율을 기준으로 그림과 효과의 좌표를 맞춥니다.
function potatoScene(pane, image, kind, still) {
  const dancing = kind === "grid";
  const height = dancing ? 260 : 228;
  const canvas = el("canvas");
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(320 * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.scale(canvas.width / 320, canvas.height / height);
  let grid;
  if (dancing) {
    grid = document.querySelector("#profile .grid-selection").cloneNode(true);
    pane.append(grid);
  } else {
    pane.classList.add("potato-window");
    pane.append(el("div", "potato-title", kind === "rain" ? "rainy.webp" : "ripple.webp"));
  }
  pane.append(canvas);
  const [cx, cy, scale, x, y] = {
    rain: [935, 708, .225, 160, 114],
    ripple: [938, 651, .25, 190, 132],
    grid: [1055, 695, .34, 160, 130]
  }[kind];
  const left = x - cx * scale;
  const top = y - cy * scale;
  const drawWeather = kind === "rain" && !still ? rainySky(ctx, left, top, scale) : null;
  const rippleMask = kind === "ripple" && !still ? potatoRippleMask(left, top, scale) : null;
  return t => {
    if (still && t > 0) return;
    ctx.clearRect(0, 0, 320, height);
    ctx.save();
    if (dancing) {
      const phase = still ? 1 : Math.min(1, t / .24, (1 - t) / .23);
      const open = phase * phase * (3 - 2 * phase);
      const w = Math.round(20 + 300 * open);
      const h = Math.round(16 + 244 * open);
      grid.style.width = w + "px";
      grid.style.height = h + "px";
      ctx.beginPath();
      ctx.rect((320 - w) / 2, (260 - h) / 2, w, h);
      ctx.clip();
      ctx.translate(x, y);
      ctx.rotate(still ? 0 : Math.sin(t * Math.PI * 5) * Math.PI / 72);
      ctx.translate(-x, -y);
    } else if (drawWeather) {
      drawWeather(t);
    } else if (rippleMask) {
      ctx.save();
      ctx.clip(rippleMask, "evenodd");
      drawPotatoRipple(ctx, left + 590 * scale, top + 420 * scale, t);
      ctx.restore();
    }
    ctx.drawImage(image, left, top, image.naturalWidth * scale, image.naturalHeight * scale);
    ctx.restore();
  };
}

function rainySky(ctx, left, top, scale) {
  // 우산 왼쪽 끝부터 오른쪽 끝까지 원본의 윗선을 따라 그 아래를 가립니다.
  const sky = new Path2D();
  sky.moveTo(0, 0);
  sky.lineTo(0, 228);
  sky.lineTo(left + 390 * scale, 228);
  for (const [x, y] of [
    [390, 680], [405, 590], [440, 505], [490, 438], [545, 383],
    [605, 338], [638, 319], [644, 290], [678, 290], [691, 297],
    [780, 278], [906, 268], [995, 277], [1040, 291], [1100, 327],
    [1160, 384], [1190, 425], [1222, 470]
  ]) sky.lineTo(left + x * scale, top + y * scale - 1);
  // 우산 밖으로 나온 감자의 머리와 팔에도 빗줄기가 비치지 않도록 합니다.
  for (const [x, y] of [
    [1222, 512], [1285, 554], [1345, 625], [1388, 695],
    [1388, 834], [1430, 804], [1480, 801], [1480, 820],
    [1390, 886], [1340, 923], [1270, 1002], [1222, 1032]
  ]) sky.lineTo(left + x * scale, top + y * scale);
  sky.lineTo(left + 1222 * scale, 228);
  sky.lineTo(320, 228);
  sky.lineTo(320, 0);
  sky.closePath();
  const drops = Array.from({ length: 42 }, (_, i) => ({
    x: (i + Math.random()) * 320 / 42,
    length: 6 + Math.random() * 12,
    alpha: .32 + Math.random() * .42,
    speed: 2.4 + Math.random() * 1.9,
    offset: Math.random()
  }));
  return t => {
    ctx.save();
    ctx.fillStyle = "#48A5E9";
    ctx.globalAlpha = Math.min(1, Math.max(0, (t - .08) * 8), (1 - t) * 6);
    ctx.save();
    ctx.clip(sky);
    const opacity = ctx.globalAlpha;
    for (const drop of drops) {
      const phase = (t - .08) * drop.speed + drop.offset;
      if (phase < 1) continue;
      ctx.globalAlpha = opacity * drop.alpha;
      ctx.fillRect(drop.x, (phase % 1) * 250 - 20, .85, drop.length);
    }
    ctx.restore();
    const drip = (t * 3) % 1;
    ctx.globalAlpha *= .8 * (1 - drip);
    ctx.beginPath();
    ctx.ellipse(left + 397 * scale, top + 756 * scale + 110 * drip * drip, 1.3, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
}

// 원본의 몸통 선을 따라 안쪽만 제외하고, 뻗은 손과 몸 사이의 여백은 남깁니다.
function potatoRippleMask(left, top, scale) {
  const body = new Path2D(`
    M 960 344 L 924 348 885 360 848 375 820 390 791 410 768 430
    749 450 734 470 722 490 712 510 703 530 697 550 690 580
    687 600 686 630 687 655 691 680 696 705 706 730 718 755
    734 780 748 800 770 820 792 835 818 845 857 855 900 865
    951 873 1004 877 1035 876 1076 865 1106 855 1132 845
    1153 835 1178 820 1211 800 1228 780 1246 755 1261 730
    1272 705 1277 680 1281 655 1284 600 1284 550 1280 530
    1275 510 1268 490 1256 470 1239 450 1214 430 1179 410
    1136 390 1100 375 1059 360 1016 349 980 344 Z
  `);
  const mask = new Path2D();
  mask.rect(0, 0, 320, 228);
  mask.addPath(body, new DOMMatrix([scale, 0, 0, scale, left, top]));
  return mask;
}

function drawPotatoRipple(ctx, x, y, t) {
  const progress = (t - .1) / .8;
  if (progress < 0 || progress >= 1) return;
  ctx.save();
  const radius = 152 * progress;
  const limit = Math.ceil(radius / 6);
  for (let i = -limit; i <= limit; i++) {
    for (let j = -limit; j <= limit; j++) {
      const behind = radius - Math.hypot(i, j) * 6;
      if (behind < 0 || behind > 24) continue;
      const shade = Math.abs(i * 7 + j * 3) % 5;
      ctx.globalAlpha = Math.sin(Math.PI * behind / 24) * (1 - progress ** 3) * (.68 + shade * .08);
      ctx.fillStyle = shade < 2 ? "#48A5E9" : "#76B8EB";
      ctx.fillRect(x + 6 * i - 1, y + 6 * j - 1, 2, 2);
    }
  }
  ctx.restore();
}

function profilePortrait() {
  if (!site.portrait) return media("portrait", "", t.photo);
  const canvas = el("canvas", "portrait");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", t.name);
  canvas.draggable = false;
  canvas.addEventListener("contextmenu", event => event.preventDefault());
  canvas.addEventListener("dragstart", event => event.preventDefault());

  // 매번 같은 공개용 사진에서 실제 표시 픽셀 크기로 한 번만 그립니다.
  const photo = new Image();
  photo.onload = () => {
    const ctx = canvas.getContext("2d");
    let drawn = false;
    function paint(width, height) {
      if (!width || !height || (drawn && canvas.width === width && canvas.height === height)) return;
      canvas.width = width;
      canvas.height = height;
      // Canvas 크기가 바뀌면 보간 설정도 초기화됩니다.
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(photo, 0, 0, width, height);
      drawn = true;
    }
    function paintAtCurrentRatio() {
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      paint(Math.round(rect.width * ratio), Math.round(rect.height * ratio));
    }
    const observer = new ResizeObserver(([entry]) => {
      const pixels = entry.devicePixelContentBoxSize?.[0];
      if (pixels) paint(pixels.inlineSize, pixels.blockSize);
      else paintAtCurrentRatio();
    });
    if ("devicePixelContentBoxSize" in ResizeObserverEntry.prototype) {
      observer.observe(canvas, { box: "device-pixel-content-box" });
    } else {
      observer.observe(canvas);
      function watchRatio() {
        paintAtCurrentRatio();
        matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
          .addEventListener("change", watchRatio, { once: true });
      }
      watchRatio();
    }
  };
  photo.src = site.portrait;
  return canvas;
}

function home() {
  const profile = document.getElementById("profile");
  setupKonami();
  const [first, last] = english.name.split(" ");
  const localName = el("p", "local-name", korean.name);
  localName.lang = "ko";
  const name = el("h1", "", el("span", "selected", first), " ",
    el("span", "outline", el("span", "surname-initial", last[0]), last.slice(1)));
  name.lang = "en";
  profile.querySelector(".intro").append(el("div", "profile-name", name, localName),
    el("p", "role", "Undergraduate Researcher"),
    ...t.bio.map(text => el("p", "bio", text)), contactLinks(false));
  profile.querySelector(".preview").append(profilePortrait());
  setupMotion(profile);
  section("interests", site.interests.length ? [tags(site.interests)] : []);
}

function copyLabel() {
  return lang === "ko" ? "Copy 이메일 주소 복사" : "Copy email address";
}

function renderHomeContent() {
  const profile = document.getElementById("profile");
  profile.querySelector(".folder").href = pageUrl("exploration");
  profile.querySelectorAll(".bio").forEach((paragraph, i) => {
    paragraph.textContent = t.bio[i];
  });
  const portrait = profile.querySelector(".portrait");
  if (site.portrait) portrait.setAttribute("aria-label", t.name);
  else portrait.textContent = t.photo;
  const recent = newsList(3);
  const archive = pageLink("See All", "news");
  archive.lang = "en";
  section("news", recent ? [recent] : [], archive);
  section("publications", site.publications.filter(p => t.publications[p.id]).map(publication));
  section("experience", site.experience.filter(e => t.experience[e.id]).map(experience));
  section("projects", site.projects.filter(p => t.projects[p.id]).map(project));
  section("scholarships", t.awards.filter(a => a.title).map(record));
  section("certifications", t.certifications.filter(c => c.title).map(record));
}

function exploration() {
  main.replaceChildren(englishTitle("h1", titles.exploration), tags(site.categories));
  for (const post of t.posts) {
    if (!post.title) continue;
    const article = el("article", "post",
      el("h2", "", post.url ? link(post.title, post.url) : post.title),
      post.tags && post.tags.length && tags(post.tags),
      post.image && media("post-image", post.image, "", post.alt),
      post.body && el("p", "", post.body));
    if (post.id) article.id = post.id;
    main.append(article);
  }
}

const nav = el("nav", "", pageLink(titles.index, "index"), pageLink("News", "news"), pageLink(titles.exploration, "exploration"));
nav.lang = "en";
const brand = pageLink("", "index");
brand.className = "brand";
brand.append(media("brand-logo", "./assets/brand/logo.webp", "", "danbutter"));
const languages = el("div", "languages", pageLink("KO", page, "ko"), pageLink("EN", page, "en"));
document.querySelector("header").append(brand, nav, languages);
const footerLogo = pageLink("", "index");
footerLogo.append(media("", "./assets/brand/logo.webp", "", "danbutter"));
const greeting = el("div", "greeting", footerLogo, el("p", "", "Thanks for stopping by!"));
greeting.lang = "en";
document.getElementById("contact").append(greeting, contactLinks(true));
const topLink = link(t.top + " ↑", "#top");
const divider = el("span", "footer-divider");
divider.setAttribute("aria-hidden", "true");
document.querySelector("footer").append(el("span", "", "© 2026 Danae Kang"), divider, topLink);

function renderContent() {
  const copy = document.querySelector(".email button");
  if (copy) copy.setAttribute("aria-label", copyLabel());
  if (page === "index") renderHomeContent();
  if (page === "exploration") exploration();
  if (page === "news") main.replaceChildren(englishTitle("h1", titles.news), newsList() || "");
}

function switchLanguage(next) {
  if (lang === next) return;
  const x = window.scrollX;
  const y = window.scrollY;
  const url = new URL(location.href);
  url.searchParams.set("lang", next);
  if (/^#lang=(ko|en)$/.test(url.hash)) url.hash = "";
  try {
    history.replaceState(history.state, "", url.href);
  } catch (error) {
    // 로컬 파일에서 쿼리 변경을 제한하는 브라우저도 문서를 다시 읽지 않도록 합니다.
    location.replace("#lang=" + next);
  }
  lang = next;
  t = lang === "en" ? english : korean;
  document.documentElement.lang = lang;
  brand.href = pageUrl("index");
  footerLogo.href = brand.href;
  ["index", "news", "exploration"].forEach((target, i) => {
    nav.children[i].href = pageUrl(target);
  });
  languages.querySelector("[aria-current]").removeAttribute("aria-current");
  languages.children[lang === "ko" ? 0 : 1].setAttribute("aria-current", "page");
  topLink.textContent = t.top + " ↑";
  renderContent();
  window.scrollTo(x, y);
}

["ko", "en"].forEach((language, i) => {
  languages.children[i].addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    switchLanguage(language);
  });
});

if (page === "index") home();
renderContent();
