// Microsoft Clarity — yalnızca çerez onayı verildiğinde yüklenir (KVKK)
function loadClarity() {
  if (window.clarity) return; // zaten yüklendi
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, "clarity", "script", "y2dg8dtv8b");
}

// Çerez onayı (KVKK/GDPR — Google Consent Mode + Clarity)
(function initCookieConsent() {
  var banner = document.getElementById('cookie-banner');
  var acceptBtn = document.getElementById('cookie-accept');
  var rejectBtn = document.getElementById('cookie-reject');
  if (!banner || !acceptBtn || !rejectBtn || typeof window.gtag !== 'function') return;

  var stored = null;
  try { stored = localStorage.getItem('cookie_consent'); } catch (e) { /* localStorage kapalı olabilir */ }

  if (stored === 'granted') {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    loadClarity();
  } else if (stored !== 'denied') {
    banner.hidden = false;
  }

  acceptBtn.addEventListener('click', function () {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    loadClarity();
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

// Getiri hesaplayıcı — Kaynak: piyasadetay.com Gram Altın ve Çeyrek Altın Arşivi (13.08.2026 itibarıyla)
// Not: 2013-2015 gram altın değerleri, piyasadetay'ın kendi belgelediği "1,608 gram çeyrek altın kabulü"
// yöntemiyle (çeyrek altın / 1,608) türetildi — 2016+ için iki kaynak zaten birebir örtüşüyor (doğrulandı).
// Hisseler (ASELS/TUPRS/BIMAS/EREGL): Kaynak bullsyatirim.com (SPK lisanslı aracı kurum), "Düzeltilmiş Fiyatlar"
// (bölünme/bedelsiz-ajuste) esaslı, sitenin kendi yayımladığı 1/2/3/4/5 yıllık getiri yüzdeleri — 14.08.2026 itibarıyla.
var assetData = {
  altin: {
    type: 'price',
    label: 'Gram Altın',
    unit: 'TL',
    unitLabel: 'Tutar (TL)',
    currentPrice: 6742.90,
    yearStart: {
      2013: 89.50, 2014: 85.33, 2015: 89.02, 2016: 99.84, 2017: 131.08,
      2018: 159.87, 2019: 217.94, 2020: 290.35, 2021: 454.10, 2022: 787.82,
      2023: 1096.07, 2024: 1961.23, 2025: 2984.38, 2026: 6010.50
    }
  },
  ceyrek: {
    type: 'price',
    label: 'Çeyrek Altın',
    unit: 'adet',
    unitLabel: 'Adet',
    currentPrice: 10875.98,
    yearStart: {
      2013: 143.91, 2014: 137.21, 2015: 143.14, 2016: 160.55, 2017: 210.77,
      2018: 257.07, 2019: 350.45, 2020: 466.89, 2021: 730.19, 2022: 1266.82,
      2023: 1762.48, 2024: 3153.66, 2025: 4798.88, 2026: 9664.88
    }
  },
  asels: {
    type: 'pct', label: 'ASELS (Aselsan)', unit: 'TL', unitLabel: 'Tutar (TL)',
    changes: { 1: 128.23, 2: 575.29, 3: 885.73, 4: 3099.36, 5: 5013.26 }
  },
  tuprs: {
    type: 'pct', label: 'TUPRS (Tüpraş)', unit: 'TL', unitLabel: 'Tutar (TL)',
    changes: { 1: 144.76, 2: 180.25, 3: 333.85, 4: 1200.90, 5: 3617.77 }
  },
  bimas: {
    type: 'pct', label: 'BIMAS (BİM)', unit: 'TL', unitLabel: 'Tutar (TL)',
    changes: { 1: 44.25, 2: 36.49, 3: 202.99, 4: 649.62, 5: 1115.97 }
  },
  eregl: {
    type: 'pct', label: 'EREGL (Ereğli Demir Çelik)', unit: 'TL', unitLabel: 'Tutar (TL)',
    changes: { 1: 37.18, 2: 55.35, 3: 86.31, 4: 178.12, 5: 347.09 }
  }
};

(function initCalculator() {
  var rowsContainer = document.getElementById('calc-rows');
  var addRowBtn = document.getElementById('calc-add-row');
  var btn = document.getElementById('calc-btn');
  var message = document.getElementById('calc-message');
  var resultBox = document.getElementById('calc-result');
  var breakdown = document.getElementById('calc-breakdown');
  var outCost = document.getElementById('calc-out-cost');
  var outValue = document.getElementById('calc-out-value');
  var outProfit = document.getElementById('calc-out-profit');

  if (!rowsContainer || !btn) return;

  var rowCount = 0;

  function formatTL(n) {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
  }
  function formatPct(n) {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  }
  function formatQty(n, unit) {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + unit;
  }

  function showMessage(text) {
    message.textContent = text;
    message.hidden = false;
    resultBox.classList.add('calc-result-dim');
    breakdown.innerHTML = '';
  }
  function clearMessage() {
    message.hidden = true;
    message.textContent = '';
    resultBox.classList.remove('calc-result-dim');
  }

  function populateYears(select, asset) {
    select.innerHTML = '';
    if (asset.type === 'pct') {
      Object.keys(asset.changes).sort(function (a, b) { return a - b; }).forEach(function (n) {
        var opt = document.createElement('option');
        opt.value = n;
        opt.textContent = n + ' yıl önce';
        select.appendChild(opt);
      });
    } else {
      Object.keys(asset.yearStart).sort().forEach(function (year) {
        var opt = document.createElement('option');
        opt.value = year;
        opt.textContent = year + ' başı';
        select.appendChild(opt);
      });
    }
  }

  function createRow(defaultAsset) {
    rowCount++;
    var row = document.createElement('div');
    row.className = 'calc-row';
    row.setAttribute('data-row', '');

    var assetSelect = document.createElement('select');
    assetSelect.className = 'calc-row-asset';
    assetSelect.setAttribute('aria-label', 'Varlık');
    Object.keys(assetData).forEach(function (key) {
      var opt = document.createElement('option');
      opt.value = key;
      opt.textContent = assetData[key].label;
      assetSelect.appendChild(opt);
    });
    assetSelect.value = defaultAsset || 'altin';

    var yearSelect = document.createElement('select');
    yearSelect.className = 'calc-row-year';
    yearSelect.setAttribute('aria-label', 'Alım yılı');

    var amountInput = document.createElement('input');
    amountInput.type = 'number';
    amountInput.className = 'calc-row-amount';
    amountInput.min = '0.01';
    amountInput.step = 'any';

    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'calc-row-remove';
    removeBtn.setAttribute('aria-label', 'Satırı kaldır');
    removeBtn.textContent = '×';

    function syncUnit() {
      var asset = assetData[assetSelect.value];
      if (asset) {
        amountInput.placeholder = asset.unitLabel;
        populateYears(yearSelect, asset);
        if (asset.type !== 'pct' && asset.yearStart['2018']) yearSelect.value = '2018';
      }
    }
    assetSelect.addEventListener('change', syncUnit);
    syncUnit();

    removeBtn.addEventListener('click', function () {
      if (rowsContainer.children.length <= 1) return;
      row.remove();
      updateRemoveButtons();
    });

    row.appendChild(assetSelect);
    row.appendChild(yearSelect);
    row.appendChild(amountInput);
    row.appendChild(removeBtn);
    return row;
  }

  function updateRemoveButtons() {
    var onlyOne = rowsContainer.children.length <= 1;
    rowsContainer.querySelectorAll('.calc-row-remove').forEach(function (b) {
      b.disabled = onlyOne;
    });
  }

  function addRow(defaultAsset) {
    rowsContainer.appendChild(createRow(defaultAsset));
    updateRemoveButtons();
  }

  addRow('altin');
  rowsContainer.querySelector('.calc-row-amount').value = 1000;

  addRowBtn.addEventListener('click', function () { addRow('altin'); });

  function calculate() {
    var rows = Array.prototype.slice.call(rowsContainer.querySelectorAll('.calc-row'));
    var entries = [];

    for (var i = 0; i < rows.length; i++) {
      var assetKey = rows[i].querySelector('.calc-row-asset').value;
      var year = rows[i].querySelector('.calc-row-year').value;
      var amount = parseFloat(rows[i].querySelector('.calc-row-amount').value);

      if (isNaN(amount) || amount <= 0) {
        showMessage('Lütfen her satır için sıfırdan büyük, geçerli bir değer girin.');
        return;
      }
      var asset = assetData[assetKey];
      if (!asset) {
        showMessage('Lütfen her satır için listeden bir varlık seçin.');
        return;
      }

      var cost, valueNow, detail, periodLabel;
      if (asset.type === 'pct') {
        var pct = asset.changes[year];
        if (pct === undefined) { showMessage('Lütfen her satır için listeden bir süre seçin.'); return; }
        cost = amount;
        valueNow = amount * (1 + pct / 100);
        periodLabel = year + ' yıl önce';
        detail = (pct >= 0 ? '+' : '') + formatPct(pct) + ' getiri';
      } else {
        var priceThen = asset.yearStart[year];
        if (!priceThen) { showMessage('Lütfen her satır için listeden bir yıl seçin.'); return; }
        var qty;
        if (asset.unit === 'TL') { cost = amount; qty = amount / priceThen; }
        else { qty = amount; cost = amount * priceThen; }
        valueNow = qty * asset.currentPrice;
        periodLabel = year + ' başı';
        detail = formatQty(qty, asset.unit === 'TL' ? 'gram' : 'adet');
      }

      entries.push({ label: asset.label, period: periodLabel, detail: detail, cost: cost, valueNow: valueNow });
    }

    clearMessage();

    var totalCost = 0, totalValue = 0;
    breakdown.innerHTML = '';
    entries.forEach(function (e) {
      totalCost += e.cost;
      totalValue += e.valueNow;
      var profit = e.valueNow - e.cost;
      var row = document.createElement('div');
      row.className = 'calc-breakdown-row';
      row.innerHTML = '<span>' + e.period + ' · ' + e.label + ' (' + e.detail + ')</span>' +
        '<span class="' + (profit < 0 ? 'negative' : '') + '">' + (profit >= 0 ? '+' : '') + formatTL(profit) + '</span>';
      breakdown.appendChild(row);
    });

    var totalProfit = totalValue - totalCost;
    var totalPct = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;

    outCost.textContent = formatTL(totalCost);
    outValue.textContent = formatTL(totalValue);
    outProfit.textContent = (totalProfit >= 0 ? '+' : '') + formatTL(totalProfit) + ' (' + (totalPct >= 0 ? '+' : '') + formatPct(totalPct) + ')';
    outProfit.classList.toggle('negative', totalProfit < 0);
  }

  btn.addEventListener('click', calculate);
  calculate();
})();

// Arındırma hesaplayıcı
(function initArindirma() {
  var btn = document.getElementById('ar-btn');
  var oranInput = document.getElementById('ar-oran');
  var tutarInput = document.getElementById('ar-tutar');
  var sureInput = document.getElementById('ar-sure');
  var message = document.getElementById('ar-message');
  var resultBox = document.getElementById('ar-result');
  var out = document.getElementById('ar-out');
  if (!btn) return;

  function formatTL(n) {
    return n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL';
  }
  function showMessage(text) {
    message.textContent = text;
    message.hidden = false;
    resultBox.classList.add('calc-result-dim');
  }
  function clearMessage() {
    message.hidden = true;
    resultBox.classList.remove('calc-result-dim');
  }

  btn.addEventListener('click', function () {
    var oran = parseFloat(oranInput.value);
    var tutar = parseFloat(tutarInput.value);
    var sure = parseFloat(sureInput.value);

    if (isNaN(oran) || oran < 0 || oran > 100) {
      showMessage('Lütfen KAP\'tan bulduğunuz mahzurlu gelir oranını (0-100 arası bir yüzde) girin.');
      return;
    }
    if (isNaN(tutar) || tutar <= 0) {
      showMessage('Lütfen geçerli bir portföy değeri girin.');
      return;
    }
    if (isNaN(sure) || sure <= 0) {
      sure = 6;
    }
    if (sure > 6) sure = 6;

    clearMessage();
    var tutarArindirma = tutar * (oran / 100) * (sure / 6);
    out.textContent = formatTL(tutarArindirma);
  });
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
