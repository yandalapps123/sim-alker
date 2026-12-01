// ============================================================================
// GAS BRIDGE: Pengganti google.script.run untuk aplikasi di luar Apps Script
// (GitHub Pages / PWA). Setiap panggilan google.script.run.namaFungsi(args)
// dikirim sebagai POST ke Web App GAS (doPost -> API Router).
// Kode aplikasi (Index.html) TIDAK perlu diubah.
// ============================================================================
(function () {
  'use strict';

  var cfg = window.SIM_ALKER_CONFIG || {};
  var API_URL = cfg.GAS_API_URL || '';
  var TIMEOUT = cfg.REQUEST_TIMEOUT_MS || 120000;

  function callServer(fnName, args) {
    if (!API_URL || API_URL.indexOf('GANTI_DENGAN') !== -1) {
      return Promise.reject(new Error('URL Web App GAS belum diisi di config.js'));
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return Promise.reject(new Error('Tidak ada koneksi internet. Data yang tampil adalah data tersimpan (offline).'));
    }

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, TIMEOUT) : null;

    return fetch(API_URL, {
      method: 'POST',
      // text/plain agar tidak memicu CORS preflight (GAS tidak mendukung OPTIONS)
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fnName, args: args }),
      redirect: 'follow',
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        if (!res.ok) throw new Error('Server GAS merespons HTTP ' + res.status);
        return res.text();
      })
      .then(function (text) {
        var data;
        try { data = JSON.parse(text); }
        catch (e) {
          throw new Error('Respons server tidak valid. Pastikan Web App di-deploy dengan akses "Anyone" dan API_Router.gs sudah ditambahkan.');
        }
        if (!data.ok) throw new Error(data.error || 'Terjadi kesalahan di server.');
        return data.result;
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') throw new Error('Permintaan ke server melebihi batas waktu.');
        throw err;
      })
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  function makeRunner(onSuccess, onFailure, userObj) {
    var base = {
      withSuccessHandler: function (fn) { return makeRunner(fn, onFailure, userObj); },
      withFailureHandler: function (fn) { return makeRunner(onSuccess, fn, userObj); },
      withUserObject: function (obj) { return makeRunner(onSuccess, onFailure, obj); }
    };
    return new Proxy(base, {
      get: function (target, prop) {
        if (prop in target) return target[prop];
        if (typeof prop !== 'string') return undefined;
        return function () {
          var args = Array.prototype.slice.call(arguments);
          callServer(prop, args).then(
            function (result) { if (onSuccess) onSuccess(result, userObj); },
            function (err) {
              if (onFailure) onFailure(err, userObj);
              else console.error('[GAS Bridge] ' + prop + ':', err);
            }
          );
        };
      }
    });
  }

  // Jangan timpa jika aplikasi berjalan langsung di dalam Apps Script
  if (typeof window.google === 'undefined' || !window.google.script || !window.google.script.run) {
    window.google = window.google || {};
    window.google.script = window.google.script || {};
    Object.defineProperty(window.google.script, 'run', {
      get: function () { return makeRunner(null, null, undefined); },
      configurable: true
    });
  }
})();
