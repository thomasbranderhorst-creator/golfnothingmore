/* Golf, nothing more: pop-up voor de dealsmail (Member Deals).
   Staat op drills, swing, travel en articles. Niet op deals, join, contact of de homepage.
   - Verschijnt na de helft van de pagina gelezen (en minstens 6 seconden), of bij wegklikken op desktop.
   - Weggeklikt: 30 dagen rust. Aangemeld (ook via een ander formulier op de site): nooit meer. */
(function () {
  'use strict';
  var FORM = 'https://assets.mailerlite.com/jsonp/2623605/forms/198071517381133550/subscribe';
  var KEY_SUB = 'gnm_deals_sub', KEY_OFF = 'gnm_pop_off', REST = 30 * 864e5;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function track(n) { try { if (window.plausible) plausible(n, { props: { page: location.pathname } }); } catch (e) {} }

  // Wie zich via een ander dealsformulier op de pagina aanmeldt, krijgt de pop-up niet meer.
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.action && f.action.indexOf('198071517381133550') > -1 && f.id !== 'gnmpopform') set(KEY_SUB, '1');
  }, true);

  if (get(KEY_SUB)) return;
  var off = parseInt(get(KEY_OFF) || '0', 10);
  if (off && Date.now() - off < REST) return;
  if (!window.fetch || !window.FormData) return;

  var css = '' +
    '#gnmpop{position:fixed;z-index:2147483000;right:20px;bottom:20px;width:360px;max-width:calc(100vw - 24px);background:#FDFAF4;color:#101A15;border:1px solid #E3D9C6;box-shadow:0 18px 40px -18px rgba(16,26,21,.45);font-family:Newsreader,Georgia,"Times New Roman",serif;transform:translateY(130%);opacity:0;transition:transform .35s ease,opacity .35s ease}' +
    '#gnmpop.on{transform:none;opacity:1}' +
    '#gnmpop .in{padding:22px 22px 20px}' +
    '#gnmpop .lab{margin:0 0 6px;font:600 11px/1 Archivo,-apple-system,"Segoe UI",Helvetica,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#14512F}' +
    '#gnmpop h2{margin:0 0 8px;font:600 22px/1.15 Archivo,-apple-system,"Segoe UI",Helvetica,sans-serif;color:#101A15;padding-right:22px}' +
    '#gnmpop p.t{margin:0 0 14px;font-size:16px;line-height:1.5;color:#37473E}' +
    '#gnmpop form{display:grid;gap:8px;margin:0}' +
    '#gnmpop input[type=email]{font:16px Newsreader,Georgia,serif;padding:11px 12px;border:1px solid #E3D9C6;background:#F9F2E9;color:#101A15;border-radius:0;width:100%;box-sizing:border-box}' +
    '#gnmpop input[type=email]:focus-visible{outline:2px solid #14512F;outline-offset:1px}' +
    '#gnmpop button.go{font:600 15px Archivo,-apple-system,"Segoe UI",Helvetica,sans-serif;color:#F2F5EF;background:#14512F;border:0;padding:12px 16px;cursor:pointer}' +
    '#gnmpop button.go:disabled{opacity:.6}' +
    '#gnmpop .fine{margin:10px 0 0;font-size:13px;color:#5C6A61}' +
    '#gnmpop .msg{margin:10px 0 0;font:600 15px/1.4 Archivo,-apple-system,"Segoe UI",Helvetica,sans-serif;color:#14512F}' +
    '#gnmpop .msg.err{color:#A3341F}' +
    '#gnmpop .x{position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;background:transparent;color:#5C6A61;font-size:24px;line-height:1;cursor:pointer}' +
    '#gnmpop .x:focus-visible{outline:2px solid #14512F}' +
    '@media (max-width:640px){#gnmpop{left:0;right:0;bottom:0;width:auto;max-width:none;border-left:0;border-right:0;border-bottom:0}#gnmpop .in{padding:16px 16px 14px}#gnmpop h2{font-size:19px}#gnmpop p.t{font-size:15px;margin-bottom:10px}#gnmpop form{grid-template-columns:1fr auto}#gnmpop .fine{display:none}}' +
    '@media (prefers-color-scheme:dark){#gnmpop{background:#151D18;color:#E9EEE8;border-color:#26302A}#gnmpop h2{color:#E9EEE8}#gnmpop p.t{color:#C0CBC2}#gnmpop .lab,#gnmpop .msg{color:#6FC594}#gnmpop input[type=email]{background:#0E1411;color:#E9EEE8;border-color:#26302A}#gnmpop button.go{background:#6FC594;color:#0E1411}#gnmpop .fine,#gnmpop .x{color:#8B9A91}}';

  var shown = false, box;

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    box = document.createElement('div');
    box.id = 'gnmpop';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'gnmpoph');
    box.innerHTML =
      '<button class="x" type="button" aria-label="Close">&times;</button>' +
      '<div class="in">' +
      '<p class="lab">Member deals</p>' +
      '<h2 id="gnmpoph">Get the deals before the group does</h2>' +
      '<p class="t">Member codes from golf brands, straight to your inbox. Only when there is something worth sending.</p>' +
      '<form id="gnmpopform" action="' + FORM + '" method="post" novalidate>' +
      '<label for="gnmpopmail" style="position:absolute;left:-9999px">Email address</label>' +
      '<input type="email" id="gnmpopmail" name="fields[email]" placeholder="you@example.com" autocomplete="email" required>' +
      '<input type="hidden" name="fields[signup_source]" value="popup' + location.pathname.replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '') + '">' +
      '<input type="hidden" name="ml-submit" value="1"><input type="hidden" name="anticsrf" value="true">' +
      '<div aria-hidden="true" style="position:absolute;left:-9999px;top:-9999px;overflow:hidden"><input type="text" id="gnmpophp" name="gnm_hp" tabindex="-1" autocomplete="off"></div>' +
      '<button class="go" type="submit">Send me the deals</button>' +
      '</form>' +
      '<p class="fine">Some offers earn us a commission. Unsubscribe any time.</p>' +
      '</div>';
    document.body.appendChild(box);

    box.querySelector('.x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && shown) close(); });

    var f = box.querySelector('form'), inp = f.querySelector('input[type=email]'), btn = f.querySelector('button.go');
    function say(t, err) {
      var m = box.querySelector('.msg');
      if (!m) { m = document.createElement('p'); m.className = 'msg'; m.setAttribute('role', 'status'); box.querySelector('.in').appendChild(m); }
      m.textContent = t; m.className = 'msg' + (err ? ' err' : '');
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (document.getElementById('gnmpophp').value) { f.style.display = 'none'; say('Almost there. Check your inbox and click the confirmation link.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim())) { say('That address does not look right. Have another go.', true); inp.focus(); return; }
      btn.disabled = true; btn.textContent = 'Sending...';
      fetch(f.action, { method: 'POST', body: new FormData(f) })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (d) {
          if (d && d.success === false) { say('That did not work. Try again in a minute.', true); return; }
          set(KEY_SUB, '1'); track('Popup signup');
          f.style.display = 'none';
          var fine = box.querySelector('.fine'); if (fine) fine.style.display = 'none';
          say('Almost there. Check your inbox and click the confirmation link.');
        })
        .catch(function () { say('Something went wrong on our end. Try again in a minute.', true); })
        .then(function () { btn.disabled = false; btn.textContent = 'Send me the deals'; });
    });
  }

  function show() {
    if (shown) return; shown = true;
    build();
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('on'); }); });
    track('Popup shown');
  }
  function close() {
    if (!box) return;
    if (!get(KEY_SUB)) set(KEY_OFF, String(Date.now()));
    box.classList.remove('on'); shown = 'closed';
    setTimeout(function () { if (box && box.parentNode) box.parentNode.removeChild(box); }, 400);
  }

  var start = Date.now(), half = false;
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (max > 0 && (h.scrollTop || document.body.scrollTop) / max >= 0.5) half = true;
    if (half && Date.now() - start >= 6000) { show(); window.removeEventListener('scroll', onScroll); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  // Wegklikken op desktop: muis gaat bovenaan het venster uit.
  document.addEventListener('mouseout', function (e) {
    if (!e.relatedTarget && e.clientY <= 0 && Date.now() - start >= 6000 && window.innerWidth > 640) show();
  });
})();
