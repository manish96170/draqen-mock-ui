import { Icon } from '../Icon/index.jsx';
import './styles.css';

/** Read-only styled public-site preview: fake browser bar + branded header/search/footer. Honours the workspace accent. */
export function SiteFrame({ url, brand, search, nav, children, footer, device = 'desktop' }) {
  return (
    <div className={`dq-site dq-site--${device}`} role="region" aria-label="Public site preview">
      <div className="dq-site__bar" aria-hidden="true"><Icon name="lock" size={12} /><span>{url}</span></div>
      <header className="dq-site__head"><strong className="dq-site__brand">{brand}</strong><nav aria-label="Site">{nav}</nav></header>
      {search && <div className="dq-site__hero">{search}</div>}
      <main className="dq-site__main">{children}</main>
      <footer className="dq-site__foot">{footer}</footer>
    </div>
  );
}

/** Search-engine result card built from SEO metadata. */
export function SeoPreview({ title, url, description }) {
  const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  return (
    <figure className="dq-seo" aria-label="Search result preview">
      <span className="dq-seo__url">{url}</span>
      <a className="dq-seo__title" href="#seo" onClick={(e) => e.preventDefault()}>{clip(title || 'Untitled', 60)}</a>
      <p className="dq-seo__desc">{clip(description || 'No meta description. Search engines will pick text from the page.', 160)}</p>
    </figure>
  );
}
