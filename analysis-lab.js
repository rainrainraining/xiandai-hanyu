/* 分析题交互实验室：短语层次 / 句子成分与句型 / 多重复句
 * 纯静态样题，不读取 theme bank；用于确认交互后再迁入 quiz.js。
 */
(function () {
  "use strict";

  const RELATIONS_PHRASE = ["主谓", "动宾", "定中", "状中", "中补", "联合", "连谓", "兼语", "同位", "介宾", "的字", "数量", "方位"];
  const RELATIONS_COMPLEX = ["并列", "顺承", "解说", "选择", "递进", "转折", "条件", "假设", "因果", "目的"];
  const PATTERNS = [
    "主谓句 · 动词谓语句",
    "主谓句 · 形容词谓语句",
    "主谓句 · 名词谓语句",
    "主谓句 · 主谓谓语句",
    "非主谓句 · 名词性",
    "非主谓句 · 动词性",
    "非主谓句 · 形容词性"
  ];

  const SYMBOLS = [
    { code: "subject", label: "主语", mark: "＝" },
    { code: "predicate", label: "谓语", mark: "—" },
    { code: "object", label: "宾语", mark: "～" },
    { code: "attributive", label: "定语", mark: "（ ）" },
    { code: "adverbial", label: "状语", mark: "［ ］" },
    { code: "complement", label: "补语", mark: "〈 〉" },
    { code: "head", label: "中心语", mark: "·" },
    { code: "independent", label: "独立语", mark: "△" }
  ];

  const DATA = {
    hierarchy: [
      {
        id: "c4-a01",
        section: "短语 · 层次分析",
        kp: "层次分析法",
        difficulty: 3,
        question: "用层次分析法分析短语“矿山建设者的摇篮”。",
        items: ["矿山", "建设者", "的", "摇篮"],
        maxLevel: 2,
        relations: RELATIONS_PHRASE,
        answer: {
          cuts: [
            { gap: 3, level: 1, relation: "定中" },
            { gap: 1, level: 2, relation: "定中" }
          ]
        },
        analysis: "第一层在“的”后切开：矿山建设者的｜摇篮，定中关系；第二层再切：矿山｜建设者，定中关系。"
      },
      {
        id: "c4-a02",
        section: "短语 · 层次分析",
        kp: "层次分析法",
        difficulty: 4,
        question: "用层次分析法分析短语“努力建设美丽的新校园”（“美丽的”作一个整体）。",
        items: ["努力", "建设", "美丽", "的", "新", "校园"],
        maxLevel: 4,
        relations: RELATIONS_PHRASE,
        answer: {
          cuts: [
            { gap: 1, level: 1, relation: "状中" },
            { gap: 2, level: 2, relation: "动宾" },
            { gap: 4, level: 3, relation: "定中" },
            { gap: 5, level: 4, relation: "定中" }
          ]
        },
        analysis: "努力｜建设美丽的新校园（状中）；建设｜美丽的新校园（动宾）；美丽的｜新校园（定中）；新｜校园（定中）。"
      }
    ],
    sentence: [
      {
        id: "c4-a11",
        section: "单句 · 句子成分",
        kp: "句子成分",
        difficulty: 2,
        question: "分析下面句子的成分，并指出句型：我们班的同学都喜欢新来的老师。",
        tokens: ["我们班的", "同学", "都", "喜欢", "新来的", "老师"],
        patterns: PATTERNS,
        answer: {
          symbols: ["attributive", "subject", "adverbial", "predicate", "attributive", "object"],
          pattern: "主谓句 · 动词谓语句"
        },
        analysis: "“我们班的”作定语，“同学”是主语；“都”作状语，“喜欢”是谓语；“新来的”作定语，“老师”是宾语。"
      },
      {
        id: "c4-a12",
        section: "单句 · 句子成分",
        kp: "句子成分",
        difficulty: 2,
        question: "分析下面句子的成分，并指出句型：他昨天在图书馆认真地看那本书。",
        tokens: ["他", "昨天", "在图书馆", "认真地", "看", "那本书"],
        patterns: PATTERNS,
        answer: {
          symbols: ["subject", "adverbial", "adverbial", "adverbial", "predicate", "object"],
          pattern: "主谓句 · 动词谓语句"
        },
        analysis: "“他”是主语；“昨天”“在图书馆”“认真地”作状语；“看”是谓语；“那本书”是宾语。"
      }
    ],
    complex: [
      {
        id: "c4-a21",
        section: "复句 · 多重复句",
        kp: "多重复句",
        difficulty: 3,
        question: "分析下面多重复句的层次和关系：他虽然没有很用力，可是因为铁烧得过了火，火星溅得特别多。",
        clauses: ["他虽然没有很用力", "可是因为铁烧得过了火", "火星溅得特别多"],
        maxLevel: 2,
        relations: RELATIONS_COMPLEX,
        answer: {
          cuts: [
            { gap: 1, level: 1, relation: "转折" },
            { gap: 2, level: 2, relation: "因果" }
          ]
        },
        analysis: "第一层在“可是”前，前后是转折关系；第二层在“因为”后，后两个分句是因果关系。"
      },
      {
        id: "c4-a22",
        section: "复句 · 多重复句",
        kp: "多重复句",
        difficulty: 4,
        question: "分析下面多重复句的层次和关系：没有知识，工人就无法做好工作；有了知识，工人才能更好地完成任务。",
        clauses: ["没有知识", "工人就无法做好工作", "有了知识", "工人才能更好地完成任务"],
        maxLevel: 2,
        relations: RELATIONS_COMPLEX,
        answer: {
          cuts: [
            { gap: 1, level: 2, relation: "假设" },
            { gap: 2, level: 1, relation: "并列" },
            { gap: 3, level: 2, relation: "条件" }
          ]
        },
        analysis: "第一层在分号处，前后两个复句是并列关系；第二层分别在两个复句内部：前为假设，后为条件。"
      },
      {
        id: "c4-a23",
        section: "复句 · 多重复句",
        kp: "多重复句",
        difficulty: 3,
        question: "分析下面多重复句的层次和关系：虽然下着雨，但是同学们没有一个人迟到，而且大家都很认真地参加了活动。",
        clauses: ["虽然下着雨", "但是同学们没有一个人迟到", "而且大家都很认真地参加了活动"],
        maxLevel: 2,
        relations: RELATIONS_COMPLEX,
        answer: {
          cuts: [
            { gap: 1, level: 1, relation: "转折" },
            { gap: 2, level: 2, relation: "递进" }
          ]
        },
        analysis: "第一层在“但是”前，是转折关系；第二层在“而且”前，后两个分句是递进关系。"
      }
    ]
  };

  const MODE_LABEL = {
    hierarchy: "短语层次",
    sentence: "句子成分与句型",
    complex: "多重复句"
  };

  const state = {
    mode: "hierarchy",
    index: { hierarchy: 0, sentence: 0, complex: 0 },
    checked: false,
    result: null,
    cuts: {},
    symbols: [],
    pattern: "",
    activeSymbol: null,
    selectedToken: null,
    currentLayer: 1
  };

  const $ = (id) => document.getElementById(id);
  const ws = () => $("workspace");

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function list() { return DATA[state.mode]; }
  function current() { return list()[state.index[state.mode]]; }

  function symbolInfo(code) {
    return SYMBOLS.find((s) => s.code === code) || null;
  }

  function symbolLabel(code) {
    const s = symbolInfo(code);
    return s ? s.label : "未标";
  }

  function symbolMark(code) {
    const s = symbolInfo(code);
    return s ? s.label + " " + s.mark : "";
  }

  function resetAnswer() {
    const q = current();
    state.checked = false;
    state.result = null;
    state.cuts = {};
    state.symbols = q.tokens ? new Array(q.tokens.length).fill(null) : [];
    state.pattern = "";
    state.activeSymbol = null;
    state.selectedToken = null;
    state.currentLayer = 1;
    const fb = $("feedback");
    fb.className = "feedback";
    fb.innerHTML = "";
  }

  function render() {
    const q = current();
    $("qmeta").textContent = `${MODE_LABEL[state.mode]} · ${q.section} · 难度 ${"★".repeat(q.difficulty)}${"☆".repeat(5 - q.difficulty)}`;
    $("qprogress").textContent = `${state.index[state.mode] + 1} / ${list().length}`;
    $("qtext").textContent = q.question;
    $("qhint").textContent = hintFor(q);
    $("answerBody").innerHTML = answerHtml(q);
    $("answerDetails").open = false;
    $("checkBtn").disabled = state.checked;
    renderGuide();

    const box = ws();
    box.innerHTML = "";
    if (state.mode === "hierarchy") renderHierarchy(q, box);
    else if (state.mode === "sentence") renderSentence(q, box);
    else renderComplex(q, box);

    if (state.checked) {
      box.querySelectorAll("button, select").forEach((n) => { n.disabled = true; });
    }
  }

  function hintFor(q) {
    if (state.mode === "hierarchy") return "先选“当前层”，再点词与词之间的虚线切分；切开后选结构关系。同一层可切多处。";
    if (state.mode === "sentence") return "先点一个词，再点上方符号；也可先选符号再点词。最后选句型。";
    return "在每个分句之间选层次和逻辑关系；同一层可并列多条。";
  }

  function renderGuide() {
    const g = $("guide");
    g.innerHTML = "";
    if (state.mode === "hierarchy") {
      g.appendChild(el("h3", "", "层次分析怎么点"));
      g.appendChild(el("p", "", "① 选当前层；② 点词间虚线切开；③ 在切分点旁选关系；④ 每层重复。"));
      g.appendChild(el("p", "", "第一层切整个短语，第二层只在已切出的块内继续。下方灰框是逐层预览。"));
      g.appendChild(el("div", "legend", ""));
      ["主谓", "动宾", "定中", "状中", "中补", "联合", "连谓", "兼语"].forEach((r) => {
        const s = el("span", "", "");
        s.appendChild(el("b", "", r));
        g.lastChild.appendChild(s);
      });
    } else if (state.mode === "sentence") {
      g.appendChild(el("h3", "", "成分符号"));
      const legend = el("div", "legend", "");
      SYMBOLS.forEach((s) => {
        const span = el("span", "", "");
        span.appendChild(el("b", "", s.mark));
        span.appendChild(document.createTextNode(" " + s.label));
        legend.appendChild(span);
      });
      g.appendChild(legend);
      g.appendChild(el("p", "", "先点词再点符号；点“清除”后点词可去掉标记。句型在句子下方选择。"));
    } else {
      g.appendChild(el("h3", "", "复句关系"));
      g.appendChild(el("p", "", "分句之间先选层次（1 为外层），再选关系；同层可有多个切分点。"));
      g.appendChild(el("div", "legend", ""));
      RELATIONS_COMPLEX.forEach((r) => {
        const s = el("span", "", "");
        s.appendChild(el("b", "", r));
        g.lastChild.appendChild(s);
      });
    }
  }

  function renderHierarchy(q, box) {
    const bar = el("div", "toolbar", "");
    bar.appendChild(el("span", "tool-label", "当前层"));
    for (let l = 1; l <= q.maxLevel; l++) {
      const b = el("button", "layer-btn" + (state.currentLayer === l ? " active" : ""), "第 " + l + " 层");
      b.addEventListener("click", () => { state.currentLayer = l; render(); });
      bar.appendChild(b);
    }
    box.appendChild(bar);

    const line = el("div", "phrase-line", "");
    q.items.forEach((item, i) => {
      line.appendChild(el("span", "tok", item));
      if (i < q.items.length - 1) {
        const gap = i + 1;
        const cut = state.cuts[gap];
        const mark = state.result && state.result.kind === "hierarchy" ? state.result.map[gap] : undefined;
        const b = el("button", "gap-btn" + (cut ? " cut" : "") + (mark === true ? " ok" : mark === false ? " bad" : ""), cut ? "│" : "＋");
        b.type = "button";
        b.setAttribute("aria-label", cut ? "取消第 " + gap + " 处切分" : "在第 " + gap + " 处切分");
        b.title = cut ? "第" + cut.level + "层 · " + cut.relation + "（再点取消）" : "在此切分";
        b.addEventListener("click", () => {
          if (state.checked) return;
          if (state.cuts[gap]) delete state.cuts[gap];
          else state.cuts[gap] = { level: state.currentLayer, relation: q.relations[0] };
          render();
        });
        line.appendChild(b);
      }
    });
    box.appendChild(line);

    const cutList = el("div", "cut-list", "");
    const gaps = Object.keys(state.cuts).map(Number).sort((a, b) => a - b);
    if (!gaps.length) cutList.appendChild(el("span", "muted", "尚未切分"));
    gaps.forEach((gap) => {
      const cut = state.cuts[gap];
      const editor = el("div", "cut-editor", "");
      editor.appendChild(el("span", "", "切分点 " + gap));
      const lvl = document.createElement("select");
      for (let l = 1; l <= q.maxLevel; l++) {
        const o = document.createElement("option");
        o.value = String(l); o.textContent = "第 " + l + " 层";
        lvl.appendChild(o);
      }
      lvl.value = String(cut.level);
      lvl.addEventListener("change", () => { cut.level = Number(lvl.value); render(); });
      editor.appendChild(lvl);
      const rel = document.createElement("select");
      q.relations.forEach((r) => {
        const o = document.createElement("option");
        o.value = r; o.textContent = r;
        rel.appendChild(o);
      });
      rel.value = cut.relation;
      rel.addEventListener("change", () => { cut.relation = rel.value; render(); });
      editor.appendChild(rel);
      cutList.appendChild(editor);
    });
    box.appendChild(cutList);

    const preview = el("div", "layer-preview", "");
    for (let l = 1; l <= q.maxLevel; l++) {
      const row = el("div", "layer-row", "");
      row.appendChild(el("div", "layer-tag", "第" + l + "层"));
      const segs = el("div", "segments", "");
      const boundaries = [0];
      Object.keys(state.cuts).map(Number)
        .filter((g) => state.cuts[g].level <= l)
        .sort((a, b) => a - b)
        .forEach((g) => { if (g > boundaries[boundaries.length - 1] && g < q.items.length) boundaries.push(g); });
      boundaries.push(q.items.length);
      for (let i = 0; i < boundaries.length - 1; i++) {
        const start = boundaries[i], end = boundaries[i + 1];
        if (end <= start) continue;
        const seg = el("div", "segment", q.items.slice(start, end).join(""));
        seg.style.flexGrow = String(Math.max(1, end - start));
        segs.appendChild(seg);
        if (end < q.items.length) {
          const cut = state.cuts[end];
          if (cut && cut.level === l) segs.appendChild(el("span", "rel", cut.relation));
          else segs.appendChild(el("span", "rel muted", "·"));
        }
      }
      row.appendChild(segs);
      preview.appendChild(row);
    }
    box.appendChild(preview);
  }

  function renderSentence(q, box) {
    const palette = el("div", "toolbar", "");
    palette.appendChild(el("span", "tool-label", "符号"));
    SYMBOLS.forEach((s) => {
      const b = el("button", "sym-btn" + (state.activeSymbol === s.code ? " active" : ""), s.mark + " " + s.label);
      b.title = "选中后点词，或先点词再点此符号";
      b.addEventListener("click", () => {
        if (state.checked) return;
        state.activeSymbol = s.code;
        if (state.selectedToken !== null) state.symbols[state.selectedToken] = s.code;
        render();
      });
      palette.appendChild(b);
    });
    const clear = el("button", "sym-btn" + (state.activeSymbol === "__clear__" ? " active" : ""), "清除");
    clear.addEventListener("click", () => {
      if (state.checked) return;
      state.activeSymbol = "__clear__";
      if (state.selectedToken !== null) state.symbols[state.selectedToken] = null;
      render();
    });
    palette.appendChild(clear);
    box.appendChild(palette);

    const grid = el("div", "sentence-grid", "");
    q.tokens.forEach((t, i) => {
      const mark = state.result && state.result.kind === "sentence" ? state.result.map[i] : undefined;
      const b = el("button", "tok" + (state.selectedToken === i ? " selected" : "") + (mark === true ? " ok" : mark === false ? " bad" : ""), t);
      b.appendChild(el("span", "tok-mark", symbolMark(state.symbols[i])));
      b.addEventListener("click", () => {
        if (state.checked) return;
        state.selectedToken = i;
        if (state.activeSymbol === "__clear__") state.symbols[i] = null;
        else if (state.activeSymbol) state.symbols[i] = state.activeSymbol;
        render();
      });
      grid.appendChild(b);
    });
    box.appendChild(grid);

    const row = el("div", "pattern-row", "");
    row.appendChild(el("label", "", "句型"));
    const sel = document.createElement("select");
    sel.className = "multi";
    const ph = document.createElement("option");
    ph.value = ""; ph.textContent = "请选择句型";
    sel.appendChild(ph);
    q.patterns.forEach((p) => {
      const o = document.createElement("option");
      o.value = p; o.textContent = p;
      sel.appendChild(o);
    });
    sel.value = state.pattern;
    sel.addEventListener("change", () => { state.pattern = sel.value; });
    row.appendChild(sel);
    box.appendChild(row);
  }

  function renderComplex(q, box) {
    const row = el("div", "clause-row", "");
    q.clauses.forEach((clause, i) => {
      row.appendChild(el("div", "clause", clause));
      if (i < q.clauses.length - 1) {
        const gap = i + 1;
        const cut = state.cuts[gap];
        const mark = state.result && state.result.kind === "complex" ? state.result.map[gap] : undefined;
        const gapBox = el("div", "gap-box" + (mark === true ? " ok" : mark === false ? " bad" : ""), "");
        const bars = el("div", "bars", cut ? "|".repeat(cut.level) : "");
        gapBox.appendChild(bars);

        const lvl = document.createElement("select");
        const lvlPh = document.createElement("option");
        lvlPh.value = ""; lvlPh.textContent = "层次";
        lvl.appendChild(lvlPh);
        for (let l = 1; l <= q.maxLevel; l++) {
          const o = document.createElement("option");
          o.value = String(l); o.textContent = "第 " + l + " 层";
          lvl.appendChild(o);
        }
        lvl.value = cut ? String(cut.level) : "";
        lvl.addEventListener("change", () => {
          if (!lvl.value) { delete state.cuts[gap]; }
          else {
            const relValue = cut ? cut.relation : "";
            state.cuts[gap] = { level: Number(lvl.value), relation: relValue };
          }
          render();
        });
        gapBox.appendChild(lvl);

        const rel = document.createElement("select");
        const relPh = document.createElement("option");
        relPh.value = ""; relPh.textContent = "关系";
        rel.appendChild(relPh);
        q.relations.forEach((r) => {
          const o = document.createElement("option");
          o.value = r; o.textContent = r;
          rel.appendChild(o);
        });
        rel.value = cut ? cut.relation : "";
        rel.addEventListener("change", () => {
          if (!rel.value) {
            if (state.cuts[gap]) state.cuts[gap].relation = "";
          } else {
            const levelValue = cut ? cut.level : 1;
            state.cuts[gap] = { level: levelValue, relation: rel.value };
          }
          render();
        });
        gapBox.appendChild(rel);
        row.appendChild(gapBox);
      }
    });
    box.appendChild(row);
  }

  function checkHierarchy(q) {
    const expected = q.answer.cuts;
    const want = new Map(expected.map((c) => [c.gap, c]));
    const map = {};
    const lines = [];
    let correct = 0;
    const allGaps = [...new Set([...expected.map((c) => c.gap), ...Object.keys(state.cuts).map(Number)])].sort((a, b) => a - b);
    allGaps.forEach((gap) => {
      const w = want.get(gap);
      const g = state.cuts[gap];
      const ok = !!(w && g && w.level === g.level && w.relation === g.relation);
      map[gap] = ok;
      if (ok) correct++;
      if (!ok) {
        if (!w && g) lines.push("切分点 " + gap + " 多切了（应无切分）");
        else if (w && !g) lines.push("切分点 " + gap + " 漏切：应为第 " + w.level + " 层 · " + w.relation);
        else if (w && g) lines.push("切分点 " + gap + "：你标第 " + g.level + " 层 · " + (g.relation || "未选") + "；应为第 " + w.level + " 层 · " + w.relation);
      }
    });
    const extra = Object.keys(state.cuts).filter((g) => !want.has(Number(g))).length;
    return {
      kind: "hierarchy",
      map,
      all: correct === expected.length && extra === 0,
      summary: "切分点 " + correct + "/" + expected.length + " 正确" + (extra ? "，多切 " + extra + " 处" : ""),
      lines
    };
  }

  function checkSentence(q) {
    const map = {};
    const lines = [];
    let correct = 0;
    q.tokens.forEach((t, i) => {
      const w = q.answer.symbols[i];
      const g = state.symbols[i];
      const ok = w === g;
      map[i] = ok;
      if (ok) correct++;
      else lines.push("“" + t + "”：应为" + symbolLabel(w) + "，你标" + symbolLabel(g));
    });
    const patternOk = state.pattern === q.answer.pattern;
    if (!patternOk) lines.push("句型：应为“" + q.answer.pattern + "”，你选“" + (state.pattern || "未选") + "”");
    return {
      kind: "sentence",
      map,
      all: correct === q.tokens.length && patternOk,
      summary: "成分 " + correct + "/" + q.tokens.length + " 正确；句型" + (patternOk ? "正确" : "不正确"),
      lines,
      patternOk
    };
  }

  function checkComplex(q) {
    const expected = q.answer.cuts;
    const want = new Map(expected.map((c) => [c.gap, c]));
    const map = {};
    const lines = [];
    let correct = 0;
    const allGaps = [...new Set([...expected.map((c) => c.gap), ...Object.keys(state.cuts).map(Number)])].sort((a, b) => a - b);
    allGaps.forEach((gap) => {
      const w = want.get(gap);
      const g = state.cuts[gap];
      const ok = !!(w && g && w.level === g.level && w.relation === g.relation);
      map[gap] = ok;
      if (ok) correct++;
      if (!ok) {
        if (!w && g) lines.push("分句间第 " + gap + " 处多标了");
        else if (w && !g) lines.push("分句间第 " + gap + " 处漏标：应为第 " + w.level + " 层 · " + w.relation);
        else if (w && g) lines.push("分句间第 " + gap + " 处：你标第 " + g.level + " 层 · " + (g.relation || "未选") + "；应为第 " + w.level + " 层 · " + w.relation);
      }
    });
    const extra = Object.keys(state.cuts).filter((g) => !want.has(Number(g))).length;
    return {
      kind: "complex",
      map,
      all: correct === expected.length && extra === 0,
      summary: "层次点 " + correct + "/" + expected.length + " 正确" + (extra ? "，多标 " + extra + " 处" : ""),
      lines
    };
  }

  function handleCheck() {
    if (state.checked) return;
    const q = current();
    let result;
    if (state.mode === "hierarchy") result = checkHierarchy(q);
    else if (state.mode === "sentence") result = checkSentence(q);
    else result = checkComplex(q);
    state.checked = true;
    state.result = result;
    render();
    $("answerDetails").open = true;
    const fb = $("feedback");
    fb.className = "feedback show " + (result.all ? "ok" : "bad");
    fb.innerHTML = "";
    fb.appendChild(el("b", "", result.all ? "全部正确" : "还需调整"));
    fb.appendChild(el("div", "line", result.summary));
    result.lines.slice(0, 8).forEach((line) => fb.appendChild(el("div", "line", line)));
    if (result.lines.length > 8) fb.appendChild(el("div", "line", "……还有 " + (result.lines.length - 8) + " 处"));
  }

  function answerHtml(q) {
    if (state.mode === "hierarchy") {
      const cuts = [...q.answer.cuts].sort((a, b) => a.level - b.level || a.gap - b.gap);
      return cuts.map((c) => {
        const left = q.items.slice(0, c.gap).join("");
        const right = q.items.slice(c.gap).join("");
        return "<div>第 " + c.level + " 层：<code>" + left + " ｜ " + right + "</code> · " + c.relation + "</div>";
      }).join("") + "<div class='muted'>" + (q.analysis || "") + "</div>";
    }
    if (state.mode === "sentence") {
      const marks = q.tokens.map((t, i) => {
        const s = symbolInfo(q.answer.symbols[i]);
        return "<code>" + t + (s ? "（" + s.label + " " + s.mark + "）" : "") + "</code>";
      }).join("　");
      return "<div>" + marks + "</div><div>句型：<code>" + q.answer.pattern + "</code></div><div class='muted'>" + (q.analysis || "") + "</div>";
    }
    const cuts = [...q.answer.cuts].sort((a, b) => a.level - b.level || a.gap - b.gap);
    return cuts.map((c) => {
      return "<div>第 " + c.level + " 层：分句 " + c.gap + " 与 " + (c.gap + 1) + " 之间 · <code>" + c.relation + "</code></div>";
    }).join("") + "<div class='muted'>" + (q.analysis || "") + "</div>";
  }

  function bind() {
    document.querySelectorAll(".tab").forEach((b) => {
      b.addEventListener("click", () => {
        if (b.dataset.mode === state.mode) return;
        state.mode = b.dataset.mode;
        document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === b));
        resetAnswer();
        render();
      });
    });
    $("checkBtn").addEventListener("click", handleCheck);
    $("resetBtn").addEventListener("click", () => { resetAnswer(); render(); });
    $("nextBtn").addEventListener("click", () => {
      state.index[state.mode] = (state.index[state.mode] + 1) % list().length;
      resetAnswer();
      render();
    });
  }

  bind();
  resetAnswer();
  render();
})();
