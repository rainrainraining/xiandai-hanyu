// 知识图谱装配器：把 kg-c1.js ~ kg-c5.js 里各章数据汇成统一结构。
// quiz.js 读取 window.KNOWLEDGE_GRAPH.chapters（数组，顺序对应绪论之外的五大板块）。
window.KNOWLEDGE_GRAPH = {
  "chapters": [
    window.__KG_C1__,
    window.__KG_C2__,
    window.__KG_C3__,
    window.__KG_C4__,
    window.__KG_C5__
  ]
};
