const set = (s) => new Set(s.split(/\s+/).filter(Boolean));

/** Rich-text profile: what the editor, markdown and server HTML may contain. */
export const HTML_ELEMENTS = set(`a abbr b bdi bdo blockquote br caption cite code col colgroup dd del details dfn div dl dt em figcaption figure
  h1 h2 h3 h4 h5 h6 hr i img input ins kbd label li mark ol p pre q s samp small span strike strong sub summary sup table tbody td tfoot th thead
  time tr u ul var wbr`);
export const HTML_ATTRIBUTES = set(`class title lang dir alt width height colspan rowspan scope headers datetime open start reversed
  href src target rel type checked disabled colwidth aria-label aria-hidden aria-level role`);
/** `data-*` kept (editor hooks such as data-type, data-comment, data-mention-id). */
export const DATA_ATTRIBUTE = /^data-[a-z][a-z0-9-]*$/;

/** Mermaid output: svg shapes plus the html a foreignObject label may carry. */
export const SVG_ELEMENTS = set(`svg g defs style title desc marker path rect circle ellipse line polyline polygon text tspan textpath foreignobject
  clippath mask pattern lineargradient radialgradient stop symbol use switch filter fegaussianblur feoffset feflood fecomposite femerge femergenode
  fecolormatrix feblend`);
export const SVG_ATTRIBUTE_BLOCK = /^(on|xmlns:(?!xlink))/i;

export const SAFE_URL = /^(?:https?:|mailto:|tel:)/i;
export const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
export const RASTER_DATA_URL = /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=]+$/i;

/** Strip whitespace/control characters browsers ignore inside a scheme (`jav\tascript:`). */
// eslint-disable-next-line no-control-regex
export const squash = (v) => String(v).replace(/[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g, '');

/** False for CSS that can load, import or execute anything. `url(#fragment)` (svg paint servers) is the only url() allowed. */
export const safeCss = (css) => {
  const c = squash(css).toLowerCase();
  if (c.includes("\\") || /@import|expression\(|javascript:|vbscript:|behavior:|-moz-binding|<\/?style|<script/.test(c)) return false;
  return ![...c.matchAll(/url\((['"]?)(.?)/g)].some((m) => m[2] !== '#');
};
