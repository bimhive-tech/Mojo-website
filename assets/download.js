/* Mojo website, the Download page: the newest Windows setup and Android app, from Mojo's server. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const server = 'https://claude-ai-plugin-production.up.railway.app';

/* ================= Windows: the newest setup, and the installer's screens ================= */
(function download(){
  const btn = $('#dlBtn'); if (!btn) return;
  btn.href = server + '/download/windows';
  if (location.protocol !== 'file:') fetch(server + '/download/windows.json').then(r => r.json()).then(d => {
    if (!d.available) { btn.classList.add('off'); btn.removeAttribute('href'); btn.setAttribute('aria-disabled', 'true'); $('#dlVer').textContent = 'Coming very soon'; return; }
    btn.href = d.url;
    $('#dlVer').innerHTML = 'Version <b></b>'; $('#dlVer b').textContent = d.version;
    $('#dlSize').textContent = (d.size / 1048576).toFixed(1) + ' MB';
  }).catch(() => {});

  const tabs = $$('.shot-tabs [role="tab"]'), pics = $$('.shots .view img'), cap = $('#shotCap');
  let at = 0;
  function show(i) {
    at = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === at ? 'true' : 'false'); t.tabIndex = k === at ? 0 : -1; });
    pics.forEach((p, k) => p.classList.toggle('on', k === at));
    cap.textContent = tabs[at].dataset.cap;
  }
  show(0);
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => { show(k); });
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(at + (e.key === 'ArrowRight' ? 1 : -1)); tabs[at].focus(); }
    });
  });

})();

/* ================= Android: the newest phone app ================= */
(function android(){
  const btn = $('#apkBtn'); if (!btn) return;
  btn.href = server + '/m/app/mojo.apk';
  if (location.protocol !== 'file:') fetch(server + '/download/android.json').then(r => r.json()).then(d => {
    if (!d.available) { btn.classList.add('off'); btn.removeAttribute('href'); btn.setAttribute('aria-disabled', 'true'); $('#apkVer').textContent = 'Coming very soon'; return; }
    btn.href = d.url;
    $('#apkVer').innerHTML = 'Version <b></b>'; $('#apkVer b').textContent = d.version;
    $('#apkSize').textContent = Math.round(d.size / 1048576) + ' MB';
  }).catch(() => {});
})();
})();
