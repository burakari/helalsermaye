// Çerez onayı (KVKK/GDPR — Google Consent Mode)
(function initCookieConsent() {
  var banner = document.getElementById('cookie-banner');
  var acceptBtn = document.getElementById('cookie-accept');
  var rejectBtn = document.getElementById('cookie-reject');
  if (!banner || !acceptBtn || !rejectBtn || typeof window.gtag !== 'function') return;

  var stored = null;
  try { stored = localStorage.getItem('cookie_consent'); } catch (e) { /* localStorage kapalı olabilir */ }

  if (stored === 'granted') {
    gtag('consent', 'update', { analytics_storage: 'granted' });
  } else if (stored !== 'denied') {
    banner.hidden = false;
  }

  acceptBtn.addEventListener('click', function () {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    try { localStorage.setItem('cookie_consent', 'granted'); } catch (e) {}
    banner.hidden = true;
  });

  rejectBtn.addEventListener('click', function () {
    try { localStorage.setItem('cookie_consent', 'denied'); } catch (e) {}
    banner.hidden = true;
  });
})();

// Mobil hamburger menü
(function initMobileMenu() {
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', function () {
    var isOpen = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    toggle.setAttribute('aria-label', isOpen ? 'Menüyü kapat' : 'Menüyü aç');
  });

  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Menüyü aç');
    });
  });
})();

// Getiri hesaplayıcı — Kaynak: piyasadetay.com Gram Altın Arşivi (12.08.2026 itibarıyla)
var goldYearStart = {
  2016: 99.84,
  2017: 131.08,
  2018: 159.87,
  2019: 217.94,
  2020: 290.35,
  2021: 454.10,
  2022: 787.82,
  2023: 1096.07,
  2024: 1961.23,
  2025: 2984.38,
  2026: 6010.50
};
var goldCurrentPrice = 6775.15; // 12.08.2026 arşiv fiyatı

(function initCalculator() {
  var assetSelect = document.getElementById('calc-asset');
  var yearSelect = document.getElementById('calc-year');
  var amountInput = document.getElementById('calc-amount');
  var btn = document.getElementById('calc-btn');
  var message = document.getElementById('calc-message');
  var resultBox = document.getElementById('calc-result');
  var outGrams = document.getElementById('calc-out-grams');
  var outValue = document.getElementById('calc-out-value');
  var outProfit = document.getElementById('calc-out-profit');

  if (!yearSelect || !btn) return;

  Object.keys(goldYearStart).sort().forEach(function (year) {
    var opt = document.createElement('option');
    opt.value = year;
    opt.textContent = year + ' başı';
    yearSelect.appendChild(opt);
  });
  yearSelect.value = '2016';

  function formatTL(n) {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
  }

  function formatPct(n) {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  }

  function showMessage(text) {
    message.textContent = text;
    message.hidden = false;
    resultBox.classList.add('calc-result-dim');
  }

  function clearMessage() {
    message.hidden = true;
    message.textContent = '';
    resultBox.classList.remove('calc-result-dim');
  }

  function calculate() {
    if (assetSelect && assetSelect.value !== 'altin') {
      showMessage('Katılım hisseleri için hesaplayıcı henüz eklenmedi — ajuste (bedelsiz sermaye artırımı düzeltmeli) bir veri kaynağı bulunduğunda eklenecek.');
      return;
    }

    var year = yearSelect.value;
    var amount = parseFloat(amountInput.value);

    if (isNaN(amount) || amount <= 0) {
      showMessage('Lütfen sıfırdan büyük, geçerli bir TL tutarı girin.');
      return;
    }
    if (!goldYearStart[year]) {
      showMessage('Lütfen listeden bir yıl seçin.');
      return;
    }

    clearMessage();

    var priceThen = goldYearStart[year];
    var grams = amount / priceThen;
    var valueNow = grams * goldCurrentPrice;
    var profit = valueNow - amount;
    var profitPct = (profit / amount) * 100;

    outGrams.textContent = grams.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' gram';
    outValue.textContent = formatTL(valueNow);
    outProfit.textContent = (profit >= 0 ? '+' : '') + formatTL(profit) + ' (' + (profitPct >= 0 ? '+' : '') + formatPct(profitPct) + ')';
    outProfit.classList.toggle('negative', profit < 0);
  }

  btn.addEventListener('click', calculate);

  var presets = document.querySelectorAll('.calc-preset');
  presets.forEach(function (p) {
    p.addEventListener('click', function () {
      amountInput.value = p.getAttribute('data-amount');
      presets.forEach(function (o) { o.classList.remove('active'); });
      p.classList.add('active');
      calculate();
    });
  });

  calculate();
})();

// FAQ accordion
document.querySelectorAll('.faq-item').forEach(function (item) {
  var btn = item.querySelector('.faq-q');
  var ans = item.querySelector('.faq-a');

  btn.addEventListener('click', function () {
    var isOpen = item.classList.contains('open');

    document.querySelectorAll('.faq-item.open').forEach(function (other) {
      if (other !== item) {
        other.classList.remove('open');
        other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-a').style.maxHeight = null;
      }
    });

    if (isOpen) {
      item.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      ans.style.maxHeight = null;
    } else {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      ans.style.maxHeight = ans.scrollHeight + 'px';
    }
  });
});

// Scroll-reveal
var revealTargets = document.querySelectorAll(
  '.criteria-card, .scope-card, .stock-chip, .report-card, .calc-card, .section-eyebrow, .section-title, .section-lede'
);
revealTargets.forEach(function (el) { el.setAttribute('data-reveal', ''); });

if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 200px 0px' }
  );
  revealTargets.forEach(function (el) { io.observe(el); });
} else {
  revealTargets.forEach(function (el) { el.classList.add('in'); });
}
