import { HTML_ELEMENTS, HTML_ATTRIBUTES, DATA_ATTRIBUTE, SVG_ELEMENTS, SVG_ATTRIBUTE_BLOCK, SAFE_URL, HAS_SCHEME, RASTER_DATA_URL, squash, safeCss } from './sanitizeRules.js';

const HTML_NS = 'http://www.w3.org/1999/xhtml';
const SVG_NS = 'http://www.w3.org/2000/svg';
const URL_ATTRS = new Set(['href', 'src', 'xlink:href']);

const okUrl = (name, raw, tag, svg) => {
  const v = squash(raw);
  if (svg && tag !== 'a') return v.startsWith('#');
  if (SAFE_URL.test(v)) return true;
  if (name === 'src' && tag === 'img' && RASTER_DATA_URL.test(v)) return true;
  return !HAS_SCHEME.test(v);
};

const okAttr = (tag, attr, svg) => {
  const n = attr.name.toLowerCase();
  if (n.startsWith('on')) return false;
  if (URL_ATTRS.has(n)) return okUrl(n, attr.value, tag, svg);
  if (svg) return !SVG_ATTRIBUTE_BLOCK.test(n) && (n !== 'style' || safeCss(attr.value)) && !/javascript:|data:text|url\((?!\s*['"]?#)/i.test(squash(attr.value));
  if (n === 'type') return tag === 'input' ? attr.value === 'checkbox' : tag === 'ol' || tag === 'ul' || tag === 'li';
  if (n === 'target') return attr.value === '_blank';
  return HTML_ATTRIBUTES.has(n) || DATA_ATTRIBUTE.test(n);
};

const allowedElement = (el, svgOk) => {
  const tag = el.localName.toLowerCase();
  if (el.namespaceURI === SVG_NS) return svgOk && SVG_ELEMENTS.has(tag);
  return el.namespaceURI === HTML_NS && HTML_ELEMENTS.has(tag);
};

/** Rebuild `node`'s children from scratch: only allow-listed elements/attributes are ever created (no re-serialising, so no mutation XSS). */
export function sanitizeNodes(node, out, svgOk, doc) {
  for (const child of node.childNodes) {
    if (child.nodeType === 3) { out.appendChild(doc.createTextNode(child.data)); continue; }
    if (child.nodeType !== 1 || !allowedElement(child, svgOk)) continue;
    const tag = child.localName.toLowerCase();
    const svg = child.namespaceURI === SVG_NS;
    if (tag === 'style' && !safeCss(child.textContent)) continue;
    const copy = doc.createElementNS(child.namespaceURI, child.localName);
    for (const attr of child.attributes) {
      if (!svg && attr.name === 'id') continue;
      if (!okAttr(tag, attr, svg)) continue;
      try { attr.namespaceURI ? copy.setAttributeNS(attr.namespaceURI, attr.name, attr.value) : copy.setAttribute(attr.name, attr.value); } catch { /* invalid name: skip */ }
    }
    if (tag === 'a' && copy.getAttribute('target')) copy.setAttribute('rel', 'noopener noreferrer');
    if (tag === 'input') copy.setAttribute('disabled', '');
    if (tag === 'style') copy.textContent = child.textContent;
    else sanitizeNodes(child, copy, svgOk, doc);
    out.appendChild(copy);
  }
  return out;
}

/** @param {string} html @param {{svg?:boolean}} [opts] @returns {DocumentFragment} */
export function sanitizeToFragment(html, { svg = false } = {}) {
  const parsed = new DOMParser().parseFromString(`<!doctype html><body>${html ?? ''}`, 'text/html');
  return sanitizeNodes(parsed.body, document.createDocumentFragment(), svg, document);
}

/**
 * Put sanitised `html` into `el`. Rich text tries the platform Sanitizer API first (`setHTML`), then always runs the
 * allow-list pass above, so the result is the same on every engine. SVG skips the native step (it drops <style>).
 */
export function setSafeHtml(el, html, opts = {}) {
  const source = html ?? '';
  if (!opts.svg && 'setHTML' in Element.prototype) {
    const tmp = document.createElement('div');
    try {
      tmp.setHTML(source, { sanitizer: { elements: [...HTML_ELEMENTS], dataAttributes: true } });
      el.replaceChildren(sanitizeNodes(tmp, document.createDocumentFragment(), false, document));
      return;
    } catch { /* fall through to the allow-list alone */ }
  }
  el.replaceChildren(sanitizeToFragment(source, opts));
}

/** Sanitised markup as a string (for tests and non-DOM consumers). */
export const sanitizeToString = (html, opts) => {
  const box = document.createElement('div');
  box.appendChild(sanitizeToFragment(html, opts));
  return box.innerHTML;
};
