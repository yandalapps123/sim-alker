// ============================================================================
// API ROUTER UNTUK PWA GITHUB PAGES (SIM-ALKER V.5)
// Tambahkan file ini sebagai file BARU di project Apps Script Anda
// (File > + > Script, beri nama "API_Router"). Code.gs TIDAK perlu diubah.
//
// Frontend di GitHub Pages mengirim POST: { fn: 'namaFungsi', args: [...] }
// Router hanya mengizinkan fungsi di daftar putih (whitelist) di bawah.
// ============================================================================

// Fungsi yang boleh dipanggil TANPA token login
var API_PUBLIC_FUNCTIONS = {
  loginUser: true,
  destroySession: true,
  getDropdownMasterData: true
};

// Fungsi yang WAJIB token valid (argumen pertama = token)
var API_PROTECTED_FUNCTIONS = {
  getAllInitialData: true,
  saveMasterData: true,
  deleteMasterData: true,
  saveTransaction: true,
  deleteTransaction: true,
  saveKendaraanData: true,
  deleteKendaraanData: true,
  updateServisKendaraan: true,
  saveSupabaseSettings: true,
  migrateAllSheetsToSupabase: true
};

// Pemetaan nama -> fungsi (eksplisit, tidak memakai this[fn] agar aman)
function getApiFunctionMap_() {
  return {
    loginUser: loginUser,
    destroySession: destroySession,
    getDropdownMasterData: getDropdownMasterData,
    getAllInitialData: getAllInitialData,
    saveMasterData: saveMasterData,
    deleteMasterData: deleteMasterData,
    saveTransaction: saveTransaction,
    deleteTransaction: deleteTransaction,
    saveKendaraanData: saveKendaraanData,
    deleteKendaraanData: deleteKendaraanData,
    updateServisKendaraan: updateServisKendaraan,
    saveSupabaseSettings: saveSupabaseSettings,
    migrateAllSheetsToSupabase: migrateAllSheetsToSupabase
  };
}

function doPost(e) {
  var out;
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('Request kosong.');
    }
    var body = JSON.parse(e.postData.contents);
    var fnName = String(body.fn || '');
    var args = Array.isArray(body.args) ? body.args : [];

    var isPublic = API_PUBLIC_FUNCTIONS.hasOwnProperty(fnName);
    var isProtected = API_PROTECTED_FUNCTIONS.hasOwnProperty(fnName);
    if (!isPublic && !isProtected) {
      throw new Error("Fungsi '" + fnName + "' tidak diizinkan melalui API.");
    }

    if (isProtected) {
      // Wajib token; mencegah pemanggilan dengan token kosong
      // (beberapa fungsi di Code.gs melewati validasi jika token null)
      var session = validateSession(args[0]);
      if (!session.valid) {
        return jsonOut_({ ok: true, result: { success: false, message: session.message, sessionExpired: true } });
      }
    }

    var fn = getApiFunctionMap_()[fnName];
    var result = fn.apply(null, args);
    out = { ok: true, result: result === undefined ? null : result };
  } catch (err) {
    out = { ok: false, error: (err && err.message) ? err.message : String(err) };
  }
  return jsonOut_(out);
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
