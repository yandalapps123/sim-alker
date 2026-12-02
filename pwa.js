// ============================================================================
// PWA: Registrasi Service Worker, tombol Install (selalu tersedia), & indikator Offline
// v2 - Tombol install tetap tampil walau browser tidak mengirim "beforeinstallprompt"
//      (mis. Brave, sudah pernah ditolak, iPhone). Jika tidak bisa install otomatis,
//      tombol menampilkan panduan install manual sesuai browser.
// ============================================================================
(function () {
  'use strict';

  var HIDE_KEY = 'sim_alker_install_hidden_until';
  var deferredPrompt = null;

  // ----- Service Worker -----
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').then(function (reg) {
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller && window.Swal) {
              Swal.fire({
                toast: true, position: 'bottom-end', icon: 'info',
                title: 'Versi baru tersedia', text: 'Muat ulang untuk memperbarui.',
                showConfirmButton: true, confirmButtonText: 'Muat Ulang'
              }).then(function (r) { if (r.isConfirmed) location.reload(); });
            }
          });
        });
      }).catch(function (e) { console.warn('SW gagal didaftarkan:', e); });
    });
  }

  // ----- Deteksi lingkungan -----
  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isBrave = !!(navigator.brave);
  var isEdge = /Edg\//.test(ua);
  var isFirefox = /Firefox\//.test(ua);
  var isSafariMac = !isIOS && /Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);

  function hiddenByUser() {
    try { return Number(localStorage.getItem(HIDE_KEY) || 0) > Date.now(); } catch (e) { return false; }
  }

  // ----- Tombol Install -----
  var wrap = document.createElement('div');
  wrap.className = 'no-print';
  wrap.id = 'pwaInstallWrap';
  wrap.style.cssText = 'display:none;position:fixed;bottom:16px;right:16px;z-index:65;align-items:center;gap:6px';

  var btn = document.createElement('button');
  btn.id = 'pwaInstallBtn';
  btn.type = 'button';
  btn.innerHTML = '<i class="fa-solid fa-download"></i> Install Aplikasi';
  btn.style.cssText = 'display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:14px;border:0;' +
    'background:linear-gradient(90deg,#003B5C,#005082,#00A2E8);color:#fff;font:700 13px "Plus Jakarta Sans",sans-serif;' +
    'box-shadow:0 10px 25px -5px rgba(0,80,130,.45);cursor:pointer';

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Sembunyikan tombol install');
  closeBtn.title = 'Sembunyikan 7 hari';
  closeBtn.innerHTML = '&times;';
  closeBtn.style.cssText = 'width:32px;height:32px;border-radius:999px;border:0;background:rgba(15,23,42,.65);color:#fff;' +
    'font:700 18px/1 sans-serif;cursor:pointer';

  wrap.appendChild(btn);
  wrap.appendChild(closeBtn);

  function refreshButton() {
    var show = !isStandalone() && !hiddenByUser();
    wrap.style.display = show ? 'inline-flex' : 'none';
  }

  function manualGuide() {
    var steps;
    if (isIOS) {
      steps = '<ol style="text-align:left;line-height:1.7;margin:0;padding-left:18px">' +
        '<li>Buka halaman ini di <b>Safari</b>.</li>' +
        '<li>Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</li>' +
        '<li>Pilih <b>Tambahkan ke Layar Utama</b> (Add to Home Screen).</li>' +
        '<li>Ketuk <b>Tambah</b>.</li></ol>';
    } else if (isAndroid) {
      steps = '<ol style="text-align:left;line-height:1.7;margin:0;padding-left:18px">' +
        '<li>Ketuk menu <b>&#8942;</b> (titik tiga) di pojok kanan atas browser.</li>' +
        '<li>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</li>' +
        '<li>Ketuk <b>Instal</b>.</li></ol>';
    } else if (isBrave) {
      steps = '<ol style="text-align:left;line-height:1.7;margin:0;padding-left:18px">' +
        '<li>Klik menu <b>&#9776;</b> di pojok kanan atas Brave.</li>' +
        '<li>Pilih <b>Save and share</b> (Simpan dan bagikan) &rarr; <b>Install page as app</b>.<br>' +
        '<span style="font-size:12px;color:#64748b">Versi lama: More tools &rarr; Create shortcut &rarr; centang <i>Open as window</i>.</span></li>' +
        '<li>Klik <b>Install</b>.</li></ol>';
    } else if (isEdge) {
      steps = '<ol style="text-align:left;line-height:1.7;margin:0;padding-left:18px">' +
        '<li>Klik menu <b>&middot;&middot;&middot;</b> di pojok kanan atas Edge.</li>' +
        '<li>Pilih <b>Apps</b> &rarr; <b>Install this site as an app</b>.</li>' +
        '<li>Klik <b>Install</b>.</li></ol>';
    } else if (isFirefox || isSafariMac) {
      steps = '<p style="text-align:left;margin:0">Browser ini belum mendukung install aplikasi web. ' +
        'Silakan buka link ini di <b>Google Chrome</b> atau <b>Microsoft Edge</b>, lalu klik tombol Install Aplikasi lagi.</p>';
    } else {
      steps = '<ol style="text-align:left;line-height:1.7;margin:0;padding-left:18px">' +
        '<li>Klik ikon <b>Install</b> (monitor dengan panah) di ujung kanan address bar, <b>atau</b></li>' +
        '<li>Klik menu <b>&#8942;</b> &rarr; <b>Cast, save and share</b> &rarr; <b>Install page as app</b>.</li>' +
        '<li>Klik <b>Install</b>.</li></ol>';
    }
    if (window.Swal) {
      Swal.fire({
        title: 'Install SIM-ALKER',
        html: '<div style="font-size:14px">' + steps + '</div>' +
          '<p style="font-size:12px;color:#64748b;margin-top:14px">Jika sudah ter-install, buka dari ikon SIM-ALKER di desktop / layar utama.</p>',
        icon: 'info',
        confirmButtonText: 'Mengerti',
        confirmButtonColor: '#005082'
      });
    } else {
      alert('Install SIM-ALKER: gunakan menu browser > Install aplikasi / Tambahkan ke layar utama.');
    }
  }

  btn.addEventListener('click', function () {
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      p.prompt();
      p.userChoice.then(function (choice) {
        if (choice && choice.outcome === 'accepted') wrap.style.display = 'none';
      }).catch(function () {});
    } else {
      manualGuide();
    }
  });

  closeBtn.addEventListener('click', function () {
    try { localStorage.setItem(HIDE_KEY, String(Date.now() + 7 * 24 * 3600 * 1000)); } catch (e) {}
    wrap.style.display = 'none';
  });

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    refreshButton();
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    wrap.style.display = 'none';
  });
  if (window.matchMedia) {
    var mq = window.matchMedia('(display-mode: standalone)');
    if (mq.addEventListener) mq.addEventListener('change', refreshButton);
  }

  // Bisa dipanggil dari mana saja, mis. tombol di menu: window.SimAlkerInstall()
  window.SimAlkerInstall = function () { btn.click(); };

  // ----- Banner Offline -----
  var banner = document.createElement('div');
  banner.className = 'no-print';
  banner.innerHTML = '<i class="fa-solid fa-wifi"></i> Mode Offline &mdash; menampilkan data tersimpan terakhir';
  banner.style.cssText = 'display:none;position:fixed;top:0;left:0;right:0;z-index:70;padding:6px 12px;text-align:center;' +
    'background:#f59e0b;color:#1e293b;font:700 11px "Plus Jakarta Sans",sans-serif';
  function updateOnline() { banner.style.display = navigator.onLine ? 'none' : 'block'; }
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);

  function mount() {
    document.body.appendChild(wrap);
    document.body.appendChild(banner);
    refreshButton();
    updateOnline();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
