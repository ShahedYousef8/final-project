(function () {
  'use strict';

  /* ===== قائمة الجوال ===== */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ===== عرض الشرائح ===== */
  var slider = document.querySelector('[data-slider]');
  if (slider) {
    var slides = slider.querySelectorAll('.slide');
    var bars = slider.querySelectorAll('.bar');
    var current = 0;
    var show = function (i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === current); });
      bars.forEach(function (b, k) {
        b.classList.remove('is-active');
        if (k === current) { void b.offsetWidth; b.classList.add('is-active'); }
      });
    };
    slider.addEventListener('animationend', function (e) {
      if (e.animationName === 'fill') show(current + 1);
    });
    bars.forEach(function (b, k) { b.addEventListener('click', function () { show(k); }); });
  }

  /* ===== فلترة المعرض ===== */
  var wall = document.getElementById('wall');
  var viewer = document.getElementById('viewer');
  var works = wall ? Array.prototype.slice.call(wall.querySelectorAll('.work')) : [];
  var filterBtns = document.querySelectorAll('.filter');
  var countEl = document.getElementById('count');

  var countText = function (n) {
    if (n === 0) return 'لا أعمال';
    if (n === 1) return 'عمل واحد';
    if (n === 2) return 'عملان';
    return n + (n <= 10 ? ' أعمال' : ' عملاً');
  };
  var visibleWorks = function () { return works.filter(function (w) { return !w.hidden; }); };

  var applyFilter = function (f) {
    works.forEach(function (w) { w.hidden = !(f === 'all' || w.dataset.category === f); });
    filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === f)); });
    if (countEl) countEl.textContent = countText(visibleWorks().length);
  };

  if (wall) {
    filterBtns.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.filter); }); });
    var qf = new URLSearchParams(location.search).get('filter');
    if (qf && ['abstract', 'landscape', 'geometric'].indexOf(qf) > -1) applyFilter(qf);
  }

  /* ===== نافذة عرض اللوحة ===== */
  var catNames = { abstract: 'تجريدي', landscape: 'مناظر طبيعية', geometric: 'هندسي' };
  var idx = 0;

  var fillViewer = function (w) {
    var d = w.dataset;
    var ratio = d.ratio === '11' ? 'ratio-11' : 'ratio-' + d.ratio;
    document.getElementById('v-art').innerHTML =
      '<span class="frame"><span class="mat"><span class="art art-' + d.art + ' ' + ratio + '" role="img" aria-label="لوحة ' + d.title + '"></span></span></span>';
    document.getElementById('v-cat').textContent = catNames[d.category];
    document.getElementById('v-title').textContent = d.title;
    document.getElementById('v-meta').textContent = d.artist + '، ' + d.year;
    document.getElementById('v-desc').textContent = d.desc;
    document.getElementById('v-size').textContent = d.size;
    document.getElementById('v-ask').href = 'contact.html?work=' + encodeURIComponent(d.title);
  };

  var openViewer = function (w) {
    var list = visibleWorks();
    idx = list.indexOf(w);
    fillViewer(w);
    if (typeof viewer.showModal === 'function') { if (!viewer.open) viewer.showModal(); }
    else viewer.setAttribute('open', '');
  };
  var closeViewer = function () {
    if (typeof viewer.close === 'function') viewer.close();
    else viewer.removeAttribute('open');
  };
  var step = function (dir) {
    var list = visibleWorks();
    if (!list.length) return;
    idx = (idx + dir + list.length) % list.length;
    fillViewer(list[idx]);
  };

  if (viewer) {
    works.forEach(function (w) {
      w.querySelector('.work-open').addEventListener('click', function () { openViewer(w); });
    });
    viewer.addEventListener('click', function (e) {
      var act = e.target.closest('[data-viewer]');
      if (act) {
        var a = act.dataset.viewer;
        if (a === 'close') closeViewer();
        else if (a === 'prev') step(-1);
        else if (a === 'next') step(1);
      } else if (e.target === viewer) closeViewer();
    });
  }

  /* ===== التحقق من النماذج ===== */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var checkField = function (el) {
    var v = el.value.trim();
    var msg = '';
    if (el.required && !v) msg = 'هذا الحقل مطلوب.';
    else if (el.type === 'email' && v && !emailRe.test(v)) msg = 'اكتب بريداً صحيحاً مثل name@example.com';
    else if (el.minLength > 0 && v && v.length < el.minLength) msg = 'اكتب ' + el.minLength + ' أحرف على الأقل.';
    var out = el.closest('.field').querySelector('.field-error');
    if (out) out.textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !msg;
  };

  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    var fields = form.querySelectorAll('input, select, textarea');
    var status = form.querySelector('.form-status');
    fields.forEach(function (f) {
      f.addEventListener('blur', function () { checkField(f); });
      f.addEventListener('input', function () { if (f.hasAttribute('aria-invalid')) checkField(f); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      fields.forEach(function (f) { if (!checkField(f) && !first) first = f; });
      if (first) {
        if (status) status.textContent = '';
        first.focus();
        return;
      }
      form.reset();
      if (status) status.textContent = form.dataset.success || 'تم الإرسال.';
    });
  });

  /* ===== تعبئة رسالة التواصل من اسم العمل ===== */
  var msg = document.getElementById('message');
  if (msg) {
    var wk = new URLSearchParams(location.search).get('work');
    if (wk) {
      msg.value = 'أود الاستفسار عن لوحة «' + wk + '».';
      var topic = document.getElementById('topic');
      if (topic) topic.value = 'سؤال عن عمل';
    }
  }
})();
