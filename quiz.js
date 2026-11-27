/* 汉文探赜 · 现代汉语学习（纯前端，读取 data.js / knowledge.js） */
(function () {
  "use strict";

  const BANK = (window.QUESTION_BANK && window.QUESTION_BANK.questions) || [];
  const KG = (window.KNOWLEDGE_GRAPH && window.KNOWLEDGE_GRAPH.chapters) || [];
  let kgChapter = 0;
  const LS_WRONG = "xdh-wrong";
  const LS_DONE = "xdh-done";
  const LS_CORRECT = "xdh-correct";
  const LS_STAR = "xdh-kg-star";

  const TYPE_LABEL = {
    single_choice: "单选",
    multiple_choice: "多选",
    true_false: "判断",
    fill_blank: "填空",
    term_explain: "名词解释",
    short_answer: "简答",
    analysis: "分析",
    error_correction: "改错",
    segmentation: "切分标注"
  };
  const CHAPTERS = ["绪论", "语音", "文字", "词汇", "语法", "修辞"];

  const NAV_META = {
    home: { screen: "home", crumb: "学习台", greet: "开卷有益。", hero: "循字入文，由文见意。", sub: "黄伯荣、廖序东《现代汉语》增订六版" },
    quiz: { screen: "quiz", crumb: "刷题练习", greet: "", hero: "刷题练习", sub: "按章 / 题型刷题，自动判分，即时解析" },
    wrong: { screen: "quiz", crumb: "错题本", greet: "", hero: "错题本", sub: "重做做错的题，巩固薄弱点" },
    knowledge: { screen: "knowledge", crumb: "知识图谱", greet: "", hero: "知识图谱", sub: "五大板块 · 可拖动探索的概念网络" }
  };

  const $ = (id) => document.getElementById(id);

  let filtered = [];
  let idx = 0;
  let activeNav = "home";

  // ---- 持久化 ----
  function loadSet(key) {
    try { return new Set(JSON.parse(localStorage.getItem(key) || "[]")); }
    catch (e) { return new Set(); }
  }
  function saveSet(key, set) { localStorage.setItem(key, JSON.stringify([...set])); }

  let wrongSet = loadSet(LS_WRONG);
  let doneSet = loadSet(LS_DONE);
  let correctSet = loadSet(LS_CORRECT);
  let starSet = loadSet(LS_STAR);

  // ---- 工具 ----
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function diffStars(d) { return "★".repeat(d) + "☆".repeat(5 - d); }
  function letterOf(i) { return String.fromCharCode(65 + i); }
  function sortLetters(arr) { return [...arr].sort().join(""); }
  function setText(id, v) { const e = $(id); if (e) e.textContent = v; }

  // ---- 导航 ----
  function go(nav) {
    const meta = NAV_META[nav] || NAV_META.home;
    activeNav = nav;
    ["home", "quiz", "knowledge"].forEach((s) => {
      const elm = $(s);
      if (elm) elm.classList.toggle("hidden", s !== meta.screen);
    });
    document.querySelectorAll(".nav-item[data-nav]").forEach((b) => {
      b.classList.toggle("active", b.dataset.nav === nav);
    });
    setText("crumb", meta.crumb);
    setText("hero", meta.hero);
    setText("pageSub", meta.sub);
    const greet = $("greet");
    if (greet) {
      greet.textContent = meta.greet;
      greet.style.display = meta.greet ? "" : "none";
    }
    if (meta.screen === "home") renderHome();
    if (meta.screen === "quiz") renderStats();
  }

  // ---- 首页：学习进度 ----
  function renderHome() {
    const total = BANK.length;
    const done = doneSet.size;
    const correct = correctSet.size;
    const rate = done ? Math.round((correct / done) * 100) : 0;
    const pct = total ? Math.round((done / total) * 100) : 0;

    setText("ovPct", pct + "%");
    setText("ovRate", rate + "%");
    setText("ovWrong", wrongSet.size);
    setText("ovStar", starSet.size);
    setText("ovDone2", done);
    setText("ovTotal", total);
    const fill = $("ovFill");
    if (fill) fill.style.width = pct + "%";

    const grid = $("chapterProgress");
    if (grid) {
      grid.innerHTML = "";
      CHAPTERS.forEach((c) => {
        const qs = BANK.filter((q) => q.chapter === c);
        const cd = qs.filter((q) => doneSet.has(q.id)).length;
        const cc = qs.filter((q) => correctSet.has(q.id)).length;
        grid.appendChild(makeChapterRow(c, qs.length, cd, cc));
      });
    }
  }

  function makeChapterRow(name, total, done, correct) {
    const pct = total ? Math.round((done / total) * 100) : 0;
    const rate = done ? Math.round((correct / done) * 100) : 0;
    const row = el("div", "cl-row");
    row.appendChild(el("span", "cl-name", name));
    row.appendChild(el("span", "cl-nums", done + " / " + total + " 题"));
    const bar = el("span", "cl-bar");
    const fill = el("i", "");
    fill.style.width = pct + "%";
    bar.appendChild(fill);
    row.appendChild(bar);
    row.appendChild(el("span", "cl-pct", pct + "%"));
    const rateEl = el("span", "cl-rate", "");
    rateEl.appendChild(document.createTextNode("正确率 "));
    rateEl.appendChild(el("b", "", rate + "%"));
    row.appendChild(rateEl);
    return row;
  }

  // ---- 时钟 ----
  function startClock() {
    const WD = ["日", "一", "二", "三", "四", "五", "六"];
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const now = new Date();
      const t = $("clockTime");
      const d = $("clockDate");
      if (t) t.textContent = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
      if (d) d.textContent = now.getFullYear() + "年" + (now.getMonth() + 1) + "月" + now.getDate() + "日 星期" + WD[now.getDay()];
    };
    tick();
    setInterval(tick, 1000);
  }

  // ---- 每日诗词 ----
  const POEMS = [
    { t: "鹿柴", a: "王维", l: "空山不见人，但闻人语响。\n返景入深林，复照青苔上。" },
    { t: "竹里馆", a: "王维", l: "独坐幽篁里，弹琴复长啸。\n深林人不知，明月来相照。" },
    { t: "登鹳雀楼", a: "王之涣", l: "白日依山尽，黄河入海流。\n欲穷千里目，更上一层楼。" },
    { t: "静夜思", a: "李白", l: "床前明月光，疑是地上霜。\n举头望明月，低头思故乡。" },
    { t: "春晓", a: "孟浩然", l: "春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。" },
    { t: "绝句", a: "杜甫", l: "两个黄鹂鸣翠柳，一行白鹭上青天。\n窗含西岭千秋雪，门泊东吴万里船。" },
    { t: "相思", a: "王维", l: "红豆生南国，春来发几枝。\n愿君多采撷，此物最相思。" },
    { t: "乌衣巷", a: "刘禹锡", l: "朱雀桥边野草花，乌衣巷口夕阳斜。\n旧时王谢堂前燕，飞入寻常百姓家。" },
    { t: "山居秋暝", a: "王维", l: "空山新雨后，天气晚来秋。\n明月松间照，清泉石上流。" },
    { t: "冬夜读书示子聿", a: "陆游", l: "古人学问无遗力，少壮工夫老始成。\n纸上得来终觉浅，绝知此事要躬行。" },
    { t: "惠崇春江晚景", a: "苏轼", l: "竹外桃花三两枝，春江水暖鸭先知。\n蒌蒿满地芦芽短，正是河豚欲上时。" },
    { t: "饮酒·其五", a: "陶渊明", l: "采菊东篱下，悠然见南山。\n山气日夕佳，飞鸟相与还。" }
  ];
  let poemIdx = null;
  function renderPoem(step) {
    if (poemIdx === null) {
      const now = new Date();
      const day = Math.floor((now - new Date(now.getFullYear(), 0, 1)) / 864e5);
      poemIdx = ((day % POEMS.length) + POEMS.length) % POEMS.length;
      if (step) poemIdx = (poemIdx + step + POEMS.length) % POEMS.length;
    } else {
      poemIdx = (poemIdx + (step || 0) + POEMS.length) % POEMS.length;
    }
    const p = POEMS[poemIdx];
    setText("poemLines", p.l);
    setText("poemSource", "—— " + p.a + "《" + p.t + "》");
  }

  // ---- 知识图谱：拖动平移 ----
  let kgDragMoved = false;
  function enablePan() {
    const wrap = document.querySelector(".kg-canvas-wrap");
    if (!wrap) return;
    let down = false, sx = 0, sy = 0, sl = 0, st = 0;
    wrap.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      down = true; kgDragMoved = false;
      sx = e.clientX; sy = e.clientY; sl = wrap.scrollLeft; st = wrap.scrollTop;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!kgDragMoved && Math.abs(dx) + Math.abs(dy) > 6) {
        kgDragMoved = true;
        wrap.classList.add("is-panning");
      }
      if (kgDragMoved) {
        wrap.scrollLeft = sl - dx;
        wrap.scrollTop = st - dy;
      }
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      wrap.classList.remove("is-panning");
    });
    window.addEventListener("pointercancel", () => {
      down = false;
      wrap.classList.remove("is-panning");
    });
  }

  // ---- 筛选 ----
  function applyFilter() {
    const chapter = $("chapterSel").value;
    const type = $("typeSel").value;
    const wrongOnly = $("wrongOnly").checked;
    const starOnly = $("starOnly") && $("starOnly").checked;
    filtered = BANK.filter((q) => {
      if (chapter !== "all" && q.chapter !== chapter) return false;
      if (type !== "all" && q.type !== type) return false;
      if (wrongOnly && !wrongSet.has(q.id)) return false;
      if (starOnly && !isQuestionStarred(q)) return false;
      return true;
    });
    if ($("modeSel").value === "random") filtered = shuffle(filtered.slice());
    idx = 0;
    render();
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---- 渲染主流程 ----
  function render() {
    renderStats();
    const card = $("card");
    card.innerHTML = "";
    if (!filtered.length) {
      card.appendChild(el("div", "empty", "没有符合条件的题目，试试调整筛选条件。"));
      return;
    }
    if (idx >= filtered.length) idx = filtered.length - 1;
    if (idx < 0) idx = 0;
    renderQuestion(filtered[idx]);
  }

  // ---- 知识图谱（气泡网络）----
  const SVGNS = "http://www.w3.org/2000/svg";
  let kgStarView = false;
  let activeKgNode = null;
  let NODE = {};
  let NODE_ORDER = {};
  let NODE_ANCESTORS = {};
  let qNode = {};
  const layoutCache = {};

  function chapterIdOf(name) {
    const ch = KG.find((c) => c.name === name);
    return ch ? ch.id : null;
  }

  function buildKgIndex() {
    NODE = {}; NODE_ORDER = {}; NODE_ANCESTORS = {}; layoutCacheClear();
    const walk = (node, depth, parentId, chapterId, sectionId) => {
      NODE[node.id] = {
        id: node.id, name: node.name, depth: depth,
        parentId: parentId, chapterId: chapterId, sectionId: sectionId,
        definition: node.definition || "", examples: node.examples || "", mistakes: node.mistakes || "",
        kids: []
      };
      if (parentId) NODE[parentId].kids.push(node.id);
      NODE_ORDER[chapterId].push(node.id);
      const nextSection = depth === 1 ? node.id : sectionId;
      (node.children || []).forEach((c) => walk(c, depth + 1, node.id, chapterId, nextSection));
    };
    KG.forEach((ch) => { NODE_ORDER[ch.id] = []; walk(ch, 0, null, ch.id, null); });
    Object.keys(NODE).forEach((id) => {
      const arr = [];
      let cur = id;
      while (cur) { arr.push(cur); cur = NODE[cur].parentId; }
      NODE_ANCESTORS[id] = arr;
    });
  }

  function layoutCacheClear() {
    Object.keys(layoutCache).forEach((k) => { delete layoutCache[k]; });
  }

  function commonSubstrLen(a, b) {
    const m = a.length, n = b.length;
    if (!m || !n) return 0;
    let prev = new Array(n + 1).fill(0), best = 0;
    for (let i = 1; i <= m; i++) {
      const cur = new Array(n + 1).fill(0);
      for (let j = 1; j <= n; j++) {
        if (a[i - 1] === b[j - 1]) { cur[j] = prev[j - 1] + 1; if (cur[j] > best) best = cur[j]; }
      }
      prev = cur;
    }
    return best;
  }

  function matchQuestions() {
    qNode = {};
    BANK.forEach((q) => {
      const chId = chapterIdOf(q.chapter);
      if (!chId) return;
      const ids = NODE_ORDER[chId] || [];
      const kp = (q.knowledgePoint || "").trim();
      const sec = (q.section || "").trim();
      let bestId = null, bestScore = -1;
      ids.forEach((id) => {
        const nd = NODE[id];
        const nm = nd.name || "";
        let score = 0;
        if (kp) {
          if (nm === kp) score = 1000 + nm.length;
          else if (nm.length >= 2 && kp.indexOf(nm) >= 0) score = 500 + nm.length;
          else if (kp.length >= 2 && nm.indexOf(kp) >= 0) score = 400 + kp.length;
          else { const l = commonSubstrLen(nm, kp); if (l >= 2) score = 100 + l * 10; }
        }
        if (sec && nd.sectionId && NODE[nd.sectionId]) {
          const sn = NODE[nd.sectionId].name;
          if (sn === sec) score += 60;
          else if (sec.indexOf(sn) >= 0 || sn.indexOf(sec) >= 0) score += 30;
        }
        if (score > bestScore) { bestScore = score; bestId = id; }
      });
      if (bestId && bestScore >= 100) { qNode[q.id] = bestId; return; }
      const secNode = ids.find((id) => NODE[id].depth === 1 && NODE[id].name === sec);
      qNode[q.id] = secNode || chId;
    });
  }

  function isQuestionStarred(q) {
    const nid = qNode[q.id];
    if (!nid) return false;
    return (NODE_ANCESTORS[nid] || []).some((id) => starSet.has(id));
  }

  function relatedOf(id) {
    const nd = NODE[id];
    const rel = new Set();
    if (!nd) return rel;
    if (nd.parentId) rel.add(nd.parentId);
    nd.kids.forEach((k) => rel.add(k));
    if (nd.depth >= 2 && nd.parentId) {
      NODE[nd.parentId].kids.forEach((s) => { if (s !== id) rel.add(s); });
    }
    return rel;
  }

  function radiusFor(nd) {
    const base = [56, 38, 28, 21, 16, 13][Math.min(nd.depth, 5)];
    const extra = Math.min(0.55, Math.max(0, (nd.name.length - 4) * 0.05));
    return Math.round(base * (1 + extra));
  }

  function depthColor(d) {
    return ["#3f5c4f", "#8a6a3a", "#a03b2c", "#5a5a52", "#4a5d73", "#6b4f6e"][Math.min(d, 5)];
  }

  function computeLayout(chapterId) {
    const ids = NODE_ORDER[chapterId];
    const n = ids.length;
    const R = ids.map((id) => radiusFor(NODE[id]));
    const W = 900 + 30 * Math.ceil(Math.sqrt(n));
    const H = 700 + 20 * Math.ceil(Math.sqrt(n));
    const pos = ids.map((id) => {
      const nd = NODE[id];
      if (nd.depth === 0) return [W / 2, H / 2];
      const sameDepth = ids.filter((x) => NODE[x].depth === nd.depth);
      const j = sameDepth.indexOf(id);
      const ang = (2 * Math.PI * j) / Math.max(1, sameDepth.length) - Math.PI / 2;
      const ring = 60 + nd.depth * 80;
      return [W / 2 + Math.cos(ang) * ring, H / 2 + Math.sin(ang) * ring];
    });
    const idIndex = {};
    ids.forEach((id, i) => { idIndex[id] = i; });
    const edges = [];
    ids.forEach((id) => {
      const p = NODE[id].parentId;
      if (p && idIndex[p] !== undefined) edges.push([idIndex[p], idIndex[id]]);
    });

    const k = 50 + 4 * Math.sqrt(n);
    let temp = 70;
    const disp = ids.map(() => [0, 0]);
    for (let it = 0; it < 200; it++) {
      for (let i = 0; i < n; i++) { disp[i][0] = 0; disp[i][1] = 0; }
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          let dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1];
          let d2 = dx * dx + dy * dy;
          if (d2 < 0.01) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 0.01; }
          const d = Math.sqrt(d2);
          const f = (k * k) / d;
          const ux = dx / d, uy = dy / d;
          disp[i][0] += ux * f; disp[i][1] += uy * f;
          disp[j][0] -= ux * f; disp[j][1] -= uy * f;
        }
      }
      edges.forEach(([i, j]) => {
        const dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1];
        const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const f = (d * d) / k;
        const ux = dx / d, uy = dy / d;
        disp[i][0] -= ux * f; disp[i][1] -= uy * f;
        disp[j][0] += ux * f; disp[j][1] += uy * f;
      });
      for (let i = 0; i < n; i++) {
        disp[i][0] += (W / 2 - pos[i][0]) * 0.18;
        disp[i][1] += (H / 2 - pos[i][1]) * 0.18;
        const dl = Math.sqrt(disp[i][0] * disp[i][0] + disp[i][1] * disp[i][1]) || 0.01;
        const lim = Math.min(dl, temp);
        pos[i][0] += (disp[i][0] / dl) * lim;
        pos[i][1] += (disp[i][1] / dl) * lim;
      }
      temp *= 0.95;
    }

    for (let it = 0; it < 140; it++) {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          let dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1];
          let d = Math.sqrt(dx * dx + dy * dy);
          const minD = R[i] + R[j] + 12;
          if (d < minD) {
            if (d < 0.01) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d = 0.5; }
            const push = (minD - d) / 2;
            const ux = dx / d, uy = dy / d;
            pos[i][0] += ux * push; pos[i][1] += uy * push;
            pos[j][0] -= ux * push; pos[j][1] -= uy * push;
          }
        }
      }
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    ids.forEach((id, i) => {
      minX = Math.min(minX, pos[i][0] - R[i]); minY = Math.min(minY, pos[i][1] - R[i]);
      maxX = Math.max(maxX, pos[i][0] + R[i]); maxY = Math.max(maxY, pos[i][1] + R[i]);
    });
    const pad = 30;
    const items = ids.map((id, i) => [pos[i][0] - minX + pad, pos[i][1] - minY + pad, R[i], id]);
    const posById = {};
    items.forEach(([x, y, r, id]) => { posById[id] = [x, y]; });
    const edgeOut = edges.map(([i, j]) => {
      const a = ids[i], b = ids[j];
      return { a: a, b: b, x1: posById[a][0], y1: posById[a][1], x2: posById[b][0], y2: posById[b][1] };
    });
    return {
      w: Math.ceil(maxX - minX + pad * 2),
      h: Math.ceil(maxY - minY + pad * 2),
      items: items,
      edges: edgeOut
    };
  }

  function getLayout(chapterId) {
    if (!layoutCache[chapterId]) layoutCache[chapterId] = computeLayout(chapterId);
    return layoutCache[chapterId];
  }

  function renderKnowledge() {
    const tabs = $("kgTabs");
    if (!tabs) return;
    tabs.innerHTML = "";
    KG.forEach((ch, i) => {
      const b = el("button", "kg-tab" + (!kgStarView && i === kgChapter ? " active" : ""), ch.name);
      b.addEventListener("click", () => { kgStarView = false; kgChapter = i; renderKnowledge(); });
      tabs.appendChild(b);
    });
    const sb = el("button", "kg-tab star-tab" + (kgStarView ? " active" : ""), "★ 重点" + (starSet.size ? "（" + starSet.size + "）" : ""));
    sb.addEventListener("click", () => { kgStarView = true; renderKnowledge(); });
    tabs.appendChild(sb);
    if (kgStarView) renderStarPage();
    else renderKgChapter();
  }

  function renderKgChapter() {
    const wrap = $("kgCanvas");
    const ch = KG[kgChapter];
    if (!wrap || !ch) return;
    const layout = getLayout(ch.id);
    wrap.className = "kg-canvas";
    wrap.style.width = layout.w + "px";
    wrap.style.height = layout.h + "px";
    wrap.innerHTML = "";

    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "kg-edges");
    svg.setAttribute("width", String(layout.w));
    svg.setAttribute("height", String(layout.h));
    layout.edges.forEach((e) => {
      const ln = document.createElementNS(SVGNS, "line");
      ln.setAttribute("x1", e.x1); ln.setAttribute("y1", e.y1);
      ln.setAttribute("x2", e.x2); ln.setAttribute("y2", e.y2);
      ln.setAttribute("class", "kg-edge");
      ln.dataset.a = e.a; ln.dataset.b = e.b;
      svg.appendChild(ln);
    });
    wrap.appendChild(svg);

    layout.items.forEach(([x, y, r, id]) => {
      const nd = NODE[id];
      const b = el("button", "kg-bubble");
      b.style.left = (x - r) + "px";
      b.style.top = (y - r) + "px";
      b.style.width = (r * 2) + "px";
      b.style.height = (r * 2) + "px";
      b.style.fontSize = Math.max(9, Math.min(15, Math.round(r * 0.4))) + "px";
      b.style.setProperty("--bc", depthColor(nd.depth));
      b.textContent = nd.name;
      b.dataset.node = id;
      b.title = nd.name;
      if (nd.depth === 0) b.classList.add("is-chapter");
      if (starSet.has(id)) b.classList.add("is-starred");
      b.addEventListener("click", () => { if (kgDragMoved) return; selectKgNode(id); });
      wrap.appendChild(b);
    });

    if (activeKgNode && NODE[activeKgNode] && NODE[activeKgNode].chapterId === ch.id) selectKgNode(activeKgNode);
    else clearSelection();
  }

  function selectKgNode(id) {
    const nd = NODE[id];
    if (!nd) return;
    activeKgNode = id;
    const rel = relatedOf(id);
    document.querySelectorAll("#kgCanvas .kg-bubble").forEach((b) => {
      const bid = b.dataset.node;
      b.classList.toggle("is-active", bid === id);
      b.classList.toggle("is-related", rel.has(bid));
      b.classList.toggle("is-dim", bid !== id && !rel.has(bid));
    });
    document.querySelectorAll("#kgCanvas .kg-edge").forEach((ln) => {
      const a = ln.dataset.a, bb = ln.dataset.b;
      const act = a === id || bb === id;
      const r = rel.has(a) || rel.has(bb);
      ln.classList.toggle("is-active", act);
      ln.classList.toggle("is-related", !act && r);
      ln.classList.toggle("is-dim", !act && !r);
    });
    showKgDetail(nd, rel);
  }

  function clearSelection() {
    activeKgNode = null;
    document.querySelectorAll("#kgCanvas .kg-bubble").forEach((b) => {
      b.classList.remove("is-active", "is-related", "is-dim");
    });
    document.querySelectorAll("#kgCanvas .kg-edge").forEach((ln) => {
      ln.classList.remove("is-active", "is-related", "is-dim");
    });
    const d = $("kgDetail");
    if (d) d.innerHTML = '<div class="kg-hint">点击任一气泡，查看该概念的讲解；与它相连的气泡会一起高亮。右侧点「☆ 标为重点」后，可到「★ 重点」页反复查看，或在刷题时勾选「只看重点」。</div>';
  }

  function jumpToNode(id) {
    const nd = NODE[id];
    if (!nd) return;
    const ci = KG.findIndex((c) => c.id === nd.chapterId);
    if (ci < 0) return;
    kgChapter = ci;
    kgStarView = false;
    activeKgNode = id;
    go("knowledge");
    renderKnowledge();
  }

  function practiceNode(id) {
    if (!starSet.has(id)) { starSet.add(id); saveSet(LS_STAR, starSet); }
    document.querySelectorAll("#kgCanvas .kg-bubble").forEach((b) => {
      if (b.dataset.node === id) b.classList.add("is-starred");
    });
    go("quiz");
    $("wrongOnly").checked = false;
    $("starOnly").checked = true;
    $("chapterSel").value = "all";
    $("typeSel").value = "all";
    applyFilter();
  }

  function countQuestionsForNode(nid) {
    let c = 0;
    BANK.forEach((q) => {
      const n = qNode[q.id];
      if (n && (n === nid || (NODE_ANCESTORS[n] || []).indexOf(nid) >= 0)) c++;
    });
    return c;
  }

  function showKgDetail(nd, rel) {
    const d = $("kgDetail");
    if (!d) return;
    d.innerHTML = "";

    const anc = (NODE_ANCESTORS[nd.id] || []).slice().reverse();
    d.appendChild(el("div", "kg-crumb", anc.map((x) => NODE[x].name).join(" › ")));

    const head = el("div", "kg-detail-head");
    head.appendChild(el("h3", "kg-detail-name", nd.name));
    const star = el("button", "kg-star" + (starSet.has(nd.id) ? " active" : ""), starSet.has(nd.id) ? "★ 已标重点" : "☆ 标为重点");
    star.addEventListener("click", () => toggleStar(nd.id));
    head.appendChild(star);
    d.appendChild(head);

    addKgItem(d, "定义", nd.definition);
    addKgItem(d, "实例", nd.examples);
    addKgItem(d, "易错易混", nd.mistakes);

    const qcount = countQuestionsForNode(nd.id);
    const qline = el("div", "kg-qcount", "关联题目：" + qcount + " 道");
    if (qcount) {
      const btn = el("button", "link-btn", "重点练习相关题目");
      btn.addEventListener("click", () => practiceNode(nd.id));
      qline.appendChild(document.createTextNode("　"));
      qline.appendChild(btn);
    }
    d.appendChild(qline);

    if (rel && rel.size) {
      const box = el("div", "kg-related");
      box.appendChild(el("div", "kg-related-label", "关联概念"));
      const wrap = el("div", "kg-related-list");
      [...rel].forEach((rid) => {
        const rn = NODE[rid];
        if (!rn) return;
        const chip = el("button", "kg-rel-chip", rn.name);
        chip.addEventListener("click", () => jumpToNode(rid));
        wrap.appendChild(chip);
      });
      box.appendChild(wrap);
      d.appendChild(box);
    }
  }

  function toggleStar(id) {
    if (starSet.has(id)) starSet.delete(id); else starSet.add(id);
    saveSet(LS_STAR, starSet);
    const starTab = document.querySelector(".kg-tab.star-tab");
    if (starTab) starTab.textContent = "★ 重点" + (starSet.size ? "（" + starSet.size + "）" : "");
    document.querySelectorAll("#kgCanvas .kg-bubble").forEach((b) => {
      if (b.dataset.node === id) b.classList.toggle("is-starred", starSet.has(id));
    });
    if (kgStarView) { renderKnowledge(); return; }
    const nd = NODE[id];
    if (nd && activeKgNode === id) showKgDetail(nd, relatedOf(id));
    if ($("starOnly") && $("starOnly").checked && !$("quiz").classList.contains("hidden")) applyFilter();
  }

  function renderStarPage() {
    const wrap = $("kgCanvas");
    const d = $("kgDetail");
    if (!wrap || !d) return;
    wrap.className = "kg-canvas kg-star-mode";
    wrap.style.width = "auto";
    wrap.style.height = "auto";
    wrap.innerHTML = "";
    d.innerHTML = '<div class="kg-hint">重点页：所有标为重点的概念集中于此，可随时回看；也可从这里开始「重点练习」。</div>';

    const ids = [...starSet].filter((id) => NODE[id]);
    if (!ids.length) {
      wrap.appendChild(el("div", "empty", "还没有标重点。在知识图谱里点击任意气泡，右侧点「☆ 标为重点」即可加入重点页。"));
      return;
    }

    const top = el("div", "star-top");
    const btn = el("button", "btn primary", "开始重点练习（" + ids.length + " 个重点）");
    btn.addEventListener("click", () => {
      go("quiz");
      $("wrongOnly").checked = false;
      $("starOnly").checked = true;
      $("chapterSel").value = "all";
      $("typeSel").value = "all";
      applyFilter();
    });
    top.appendChild(btn);
    wrap.appendChild(top);

    const byCh = {};
    ids.forEach((id) => { const c = NODE[id].chapterId; (byCh[c] = byCh[c] || []).push(id); });
    KG.forEach((ch) => {
      const list = byCh[ch.id];
      if (!list) return;
      const sec = el("section", "star-group");
      sec.appendChild(el("h4", "star-group-title", ch.name));
      list.forEach((id) => {
        const nd = NODE[id];
        const card = el("div", "star-card");
        const head = el("div", "star-card-head");
        head.appendChild(el("span", "star-card-name", nd.name));
        const tools = el("div", "star-card-tools");
        const jump = el("button", "link-btn", "查看图谱");
        jump.addEventListener("click", () => jumpToNode(id));
        tools.appendChild(jump);
        const un = el("button", "link-btn", "取消重点");
        un.addEventListener("click", () => toggleStar(id));
        tools.appendChild(un);
        head.appendChild(tools);
        card.appendChild(head);
        addKgItem(card, "定义", nd.definition);
        addKgItem(card, "实例", nd.examples);
        addKgItem(card, "易错易混", nd.mistakes);
        sec.appendChild(card);
      });
      wrap.appendChild(sec);
    });
  }

  function addKgItem(d, label, text) {
    if (!text) return;
    const blk = el("div", "kg-detail-item");
    blk.appendChild(el("div", "kg-detail-label", label));
    blk.appendChild(el("div", "kg-detail-text", text));
    d.appendChild(blk);
  }

  function renderStats() {
    const done = doneSet.size;
    const correct = correctSet.size;
    const rate = done ? Math.round((correct / done) * 100) : 0;
    const box = $("stats");
    if (!box) return;
    box.innerHTML = "";
    box.appendChild(pill("已答 " + done + " / " + filtered.length));
    box.appendChild(pill("正确率 " + rate + "%"));
    box.appendChild(pill("错题 " + wrongSet.size + " 道"));
  }
  function pill(text) {
    const p = el("span", "pill", "");
    p.appendChild(el("b", "", text));
    return p;
  }

  function renderQuestion(q) {
    const card = $("card");
    card.innerHTML = "";

    const meta = el("div", "q-meta");
    meta.appendChild(el("span", "tag", q.chapter + " · " + q.section));
    meta.appendChild(el("span", "tag type", TYPE_LABEL[q.type] || q.type));
    meta.appendChild(el("span", "tag diff", "难度 " + diffStars(q.difficulty)));
    if (q.knowledgePoint) {
      const nid = qNode[q.id];
      const kp = el(nid ? "button" : "span", "tag kp-tag" + (nid ? " link" : ""), "知识点：" + q.knowledgePoint);
      if (nid) kp.addEventListener("click", () => jumpToNode(nid));
      meta.appendChild(kp);
    }
    card.appendChild(meta);

    card.appendChild(el("div", "q-no", (idx + 1) + " / " + filtered.length));
    card.appendChild(el("div", "q-text", q.question));

    const answered = doneSet.has(q.id);

    if (q.type === "single_choice") renderSingle(card, q, answered);
    else if (q.type === "multiple_choice") renderMultiple(card, q, answered);
    else if (q.type === "true_false") renderTrueFalse(card, q, answered);
    else if (q.type === "segmentation") renderSegmentation(card, q, answered);
    else renderSelfCheck(card, q, answered);
  }

  // ---- 单选 ----
  function renderSingle(card, q, answered) {
    const opts = el("div", "opts");
    q.options.forEach((optText, i) => {
      const letter = letterOf(i);
      const btn = el("button", "opt", optText);
      btn.dataset.letter = letter;
      btn.addEventListener("click", () => {
        if (doneSet.has(q.id)) return;
        const correct = letter === q.answer;
        gradeAuto(q, correct);
        highlightChoice(opts, q.answer, letter, false);
        disableAll(opts);
        showResult(q, correct, q.answer, letter);
      });
      opts.appendChild(btn);
    });
    card.appendChild(opts);
    if (answered) {
      highlightChoice(opts, q.answer, correctSet.has(q.id) ? q.answer : null, false);
      disableAll(opts);
      showResult(q, correctSet.has(q.id), q.answer, null);
    }
  }

  // ---- 多选 ----
  function renderMultiple(card, q, answered) {
    const opts = el("div", "opts");
    const checks = [];
    q.options.forEach((optText, i) => {
      const letter = letterOf(i);
      const lab = el("label", "opt", "");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.value = letter;
      cb.style.marginRight = "8px";
      cb.disabled = answered;
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(optText));
      checks.push(cb);
      opts.appendChild(lab);
    });
    card.appendChild(opts);

    const actions = el("div", "actions");
    const submit = el("button", "btn primary", "提交");
    submit.disabled = answered;
    submit.addEventListener("click", () => {
      const chosen = sortLetters(checks.filter((c) => c.checked).map((c) => c.value));
      const answer = sortLetters(q.answer);
      const correct = chosen === answer;
      gradeAuto(q, correct);
      checks.forEach((c) => {
        const lab = c.closest("label");
        if ([...q.answer].includes(c.value)) lab.classList.add("ok");
        else if (c.checked) lab.classList.add("bad");
      });
      submit.disabled = true;
      showResult(q, correct, sortLetters(q.answer), chosen || "（未选）");
    });
    actions.appendChild(submit);
    card.appendChild(actions);

    if (answered) {
      checks.forEach((c) => {
        if ([...q.answer].includes(c.value)) c.closest("label").classList.add("ok");
      });
      showResult(q, correctSet.has(q.id), sortLetters(q.answer), null);
    }
  }

  // ---- 判断 ----
  function renderTrueFalse(card, q, answered) {
    const tf = el("div", "tf");
    [["T", "对"], ["F", "错"]].forEach(([val, label]) => {
      const btn = el("button", "opt", label);
      btn.dataset.val = val;
      btn.addEventListener("click", () => {
        if (doneSet.has(q.id)) return;
        const correct = val === q.answer;
        gradeAuto(q, correct);
        highlightChoice(tf, q.answer, val, true);
        disableAll(tf);
        showResult(q, correct, q.answer === "T" ? "对" : "错", label);
      });
      tf.appendChild(btn);
    });
    card.appendChild(tf);
    if (answered) {
      highlightChoice(tf, q.answer, null, true);
      disableAll(tf);
      showResult(q, correctSet.has(q.id), q.answer === "T" ? "对" : "错", null);
    }
  }

  // 高亮：correctVal 标绿；chosenVal 若不等于 correctVal 则标红
  function highlightChoice(container, correctVal, chosenVal, useValAttr) {
    container.querySelectorAll(".opt").forEach((o) => {
      const v = useValAttr ? o.dataset.val : o.dataset.letter;
      if (v === correctVal) o.classList.add("ok");
      else if (chosenVal !== null && v === chosenVal) o.classList.add("bad");
    });
  }
  function disableAll(container) {
    container.querySelectorAll(".opt").forEach((o) => (o.disabled = true));
  }

  // ---- 主观/半主观：自评 ----
  function renderSelfCheck(card, q, answered) {
    const ta = el("textarea", "answer-input", "");
    ta.placeholder = "在此作答（可不填，供自评）…";
    card.appendChild(ta);

    if (!answered) {
      const actions = el("div", "actions");
      const reveal = el("button", "btn", "显示参考答案");
      const ok = el("button", "btn primary", "我答对了");
      const no = el("button", "btn", "我答错了");
      ok.disabled = true; no.disabled = true;
      reveal.addEventListener("click", () => {
        showAnswerBlock(card, q);
        ok.disabled = false; no.disabled = false;
        reveal.disabled = true;
      });
      ok.addEventListener("click", () => { gradeSelf(q, true); render(); });
      no.addEventListener("click", () => { gradeSelf(q, false); render(); });
      actions.appendChild(reveal);
      actions.appendChild(ok);
      actions.appendChild(no);
      card.appendChild(actions);
    } else {
      showResult(q, correctSet.has(q.id), q.answer, null);
    }
  }

  function showAnswerBlock(card, q) {
    const fb = el("div", "feedback show");
    fb.appendChild(el("b", "", "参考答案"));
    fb.appendChild(document.createTextNode(q.answer));
    card.appendChild(fb);
    appendAnalysis(card, q);
  }

  // ---- 切分标注（层次分析 / 复句分析）----
  function renderSegmentation(card, q, answered) {
    const wrap = el("div", "seg");
    const gaps = [];
    q.segments.forEach((seg, i) => {
      wrap.appendChild(el("div", "seg-item", (i + 1) + ". " + seg));
      if (i < q.segments.length - 1) {
        const gap = el("div", "seg-gap");
        gap.appendChild(el("span", "gap-label", "切分点 " + (i + 1) + "："));
        const lvl = el("select", "gap-lvl");
        for (let l = 1; l <= (q.maxLevel || 2); l++) {
          const o = document.createElement("option");
          o.value = String(l); o.textContent = "第 " + l + " 层";
          lvl.appendChild(o);
        }
        const rel = el("select", "gap-rel");
        (q.relations || []).forEach((r) => {
          const o = document.createElement("option");
          o.value = r; o.textContent = r;
          rel.appendChild(o);
        });
        gap.appendChild(lvl);
        gap.appendChild(el("span", "gap-x", "｜"));
        gap.appendChild(rel);
        wrap.appendChild(gap);
        gaps.push({ gap, lvl, rel });
      }
    });
    card.appendChild(wrap);

    if (!answered) {
      const actions = el("div", "actions");
      const submit = el("button", "btn primary", "提交批改");
      submit.addEventListener("click", () => {
        const allCorrect = gradeSegmentation(q, gaps);
        gradeAuto(q, allCorrect);
        submit.disabled = true;
        gaps.forEach((g) => { g.lvl.disabled = true; g.rel.disabled = true; });
        const fb = el("div", "feedback " + (allCorrect ? "ok" : "bad"));
        fb.appendChild(el("b", "", allCorrect ? "全部正确" : "有误，请看正确答案"));
        fb.appendChild(document.createTextNode(formatSegAnswer(q)));
        card.appendChild(fb);
        appendAnalysis(card, q);
      });
      actions.appendChild(submit);
      card.appendChild(actions);
    } else {
      showResult(q, correctSet.has(q.id), formatSegAnswer(q), null);
    }
  }

  function gradeSegmentation(q, gaps) {
    let allCorrect = true;
    gaps.forEach((g, i) => {
      const cut = q.answer.cuts[i];
      const ok = cut && String(cut.level) === g.lvl.value && cut.relation === g.rel.value;
      g.gap.classList.toggle("ok", !!ok);
      g.gap.classList.toggle("bad", !ok);
      if (!ok) allCorrect = false;
    });
    return allCorrect;
  }

  function formatSegAnswer(q) {
    return (q.answer.cuts || []).map((c) => "切分点 " + c.gap + "：第 " + c.level + " 层 · " + c.relation).join("；");
  }

  // ---- 判分与记录 ----
  function gradeAuto(q, correct) {
    if (!doneSet.has(q.id)) {
      doneSet.add(q.id);
      if (correct) correctSet.add(q.id); else wrongSet.add(q.id);
      persist();
    }
  }
  function gradeSelf(q, correct) {
    gradeAuto(q, correct);
  }
  function persist() {
    saveSet(LS_WRONG, wrongSet);
    saveSet(LS_DONE, doneSet);
    saveSet(LS_CORRECT, correctSet);
    renderStats();
  }

  function showResult(q, correct, answerText, chosenText) {
    const card = $("card");
    const fb = el("div", "feedback " + (correct ? "ok" : "bad"));
    fb.appendChild(el("b", "", correct ? "回答正确" : "回答错误"));
    let line = "正确答案：" + answerText;
    if (chosenText !== null && chosenText !== undefined) line = "你的答案：" + chosenText + "　·　" + line;
    fb.appendChild(document.createTextNode(line));
    card.appendChild(fb);
    appendAnalysis(card, q);
  }
  function appendAnalysis(card, q) {
    if (q.analysis) {
      const an = el("div", "analysis", "");
      an.appendChild(el("b", "", "解析"));
      an.appendChild(document.createTextNode(" " + q.analysis));
      card.appendChild(an);
    }
  }

  // ---- 初始化 ----
  function init() {
    buildKgIndex();
    matchQuestions();
    setText("totalCount", BANK.length);

    const chapterSel = $("chapterSel");
    const allC = el("option", "", "全部章节"); allC.value = "all";
    chapterSel.appendChild(allC);
    CHAPTERS.forEach((c) => { const o = el("option", "", c); o.value = c; chapterSel.appendChild(o); });

    const typeSel = $("typeSel");
    const allT = el("option", "", "全部题型"); allT.value = "all";
    typeSel.appendChild(allT);
    Object.keys(TYPE_LABEL).forEach((t) => { const o = el("option", "", TYPE_LABEL[t]); o.value = t; typeSel.appendChild(o); });

    chapterSel.addEventListener("change", applyFilter);
    typeSel.addEventListener("change", applyFilter);
    $("modeSel").addEventListener("change", applyFilter);
    $("wrongOnly").addEventListener("change", applyFilter);
    if ($("starOnly")) $("starOnly").addEventListener("change", applyFilter);
    $("prevBtn").addEventListener("click", () => { idx = Math.max(0, idx - 1); render(); });
    $("nextBtn").addEventListener("click", () => { idx = Math.min(filtered.length - 1, idx + 1); render(); });
    $("resetBtn").addEventListener("click", () => {
      if (!confirm("确定要清空所有进度与错题本吗？")) return;
      wrongSet = new Set(); doneSet = new Set(); correctSet = new Set();
      saveSet(LS_WRONG, wrongSet); saveSet(LS_DONE, doneSet); saveSet(LS_CORRECT, correctSet);
      applyFilter();
      renderHome();
    });

    // 侧边栏 / 卡片导航
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nav = btn.dataset.nav;
        if (nav === "wrong") $("wrongOnly").checked = true;
        else if (nav === "quiz") $("wrongOnly").checked = false;
        go(nav);
        if (nav === "knowledge") renderKnowledge();
        if (nav === "quiz" || nav === "wrong") applyFilter();
      });
    });

    startClock();
    enablePan();
    renderPoem(0);
    if ($("poemMore")) $("poemMore").addEventListener("click", () => renderPoem(1));
    applyFilter();
    go("home");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
