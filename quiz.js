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
    error_correction: "改错"
  };
  const ANALYSIS_LABEL = {
    phrase_hierarchy: "短语层次",
    sentence_constituent: "句子成分",
    complex_sentence: "多重复句"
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
    meta.appendChild(el("span", "tag type", (TYPE_LABEL[q.type] || q.type) + (q.analysisType ? " · " + (ANALYSIS_LABEL[q.analysisType] || q.analysisType) : "")));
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
    else if (q.type === "analysis") renderAnalysis(card, q, answered);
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

  // ---- 分析题（语法专属：短语层次 / 句子成分 / 多重复句）----
  const SYMBOLS = {
    subject: { label: "主语", mark: "＝" },
    predicate: { label: "谓语", mark: "—" },
    object: { label: "宾语", mark: "～" },
    attributive: { label: "定语", mark: "（ ）" },
    adverbial: { label: "状语", mark: "［ ］" },
    complement: { label: "补语", mark: "〈 〉" },
    head: { label: "中心语", mark: "·" },
    independent: { label: "独立语", mark: "△" }
  };

  const SYMBOL_COLORS = {
    subject: "#b4552d",
    predicate: "#2f6b5f",
    object: "#8a6d1f",
    attributive: "#5a5a8a",
    adverbial: "#8a3f5f",
    complement: "#3f6b8a",
    head: "#6b5a4a",
    independent: "#7a7a4a"
  };

  function renderAnalysis(card, q, answered) {
    if (answered) {
      showResult(q, correctSet.has(q.id), formatAnalysisAnswer(q), null);
      return;
    }

    const ui = el("div", "analysis-ui");
    card.appendChild(ui);

    const state = {
      checked: false,
      result: null,
      cuts: {},
      currentLayer: 1,
      symbols: q.tokens ? q.tokens.map(() => null) : [],
      pattern: "",
      selected: null,
      activeSymbol: null,
      boxes: [],
      anchor: null,
      boxError: "",
      cutByBox: new Map()
    };
    if (q.analysisType === "phrase_hierarchy") {
      state.boxes = [{ start: 0, end: q.items.length - 1, relation: "" }];
    }

    function draw() {
      ui.innerHTML = "";
      ui.appendChild(el("div", "an-title", "分析题 · " + (ANALYSIS_LABEL[q.analysisType] || "")));
      if (q.analysisType === "phrase_hierarchy") drawHierarchy(ui, q, state, draw);
      else if (q.analysisType === "sentence_constituent") drawSentence(ui, q, state, draw);
      else drawComplex(ui, q, state, draw);

      const actions = el("div", "actions an-actions");
      if (!state.checked) {
        const submit = el("button", "btn primary", "提交批改");
        submit.addEventListener("click", () => {
          if (q.analysisType === "phrase_hierarchy") {
            const conv = hierarchyCuts(q, state.boxes);
            if (conv.error) {
              state.boxError = conv.error;
              draw();
              return;
            }
            state.cuts = {};
            conv.cuts.forEach((cut) => { state.cuts[cut.gap] = cut; });
            state.cutByBox = conv.cutByBox;
            state.boxError = "";
          }
          state.result = gradeAnalysis(q, state);
          state.checked = true;
          gradeAuto(q, state.result.correct);
          draw();
          appendAnalysis(card, q);
        });
        actions.appendChild(submit);

        const clear = el("button", "btn", "清空");
        clear.addEventListener("click", () => {
          state.cuts = {};
          state.symbols = q.tokens ? q.tokens.map(() => null) : [];
          state.pattern = "";
          state.selected = null;
          state.activeSymbol = null;
          state.currentLayer = 1;
          state.boxes = q.analysisType === "phrase_hierarchy"
            ? [{ start: 0, end: q.items.length - 1, relation: "" }]
            : [];
          state.anchor = null;
          state.boxError = "";
          state.cutByBox = new Map();
          draw();
        });
        actions.appendChild(clear);
      } else {
        actions.appendChild(el("span", "an-done", "已提交，可切换到下一题继续。"));
      }
      ui.appendChild(actions);

      if (state.result) {
        const fb = el("div", "an-feedback " + (state.result.correct ? "ok" : "bad"));
        fb.appendChild(el("b", "", state.result.correct ? "全部正确" : "还需调整"));
        fb.appendChild(document.createTextNode(" " + state.result.summary));
        ui.appendChild(fb);
      }
    }

    draw();
  }

  function boxSpanText(q, box) {
    return q.items.slice(box.start, box.end + 1).join("");
  }

  function boxContains(outer, inner) {
    return outer.start <= inner.start && outer.end >= inner.end &&
      !(outer.start === inner.start && outer.end === inner.end);
  }

  function boxOverlaps(a, b) {
    return a.start <= b.end && b.start <= a.end;
  }

  function boxDepth(box, boxes) {
    let depth = 1;
    boxes.forEach((other) => {
      if (other !== box && boxContains(other, box)) depth++;
    });
    return depth;
  }

  function hierarchyCuts(q, boxes) {
    const n = q.items.length;
    if (!boxes.some((b) => b.start === 0 && b.end === n - 1)) {
      return { error: "请保留最外层的整句框。" };
    }

    const seen = new Set();
    for (const box of boxes) {
      const key = box.start + ":" + box.end;
      if (seen.has(key)) return { error: "有重复的框，请删掉其中一个。" };
      seen.add(key);
    }

    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        if (boxOverlaps(a, b) && !boxContains(a, b) && !boxContains(b, a)) {
          return { error: "框与框不能交叉，只能层层包含或彼此分开。" };
        }
      }
    }

    const cuts = [];
    const cutByBox = new Map();
    for (const box of boxes) {
      if (box.start >= box.end) return { error: "框至少要包住两个词。" };
      const inside = boxes.filter((o) => o !== box && o.start >= box.start && o.end <= box.end);
      const immediate = inside.filter((o) => !inside.some((m) =>
        m !== o && m.start <= o.start && m.end >= o.end &&
        !(m.start === o.start && m.end === o.end)
      ));
      immediate.sort((a, b) => a.start - b.start);

      const groups = [];
      let cursor = box.start;
      for (const child of immediate) {
        for (let t = cursor; t < child.start; t++) {
          groups.push({ start: t, end: t, box: null });
        }
        groups.push({ start: child.start, end: child.end, box: child });
        cursor = child.end + 1;
      }
      for (let t = cursor; t <= box.end; t++) {
        groups.push({ start: t, end: t, box: null });
      }

      if (groups.length !== 2) {
        return { error: "框「" + boxSpanText(q, box) + "」里需要正好两组成分，当前是 " + groups.length + " 组；请把每层都框出来。" };
      }
      const [left, right] = groups;
      if (left.end < left.start || right.end < right.start) {
        return { error: "框「" + boxSpanText(q, box) + "」的切分不完整。" };
      }
      if (!left.box && left.start !== left.end) {
        return { error: "「" + boxSpanText(q, box) + "」左边还有连续词没有画框。" };
      }
      if (!right.box && right.start !== right.end) {
        return { error: "「" + boxSpanText(q, box) + "」右边还有连续词没有画框。" };
      }
      if (!box.relation) {
        return { error: "请给框「" + boxSpanText(q, box) + "」选择结构关系。" };
      }
      if (left.end + 1 !== right.start) {
        return { error: "框「" + boxSpanText(q, box) + "」的左右两组没有相邻。" };
      }
      const gap = left.end + 1;
      if (cuts.some((c) => c.gap === gap)) {
        return { error: "有两个框落在同一个切分点上。" };
      }
      const cut = { gap, level: boxDepth(box, boxes), relation: box.relation };
      cuts.push(cut);
      cutByBox.set(box, cut);
    }

    cuts.sort((a, b) => a.gap - b.gap);
    if (cuts.length !== n - 1) {
      return { error: "还有层次没有画完：需要 " + (n - 1) + " 个内部框，当前只有 " + cuts.length + " 个。" };
    }
    return { cuts, cutByBox };
  }

  function drawHierarchy(ui, q, state, draw) {
    ui.appendChild(el("div", "an-hint", "像在纸上画框：点第一个词，再点最后一个词，框住一个成分。整句框已自动保留；外层为第 1 层，向内递增；每个框选好结构关系后提交。"));

    const stage = el("div", "an-box-stage");
    const row = el("div", "an-tokens");
    const tokenEls = [];
    q.items.forEach((item, i) => {
      const token = el("button", "an-token" + (state.anchor === i ? " anchor" : ""), item);
      token.type = "button";
      token.disabled = state.checked;
      token.addEventListener("click", () => {
        if (state.checked) return;
        if (state.anchor === null) {
          state.anchor = i;
          state.boxError = "";
          draw();
          return;
        }
        if (state.anchor === i) {
          state.anchor = null;
          draw();
          return;
        }
        const start = Math.min(state.anchor, i);
        const end = Math.max(state.anchor, i);
        if (state.boxes.some((b) => b.start === start && b.end === end)) {
          state.boxError = "这个框已经画过了。";
        } else {
          const candidate = { start, end, relation: "" };
          const crossing = state.boxes.some((b) =>
            boxOverlaps(b, candidate) && !boxContains(b, candidate) && !boxContains(candidate, b)
          );
          if (crossing) {
            state.boxError = "框不能交叉；先画外层，或把内层画在已经框好的部分里。";
          } else {
            state.boxes.push(candidate);
            state.boxError = "";
          }
        }
        state.anchor = null;
        draw();
      });
      row.appendChild(token);
      tokenEls.push(token);
    });
    stage.appendChild(row);
    ui.appendChild(stage);

    const maxDepth = Math.max(1, ...state.boxes.map((b) => boxDepth(b, state.boxes)));
    stage.style.paddingTop = (12 + (maxDepth - 1) * 8) + "px";
    stage.style.paddingBottom = (12 + (maxDepth - 1) * 8) + "px";

    const colors = ["#b4552d", "#2f6b5f", "#8a6d1f", "#5a5a8a", "#8a3f5f"];
    const sorted = state.boxes.slice().sort((a, b) =>
      boxDepth(a, state.boxes) - boxDepth(b, state.boxes) || a.start - b.start || b.end - a.end
    );
    sorted.forEach((box) => {
      const depth = boxDepth(box, state.boxes);
      const startEl = tokenEls[box.start], endEl = tokenEls[box.end];
      if (!startEl || !endEl) return;
      const frame = el("div", "an-box-frame");
      frame.style.left = startEl.offsetLeft + "px";
      frame.style.width = (endEl.offsetLeft + endEl.offsetWidth - startEl.offsetLeft) + "px";
      frame.style.top = (4 + (depth - 1) * 8) + "px";
      frame.style.bottom = (4 + (depth - 1) * 8) + "px";
      frame.style.borderColor = colors[(depth - 1) % colors.length];
      if (state.result) {
        const cut = state.cutByBox.get(box);
        if (cut) {
          const mark = state.result.marks[cut.gap];
          if (mark === true) frame.classList.add("ok");
          else if (mark === false) frame.classList.add("bad");
        }
      }
      stage.appendChild(frame);
    });

    const list = el("div", "an-box-list");
    if (state.boxError) list.appendChild(el("div", "an-box-error", state.boxError));
    list.appendChild(el("div", "an-box-count", "已画 " + state.boxes.length + " 个框；整句框已自动保留。"));

    sorted.forEach((box) => {
      const depth = boxDepth(box, state.boxes);
      const row = el("div", "an-box-row");
      const badge = el("span", "an-box-badge", "第 " + depth + " 层");
      badge.style.color = colors[(depth - 1) % colors.length];
      row.appendChild(badge);
      row.appendChild(el("span", "an-box-span", boxSpanText(q, box)));

      const rel = document.createElement("select");
      rel.className = "an-select an-box-rel";
      rel.disabled = state.checked;
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = "选择关系";
      rel.appendChild(blank);
      q.relations.forEach((relation) => {
        const option = document.createElement("option");
        option.value = relation;
        option.textContent = relation;
        rel.appendChild(option);
      });
      rel.value = box.relation;
      rel.addEventListener("change", () => {
        box.relation = rel.value;
        state.boxError = "";
      });
      row.appendChild(rel);

      if (!(box.start === 0 && box.end === q.items.length - 1)) {
        const del = el("button", "an-box-del", "删除");
        del.type = "button";
        del.disabled = state.checked;
        del.addEventListener("click", () => {
          state.boxes = state.boxes.filter((b) => b !== box);
          state.boxError = "";
          draw();
        });
        row.appendChild(del);
      }
      list.appendChild(row);
    });
    ui.appendChild(list);
  }

  function drawSentence(ui, q, state, draw) {
    ui.appendChild(el("div", "an-hint", "点句中的一个词，再点成分符号；标完一个会自动跳到下一个词。最后选择句型。"));

    const grid = el("div", "an-sentence");
    q.tokens.forEach((token, i) => {
      const btn = el("button", "an-word" + (state.selected === i ? " selected" : ""));
      btn.type = "button";
      btn.disabled = state.checked;
      const code = state.symbols[i];
      const sym = code ? SYMBOLS[code] : null;
      if (sym) {
        btn.classList.add("has-sym");
        btn.style.setProperty("--sym-color", SYMBOL_COLORS[code] || "var(--cinnabar)");
      }
      btn.appendChild(el("span", "an-word-text", token));
      if (sym) {
        const mark = el("span", "an-word-mark", sym.mark);
        mark.title = sym.label;
        btn.appendChild(mark);
        btn.setAttribute("aria-label", token + "，" + sym.label);
      }
      if (state.result) {
        const mark = state.result.marks[i];
        if (mark === true) btn.classList.add("ok");
        else if (mark === false) btn.classList.add("bad");
      }
      btn.addEventListener("click", () => {
        if (state.checked) return;
        state.selected = i;
        draw();
      });
      grid.appendChild(btn);
    });
    ui.appendChild(grid);

    if (state.selected !== null) {
      const panel = el("div", "an-sym-panel");
      panel.appendChild(el("div", "an-sym-title", "为「" + q.tokens[state.selected] + "」选择成分"));
      const palette = el("div", "an-sym-grid");
      Object.entries(SYMBOLS).forEach(([code, meta]) => {
        const btn = el("button", "an-sym-btn" + (state.symbols[state.selected] === code ? " active" : ""));
        btn.type = "button";
        btn.disabled = state.checked;
        btn.style.setProperty("--sym-color", SYMBOL_COLORS[code] || "var(--cinnabar)");
        btn.appendChild(el("span", "an-sym-mark", meta.mark));
        btn.appendChild(el("span", "an-sym-name", meta.label));
        btn.addEventListener("click", () => {
          if (state.checked) return;
          state.symbols[state.selected] = code;
          state.selected = state.selected + 1 < q.tokens.length ? state.selected + 1 : null;
          draw();
        });
        palette.appendChild(btn);
      });
      panel.appendChild(palette);

      const tools = el("div", "an-sym-tools");
      const clearOne = el("button", "an-sym-mini", "清除本词");
      clearOne.type = "button";
      clearOne.disabled = state.checked;
      clearOne.addEventListener("click", () => {
        state.symbols[state.selected] = null;
        draw();
      });
      tools.appendChild(clearOne);
      const clearAll = el("button", "an-sym-mini", "清除全部");
      clearAll.type = "button";
      clearAll.disabled = state.checked;
      clearAll.addEventListener("click", () => {
        state.symbols = q.tokens.map(() => null);
        state.selected = null;
        draw();
      });
      tools.appendChild(clearAll);
      panel.appendChild(tools);
      ui.appendChild(panel);
    } else {
      const legend = el("div", "an-sym-legend");
      Object.entries(SYMBOLS).forEach(([code, meta]) => {
        const item = el("span", "an-sym-legend-item");
        item.style.setProperty("--sym-color", SYMBOL_COLORS[code] || "var(--cinnabar)");
        item.appendChild(el("b", "", meta.mark));
        item.appendChild(document.createTextNode(meta.label));
        legend.appendChild(item);
      });
      ui.appendChild(legend);
    }

    const pWrap = el("div", "an-pattern");
    pWrap.appendChild(el("span", "an-label", "句型"));
    const psel = document.createElement("select");
    psel.className = "an-select an-pattern-select";
    psel.disabled = state.checked;
    const ph = document.createElement("option");
    ph.value = ""; ph.textContent = "请选择句型";
    psel.appendChild(ph);
    q.patterns.forEach((p) => {
      const o = document.createElement("option");
      o.value = p; o.textContent = p;
      psel.appendChild(o);
    });
    psel.value = state.pattern;
    psel.addEventListener("change", () => { state.pattern = psel.value; });
    pWrap.appendChild(psel);
    ui.appendChild(pWrap);
  }

  function levelSign(level) {
    if (level <= 1) return "|";
    if (level === 2) return "‖";
    if (level === 3) return "‖|";
    return "‖‖";
  }

  function drawComplex(ui, q, state, draw) {
    ui.appendChild(el("div", "an-hint", "在相邻分句之间选择层次和逻辑关系；同一层可以有多个切分点。"));

    const row = el("div", "an-clause-row");
    q.clauses.forEach((clause, i) => {
      row.appendChild(el("div", "an-clause", clause));
      if (i < q.clauses.length - 1) {
        const gap = i + 1;
        const cut = state.cuts[gap] || { level: 1, relation: "" };
        const box = el("div", "an-gap-box");
        if (state.result) {
          const mark = state.result.marks[gap];
          if (mark === true) box.classList.add("ok");
          else if (mark === false) box.classList.add("bad");
        }
        const sign = el("div", "an-gap-sign", levelSign(cut.level));
        box.appendChild(sign);

        const lvl = document.createElement("select");
        lvl.className = "an-select";
        lvl.disabled = state.checked;
        for (let l = 1; l <= q.maxLevel; l++) {
          const o = document.createElement("option");
          o.value = String(l); o.textContent = "第 " + l + " 层";
          lvl.appendChild(o);
        }
        lvl.value = String(cut.level);
        lvl.addEventListener("change", () => {
          const item = state.cuts[gap] || (state.cuts[gap] = { level: 1, relation: "" });
          item.level = Number(lvl.value);
          sign.textContent = levelSign(item.level);
        });
        box.appendChild(lvl);

        const rel = document.createElement("select");
        rel.className = "an-select";
        rel.disabled = state.checked;
        const ph = document.createElement("option");
        ph.value = ""; ph.textContent = "关系";
        rel.appendChild(ph);
        q.relations.forEach((r) => {
          const o = document.createElement("option");
          o.value = r; o.textContent = r;
          rel.appendChild(o);
        });
        rel.value = cut.relation;
        rel.addEventListener("change", () => {
          const item = state.cuts[gap] || (state.cuts[gap] = { level: 1, relation: "" });
          item.relation = rel.value;
        });
        box.appendChild(rel);
        row.appendChild(box);
      }
    });
    ui.appendChild(row);
  }

  function gradeAnalysis(q, state) {
    if (q.analysisType === "sentence_constituent") {
      const marks = q.answer.symbols.map((sym, i) => state.symbols[i] === sym);
      const ok = marks.filter(Boolean).length;
      const patternOk = state.pattern === q.answer.pattern;
      return {
        correct: ok === q.tokens.length && patternOk,
        marks,
        summary: "成分 " + ok + "/" + q.tokens.length + " 正确；句型" + (patternOk ? "正确" : "不正确")
      };
    }

    const marks = {};
    let ok = 0;
    let extra = 0;
    q.answer.cuts.forEach((cut) => {
      const got = state.cuts[cut.gap];
      const good = !!got && got.level === cut.level && got.relation === cut.relation;
      marks[cut.gap] = good;
      if (good) ok++;
    });
    Object.keys(state.cuts).forEach((key) => {
      if (!q.answer.cuts.some((cut) => String(cut.gap) === String(key))) {
        marks[key] = false;
        extra++;
      }
    });
    const total = q.answer.cuts.length;
    return {
      correct: ok === total && extra === 0,
      marks,
      summary: "层次点 " + ok + "/" + total + " 正确" + (extra ? "；多标 " + extra + " 处" : "")
    };
  }

  function formatAnalysisAnswer(q) {
    if (q.analysisType === "sentence_constituent") {
      const parts = q.tokens.map((t, i) => {
        const sym = q.answer.symbols[i] ? SYMBOLS[q.answer.symbols[i]] : null;
        return t + (sym ? "（" + sym.label + "）" : "（无成分）");
      });
      return "成分：" + parts.join("；") + "　·　句型：" + q.answer.pattern;
    }
    return q.answer.cuts
      .slice()
      .sort((a, b) => a.gap - b.gap)
      .map((c) => "切分点 " + c.gap + "：第 " + c.level + " 层 · " + c.relation)
      .join("；");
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
    if (!q.analysis) return;
    const an = el("div", "analysis", "");
    an.appendChild(el("b", "", "解析"));
    an.appendChild(document.createTextNode(" " + q.analysis));
    card.appendChild(an);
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
