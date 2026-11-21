import { createRoot } from 'react-dom/client';
import { AppRoot } from '../shell/AppRoot.jsx';

const HOST_CSS = ':host{display:block;height:100%;} :host([fullscreen]){position:fixed;inset:0;z-index:2000;height:auto;}';

/**
 * <draqen-app> custom element. `shadow` attribute (or ?shadow=1) renders inside a Shadow root with
 * adoptedStyleSheets, to test the embed model early. Without it the app renders in the light DOM.
 */
export class DraqenApp extends HTMLElement {
  connectedCallback() {
    if (this._root || this._booting) return;
    this._booting = true;
    const shadow = this.hasAttribute('shadow');
    let mount = this;
    if (shadow) {
      const sr = this.attachShadow({ mode: 'open' });
      mount = document.createElement('div');
      mount.style.height = '100%';
      sr.appendChild(mount);
      import('./styles.css?inline').then(({ default: allCss }) => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(`${HOST_CSS}\n${allCss}`);
        sr.adoptedStyleSheets = [sheet];
        this._mount(mount);
      });
      return;
    } else {
      this.style.display = 'block';
      this.style.height = '100%';
      const s = document.createElement('style');
      s.textContent = 'draqen-app[fullscreen]{position:fixed!important;inset:0;z-index:2000;height:auto!important}';
      document.head.appendChild(s);
    }
    this._mount(mount);
  }

  _mount(mount) {
    if (this._root || !this.isConnected) return;
    this._root = createRoot(mount);
    this._root.render(<AppRoot />);
  }

  disconnectedCallback() { this._root?.unmount(); this._root = null; this._booting = false; }
}

export function defineDraqenApp() { if (!customElements.get('draqen-app')) customElements.define('draqen-app', DraqenApp); }
