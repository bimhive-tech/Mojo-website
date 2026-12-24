/* Mojo website: Sign in, and once signed in the person's avatar with Dashboard and Sign out (both pages). */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* ================= sign in: the person's avatar, Dashboard (the portal) and Sign out ================= */
(function account(){
  if (location.origin !== 'https://mojo.bim-hive.com') return;
  const box = $('#acct'); if (!box) return;
  const signIn = $('#signIn'), me = $('#acctMe'), btn = $('#acctBtn'), menu = $('#acctMenu');
  const items = () => $$('[role="menuitem"]', menu);
  let token = '';
  const setNext = () => { signIn.href = '/login?next=' + encodeURIComponent(location.pathname + location.hash); };
  setNext(); window.addEventListener('hashchange', setNext);
  function signedOut() { close(); me.hidden = true; signIn.hidden = false; token = ''; }
  function show(p) {
    const first = String(p.name || p.email || '').split('@')[0].split(/\s+/)[0];
    $('#acctAv').textContent = $('#acctAv2').textContent = p.initials || '?';
    $('#acctName').textContent = first;
    $('#acctFull').textContent = p.name || p.email;
    $('#acctMail').textContent = p.email && p.email !== p.name ? p.email : '';
    $('#acctRole').textContent = p.role === 'admin' ? 'BIM Hive admin' : 'BIM manager' + (p.company ? ' · ' + p.company : '');
    $('#acctDash').href = p.dashboard || '/dashboard';
    btn.setAttribute('aria-label', 'Signed in as ' + (p.name || p.email) + ': menu');
    token = p.signOut || '';
    signIn.hidden = true; me.hidden = false;
  }
  function open() { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
  function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', () => { if (menu.hidden) { open(); items()[0].focus(); } else close(); });
  btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(); items()[0].focus(); } });
  menu.addEventListener('keydown', e => {
    const list = items(), i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length].focus(); }
    else if (e.key === 'Tab') close();
  });
  document.addEventListener('click', e => { if (!box.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
  $('#acctOut').addEventListener('click', async () => {
    try { await fetch('/site/sign-out', { method: 'POST', body: new URLSearchParams({ token }) }); } catch (e) {}
    signedOut(); signIn.focus();
  });
  // who is signed in: the portal, on this same address, from its own sign-in cookie
  function refresh() {
    fetch('/site/me', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(p => p && p.signedIn ? show(p) : signedOut())
      .catch(() => {});
  }
  refresh();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
})();

// Shared navigation for the landing and download pages.
(() => {
  const mast = document.querySelector('.mast');
  const menu = document.querySelector('#menu');
  const links = [...document.querySelectorAll('#nav a')];
  links.splice(2, 0, document.querySelector('.play-link'));
  const sections = links.map(link => document.querySelector(link.hash));
  function position() {
    mast.classList.toggle('solid', scrollY > 40);
    const current = sections.findLastIndex(s => s && s.getBoundingClientRect().top < innerHeight * .4);
    links.forEach((link, i) => {
      if (current === i) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  position();
  addEventListener('scroll', position, {passive:true});
  addEventListener('resize', position);
  function open(value) {
    mast.classList.toggle('expanded', value);
    menu.setAttribute('aria-expanded', String(value));
  }
  menu.onclick = () => open(!mast.classList.contains('expanded'));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mast.classList.contains('expanded')) {
      open(false);
      menu.focus();
    }
  });
})();
