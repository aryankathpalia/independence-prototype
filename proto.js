/* Independence ITM Platform - clickable prototype glue.
   Links the Stitch screens into one walkthrough and adds the key interactions. */
(function () {
  var REPORT = 'docs/IFS-FA-2026-0412-report.pdf';
  var CITY = 'docs/TP_009_F-Riverside-Medical-Offices.pdf';
  var STEPS = [
    ['technician.html', 'Technician inspects on the tablet'],
    ['signoff.html', 'Sign-off and finish'],
    ['inspection-report.html', 'Report validated and generated'],
    ['deficiencies.html', 'Deficiency tracked on the 45-day clock'],
    ['city-filings.html', 'City form ready for eCLIPSE'],
    ['customer-portal.html', 'Customer approves the repair'],
    ['dashboard.html', 'Service manager sees the day']
  ];
  var NAV = { 'dashboard': 'dashboard.html', 'schedule': 'dashboard.html', 'inspections': 'inspection-report.html',
    'deficiencies': 'deficiencies.html', 'city filings': 'city-filings.html', 'customers': 'customer-portal.html',
    'invoices': 'dashboard.html', 'reports': 'inspection-report.html', 'settings': 'dashboard.html' };
  var page = location.pathname.split('/').pop() || 'index.html';
  var idx = STEPS.findIndex(function (s) { return s[0] === page; });

  function txt(el) { return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function go(url) { location.href = url; }
  function open(url) { window.open(url, '_blank'); }

  /* toast */
  var toastBox;
  function toast(msg) {
    if (!toastBox) {
      toastBox = document.createElement('div');
      toastBox.style.cssText = 'position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:9999;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none';
      document.body.appendChild(toastBox);
    }
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'background:#14233C;color:#fff;padding:10px 16px;border-radius:8px;font:500 14px Inter,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);border-left:4px solid #C41230;max-width:560px';
    toastBox.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .4s'; t.style.opacity = '0'; }, 2600);
    setTimeout(function () { t.remove(); }, 3100);
  }
  window.protoToast = toast;

  /* sidebar navigation */
  document.querySelectorAll('aside a, nav a').forEach(function (a) {
    var key = txt(a).toLowerCase().replace(/\d+$/, '').trim();
    Object.keys(NAV).forEach(function (k) { if (key.indexOf(k) === 0) a.setAttribute('href', NAV[k]); });
  });
  document.querySelectorAll('a[href*="../"]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (h.indexOf('Dashboard') > -1) a.href = 'dashboard.html';
    else if (h.indexOf('Deficiencies') > -1) a.href = 'deficiencies.html';
    else if (h.indexOf('InspectionReport') > -1) a.href = 'inspection-report.html';
    else if (h.indexOf('CityFilings') > -1) a.href = 'city-filings.html';
  });
  /* logo goes home */
  document.querySelectorAll('img[src*="independence-logo"]').forEach(function (img) {
    img.style.cursor = 'pointer'; img.addEventListener('click', function () { go('index.html'); });
  });

  /* click rules by visible label */
  var RULES = [
    [/^next section/i, function () { go('signoff.html'); }],
    [/^previous section/i, function () { toast('Section 4 Initiating devices: done, 1 issue'); }],
    [/^download$/i, function () { open(page === 'city-filings.html' ? CITY : REPORT); }],
    [/download pdf for eclipse/i, function () { open(CITY); }],
    [/download pdf/i, function () { open(REPORT); }],
    [/email to customer/i, function () { toast('Report IFS-FA-2026-0412 emailed to J. Morgan and posted to the customer portal'); }],
    [/open eclipse upload pack/i, function () { go('city-filings.html'); }],
    [/view tracker/i, function () { go('deficiencies.html'); }],
    [/generate city deficiency notice/i, function () { toast('Deficiency notice pre-filled for DEF-2048. On hold until 01/28/2027'); open(CITY); }],
    [/create repair work order/i, function () { toast('Work order WO-2026-3381 created for DEF-2048 and sent to scheduling'); }],
    [/^export$/i, function () { toast('Exported 38 open deficiencies to Excel'); }],
    [/mark as uploaded/i, function (el) {
      var inp = document.querySelector('input[placeholder*="ECL"], input[placeholder*="e.g"]');
      if (inp && !inp.value) inp.value = 'ECL-2026-884120';
      el.textContent = 'Uploaded, confirmation saved'; el.style.background = '#15803D';
      toast('TP_009_F for Riverside Medical Offices marked as uploaded. Confirmation ECL-2026-884120 saved');
    }],
    [/file notice now/i, function () { toast('Deficiency notice for DEF-2031 opened for upload to eCLIPSE'); open(CITY); }],
    [/approve quote/i, function (el) {
      el.textContent = 'Quote approved'; el.style.background = '#15803D';
      toast('Thank you. Quote Q-2026-1187 approved. Repair scheduled for 01/06/2027');
    }],
    [/ask a question/i, function () { toast('Message sent to M. Kowalski, Service Manager'); }],
    [/request service/i, function () { toast('Service request received. Independence will call you within 2 hours'); }],
    [/compliance package/i, function () { open(REPORT); }],
    [/^open def-2048/i, function () { go('deficiencies.html'); }],
    [/^schedule$/i, function () { toast('Inspection scheduled and added to the technician board'); }],
    [/follow up with tech/i, function () { toast('Reminder sent to T. Gallagher: 2 photos missing'); }],
    [/resend quote/i, function () { toast('Quote Q-2026-1187 resent to Riverside Property Management'); }],
    [/assign test/i, function () { toast('Backflow test assigned to D. Patel for 12/28/2026'); }],
    [/eclipse filings ready/i, function () { go('city-filings.html'); }],
    [/impairments open/i, function () { go('deficiencies.html'); }],
    [/add photo/i, function () { toast('Camera opened (prototype)'); }]
  ];
  document.addEventListener('click', function (e) {
    var el = e.target.closest('button, a, [role="button"]');
    if (!el || el.closest('#proto-bar')) return;
    var label = txt(el);
    /* Yes / No / N/A segmented controls */
    if (/^(yes|no|n\/a)$/i.test(label) && el.parentElement) {
      e.preventDefault();
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return /^(yes|no|n\/a)$/i.test(txt(c)); });
      sibs.forEach(function (c) { c.style.background = ''; c.style.color = ''; });
      var col = /^yes$/i.test(label) ? '#15803D' : /^no$/i.test(label) ? '#C41230' : '#475569';
      el.style.background = col; el.style.color = '#fff';
      if (/^no$/i.test(label)) toast('No answer: location, severity and photo are now required');
      return;
    }
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(label)) { e.preventDefault(); RULES[i][1](el); return; }
    }
    var href = el.getAttribute && el.getAttribute('href');
    if (el.tagName === 'A' && href && href.charAt(0) !== '#') return;
    if (el.tagName === 'BUTTON' || (el.tagName === 'A' && (!href || href.charAt(0) === '#'))) {
      if (el.tagName === 'A' && href && href.length > 1 && NAV[href.slice(1).replace('-', ' ')]) return;
      e.preventDefault();
      if (label) toast('"' + label + '" works in the full build');
    }
  }, true);

  /* technician back arrow */
  if (page === 'technician.html') {
    var back = document.querySelector('header a, header button');
    if (back) back.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go('index.html'); }, true);
  }
  /* report preview opens the real PDF */
  if (page === 'inspection-report.html') {
    document.querySelectorAll('*').forEach(function (n) {
      if (n.children.length < 4 && /^REPORT OF INSPECTION \/ TEST$/.test(txt(n))) {
        var box = n.closest('div.border') || n.parentElement;
        box.style.cursor = 'zoom-in'; box.title = 'Open the full 6-page report';
        box.addEventListener('click', function () { open(REPORT); });
      }
    });
  }

  /* walkthrough bar */
  if (idx > -1) {
    var bar = document.createElement('div');
    bar.id = 'proto-bar';
    bar.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9998;background:#fff;border:1px solid #CBD5E1;border-radius:12px;box-shadow:0 8px 28px rgba(20,35,60,.18);padding:10px 12px;font:13px Inter,sans-serif;color:#0F172A;display:flex;align-items:center;gap:10px';
    var prev = idx > 0 ? STEPS[idx - 1][0] : 'index.html';
    var next = idx < STEPS.length - 1 ? STEPS[idx + 1][0] : 'index.html';
    bar.innerHTML = '<div><div style="font-size:11px;letter-spacing:.08em;color:#C41230;font-weight:700">STEP ' + (idx + 1) + ' OF ' + STEPS.length + '</div>' +
      '<div style="font-weight:600">' + STEPS[idx][1] + '</div></div>' +
      '<a href="' + prev + '" style="padding:7px 10px;border:1px solid #CBD5E1;border-radius:8px;color:#0F172A;text-decoration:none">Back</a>' +
      '<a href="' + next + '" style="padding:7px 12px;background:#0066A4;border-radius:8px;color:#fff;text-decoration:none;font-weight:600">' + (idx < STEPS.length - 1 ? 'Next' : 'Finish') + '</a>' +
      '<a href="index.html" title="All steps" style="color:#64748B;text-decoration:none;font-size:18px;padding:0 2px">&#9776;</a>';
    if (page === 'signoff.html' || page === 'technician.html') bar.style.bottom = '96px';
    document.body.appendChild(bar);
  }
})();
