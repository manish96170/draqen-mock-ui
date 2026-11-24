import { defineDraqenApp } from '../element/DraqenApp.jsx';
import './host.css';
import { kvReady } from '../store/kv.js';

/** Mock "host dashboard" page that embeds <draqen-app>, to review embedded vs fullscreen vs Shadow DOM. */
const shadow = new URLSearchParams(location.search).get('shadow') === '1';
const host = document.getElementById('host');
host.innerHTML = `
  <div class="mock-host">
    <header class="mock-host__bar"><strong>Acme Host Dashboard</strong><span>Home</span><span>Reports</span><span>Draqen (embedded)</span>
      <span class="mock-host__spacer"></span><span id="host-evt">${shadow ? 'Shadow DOM mode' : 'Light DOM mode'} · <a href="?${shadow ? '' : 'shadow=1'}">${shadow ? 'switch to light' : 'switch to ?shadow=1'}</a></span></header>
    <draqen-app ${shadow ? 'shadow' : ''}></draqen-app>
  </div>`;
document.addEventListener('draqen:mode', (e) => { document.getElementById('host-evt').dataset.mode = e.detail.mode; });
// The element renders the app (and creates the store) only after the kv store has loaded from IndexedDB.
kvReady.then(defineDraqenApp);
