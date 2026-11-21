// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { marked } from 'marked';
import { sanitizeToString as clean, setSafeHtml } from './sanitize.js';
import { safeCss } from './sanitizeRules.js';

const svg = (s) => clean(s, { svg: true });
const dangerous = (out) => /<script|<iframe|<object|<embed|<form|<meta|<base|<link|javascript:|vbscript:|\son\w+=|srcdoc|<math/i.test(out);

describe('html profile: XSS payloads', () => {
  const payloads = [
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<svg onload=alert(1)><script>alert(2)</script></svg>',
    '<a href="javascript:alert(1)">x</a>',
    '<a href="  JaVa\tScRiPt:alert(1)">x</a>',
    '<a href="&#106;avascript:alert(1)">x</a>',
    '<a href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==">x</a>',
    '<iframe src="javascript:alert(1)"></iframe>',
    '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
    '<object data="javascript:alert(1)"></object><embed src="x">',
    '<form action="javascript:alert(1)"><button>go</button></form>',
    '<meta http-equiv="refresh" content="0;url=javascript:alert(1)"><base href="javascript:alert(1)//">',
    '<style>@import "https://evil.example/x.css";</style><p onclick="x()" style="background:url(javascript:alert(1))">hi</p>',
    '<math><mtext><table><mglyph><style><img src=x onerror=alert(1)></style></mglyph></table></mtext></math>',
    '<div onmouseover="alert(1)" class="ok">hover</div>',
    '<input type="text" onfocus="alert(1)" autofocus>',
    '<details open ontoggle=alert(1)><summary>s</summary></details>',
    '<img src="data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+">',
    '<noscript><p title="</noscript><img src=x onerror=alert(1)>"></noscript>',
  ];
  it.each(payloads)('neutralises %s', (p) => expect(dangerous(clean(p))).toBe(false));

  it('keeps ordinary rich text, classes and editor data attributes', () => {
    const out = clean('<h2 class="t">Hi</h2><p>a <strong>b</strong> <a href="https://x.dev/p?q=1">l</a> <span data-comment="c1">m</span></p><ul data-type="taskList"><li>x</li></ul><table><tbody><tr><td colspan="2">1</td></tr></tbody></table>');
    expect(out).toContain('<h2 class="t">Hi</h2>');
    expect(out).toContain('href="https://x.dev/p?q=1"');
    expect(out).toContain('data-comment="c1"');
    expect(out).toContain('data-type="taskList"');
    expect(out).toContain('colspan="2"');
  });
  it('keeps relative links, mailto and raster data images only', () => {
    expect(clean('<a href="/issue/ENG-1">a</a><a href="#top">b</a><a href="mailto:a@b.co">c</a>')).toContain('href="mailto:a@b.co"');
    expect(clean('<img src="data:image/png;base64,iVBORw0KGgo=">')).toContain('data:image/png');
    expect(clean('<img src="data:image/svg+xml;base64,AAAA">')).not.toContain('src');
  });
  it('drops ids and forces rel on target=_blank; checkboxes are inert', () => {
    expect(clean('<p id="x">a</p>')).not.toContain('id=');
    expect(clean('<a href="https://x.dev" target="_blank">x</a>')).toContain('rel="noopener noreferrer"');
    expect(clean('<input type="checkbox" checked>')).toContain('disabled');
    expect(clean('<input type="text" value="x">')).not.toContain('value');
  });
  it('is idempotent', () => { const once = clean('<p>a<b>b</b><img src=x onerror=1></p>'); expect(clean(once)).toBe(once); });
});

describe('markdown output', () => {
  const md = (s) => clean(marked.parse(s));
  it('strips script and event handlers that markdown passes through raw', () => {
    expect(dangerous(md('# t\n\n<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">\n\n<div onclick="x()">c</div>'))).toBe(false);
  });
  it('neutralises javascript: and data: link/image targets', () => {
    const out = md('[x](javascript:alert(1)) [y](JAVASCRIPT:alert(2)) ![z](javascript:alert(3)) [d](data:text/html,<script>alert(4)</script>)');
    expect(dangerous(out)).toBe(false);
    expect(out).not.toContain('data:text');
  });
  it('keeps headings, tables, code and safe links', () => {
    const out = md('## H\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```js\nconst x = 1;\n```\n\n[ok](https://example.com)');
    expect(out).toContain('<h2>H</h2>');
    expect(out).toContain('<table>');
    expect(out).toContain('<pre><code');
    expect(out).toContain('href="https://example.com"');
  });
});

describe('svg profile (mermaid output)', () => {
  const diagram = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" id="m1" viewBox="0 0 100 50" style="max-width: 100px;"><style>#m1{font-family:"trebuchet ms",sans-serif;fill:#333}#m1 .node rect{fill:#ECECFF}</style><defs><marker id="arrow" markerWidth="6"><path d="M0 0L8 4L0 8z"/></marker></defs><g class="node" transform="translate(5,5)"><rect width="40" height="20" style="fill:#f9f;stroke:#333" marker-end="url(#arrow)"/><foreignObject width="40" height="20"><div xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>A</p></span></div></foreignObject></g></svg>';
  it('keeps shapes, ids, scoped style and html labels', () => {
    const out = svg(diagram);
    for (const frag of ['<svg', 'id="m1"', '<style>', '<marker', 'marker-end="url(#arrow)"', 'foreignObject', '<span class="nodeLabel">', 'viewBox="0 0 100 50"']) expect(out).toContain(frag);
  });
  const attacks = [
    '<svg><script>alert(1)</script></svg>',
    '<svg onload="alert(1)"><g onclick="alert(2)"/></svg>',
    '<svg><a href="javascript:alert(1)"><text>x</text></a></svg>',
    '<svg><use href="data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="/></svg>',
    '<svg><use xlink:href="https://evil.example/x.svg#a"/></svg>',
    '<svg><animate attributeName="href" values="javascript:alert(1)" onbegin="alert(1)"/></svg>',
    '<svg><set attributeName="onmouseover" to="alert(1)"/></svg>',
    '<svg><image href="https://evil.example/t.png" onerror="alert(1)"/></svg>',
    '<svg><foreignObject><iframe src="javascript:alert(1)"></iframe><img src=x onerror=alert(1)></foreignObject></svg>',
    '<svg><style>@import url(https://evil.example/a.css);</style><rect style="fill:url(https://evil.example/a)"/></svg>',
    '<svg><rect style="background:expression(alert(1))"/></svg>',
    '<svg><math><mi><style><img src=x onerror=alert(1)></style></mi></math></svg>',
  ];
  it.each(attacks)('neutralises %s', (p) => {
    const out = svg(p);
    expect(dangerous(out)).toBe(false);
    expect(out).not.toMatch(/evil\.example|data:image|<animate|<set|<image|<a[ >]/);
  });
});

describe('css filter', () => {
  it('allows fragment urls and plain declarations only', () => {
    expect(safeCss('fill:url(#g1);stroke:#333')).toBe(true);
    expect(safeCss('fill:url(https://x.dev/a)')).toBe(false);
    expect(safeCss('@import "x.css";')).toBe(false);
    expect(safeCss('a{background:u\\72l(x)}')).toBe(false);
  });
});

describe('setSafeHtml', () => {
  afterEach(() => { delete Element.prototype.setHTML; });
  it('writes sanitised nodes into the element', () => {
    const el = document.createElement('div');
    setSafeHtml(el, '<p>hi<script>x()</script></p>');
    expect(el.innerHTML).toBe('<p>hi</p>');
  });
  it('re-sanitises the output of a native Sanitizer that lets something through', () => {
    Element.prototype.setHTML = function setHTML(h) { this.innerHTML = h; };
    const el = document.createElement('div');
    setSafeHtml(el, '<img src=x onerror=alert(1)><a href="javascript:alert(1)">x</a>');
    expect(dangerous(el.innerHTML)).toBe(false);
  });
});
