// ui/dom.js — tiny helper so UI code can build elements without innerHTML
// (station names come from a public database and must never be parsed as HTML).
export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
