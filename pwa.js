// ============================================================================
// PWA: Registrasi Service Worker, tombol Install, & indikator Offline
// ============================================================================
(function () {
  'use strict';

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

  // ----- Tombol Install -----
  var deferredPrompt = null;
  var btn = document.createElement('button');
  btn.id = 'pwaInstallBtn';
  btn.type = 'button';
  btn.className = 'no-print';
  btn.innerHTML = '<i class="fa-solid fa-download"></i> Install Aplikasi';
  btn.style.cssText = 'display:none;position:fixed;bottom:16px;right:16px;z-index:60;padding:10px 16px;border-radius:14px;border:0;' +
    'background:linear-gradient(90deg,#003B5C,#005082,#00A2E8);color:#fff;font:700 12px "Plus Jakarta Sans",sans-serif;' +
    'box-shadow:0 10px 25px -5px rgba(0,80,130,.45);cursor:pointer;gap:6px;align-items:center';

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    btn.style.display = 'inline-flex';
  });
  btn.addEventListener('click', function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.finally(function () {
      deferredPrompt = null;
      btn.style.display = 'none';
    });
  });
  window.addEventListener('appinstalled', function () { btn.style.display = 'none'; });

  // ----- Banner Offline -----
  var banner = document.createElement('div');
  banner.className = 'no-print';
  banner.innerHTML = '<i class="fa-solid fa-wifi"></i> Mode Offline &mdash; menampilkan data tersimpan terakhir';
  banner.style.cssText = 'display:none;position:fixed;top:0;left:0;right:0;z-index:70;padding:6px 12px;text-align:center;' +
    'background:#f59e0b;color:#1e293b;font:700 11px "Plus Jakarta Sans",sans-serif';
  function updateOnline() { banner.style.display = navigator.onLine ? 'none' : 'block'; }
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);

  document.addEventListener('DOMContentLoaded', function () {
    document.body.appendChild(btn);
    document.body.appendChild(banner);
    updateOnline();
  });
})();
