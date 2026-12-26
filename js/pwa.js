// Installation, Offline-Betrieb und Updates
const btn = document.getElementById('install'), tip = document.getElementById('ios'), framed = self !== top;
const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let ask;
if ('serviceWorker' in navigator && !framed) navigator.serviceWorker.register('./sw.js').catch(e => console.info('Offline-Modus nicht verfügbar:', e.message));
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; btn.hidden = false; });
addEventListener('appinstalled', () => { btn.hidden = true; });
btn.addEventListener('click', async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; btn.hidden = true; });
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
if (ios && !app && !framed) tip.hidden = false;
