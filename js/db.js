// ======================================================
// MAFACO – Database Layer (Firebase Firestore Integration)
// ======================================================

// ── FIREBASE CONFIG ──────────────────────────────────
// PETUNJUK SETUP FIREBASE:
// 1. Buat project di https://console.firebase.google.com/
// 2. Aktifkan "Firestore Database" (Pilih mode Test/Production)
// 3. Daftarkan "Web App", lalu salin konfigurasi `firebaseConfig` Anda.
// 4. Ganti isi FIREBASE_CONFIG di bawah ini dengan milik Anda!

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAValUc53nRc5CMe0SVNJTZjyvs8t33CTM",
  authDomain: "mafaco.firebaseapp.com",
  projectId: "mafaco",
  storageBucket: "mafaco.firebasestorage.app",
  messagingSenderId: "266915415974",
  appId: "1:266915415974:web:fc02dd7b9a1a9e4d0b7167"
};

const IS_FIREBASE_ENABLED = FIREBASE_CONFIG.apiKey !== "GANTI_DENGAN_API_KEY_ANDA";
// ── DYNAMIC FIREBASE LOADER ──────────────────────────
if (IS_FIREBASE_ENABLED) {
  document.write('<script src="https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js"><\/script>');
  document.write('<script src="https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore-compat.js"><\/script>');
  
  window.addEventListener('load', () => {
    if (window.firebase) {
      firebase.initializeApp(FIREBASE_CONFIG);
      window.firestoreDB = firebase.firestore();
      console.log("✅ Firebase Firestore Berhasil Terhubung!");
      
      // Auto-sync Firestore ke LocalStorage (Real-time listener)
      syncCollection('users', 'mafaco_users');
      syncCollection('photos', 'mafaco_photos');
      syncCollection('pengajuan', 'sf_data');
    }
  });
}

function syncCollection(collectionName, localKey) {
  window.firestoreDB.collection(collectionName).onSnapshot(snapshot => {
    const data = snapshot.docs.map(doc => ({ ...doc.data(), _docId: doc.id }));
    
    // Mencegah Firestore kosong menghapus data lokal akun!
    // Jika Firestore kosong, kita 'seed' (isi) dengan daftar awal.
    if (data.length === 0 && collectionName === 'users') {
      console.log("Firestore kosong! Menyalin akun awal ke Firebase...");
      INITIAL_USERS.forEach(user => pushToFirestore('users', user));
      return; // Hentikan eksekusi, onSnapshot akan terpanggil lagi setelah disalin
    }

    data.sort((a,b) => a.id - b.id);
    localStorage.setItem(localKey, JSON.stringify(data));
    
    // Auto-refresh UI jika fungsi render ada di halaman
    if (typeof renderCards === 'function') renderCards();
    if (typeof renderGallery === 'function') renderGallery();
    if (typeof render === 'function') render();
    if (typeof renderTable === 'function') renderTable();
    if (typeof renderStats === 'function') renderStats();
  });
}

function pushToFirestore(collectionName, item) {
  if (IS_FIREBASE_ENABLED && window.firestoreDB) {
    const docId = item._docId || item.id.toString();
    window.firestoreDB.collection(collectionName).doc(docId).set(item, {merge: true});
  }
}

function deleteFromFirestore(collectionName, id) {
  if (IS_FIREBASE_ENABLED && window.firestoreDB) {
    window.firestoreDB.collection(collectionName).doc(id.toString()).delete();
  }
}

// ── DATA AKUN AWAL ───────────────────────────────────
const INITIAL_USERS = [
  { id: 99, role: 'admin', name: 'Aruji Yahya, S.Pd', password: 'ARJND29', nisn: 'ARJND29', avatar: 'AY' },
  { id: 1,  role: 'siswa', name: 'AHMAD RAZAN ALAUDIN ALFARUQ',          password: 'BNYCM7', nisn: '0101019483', kelas: 'Kelas X-5', avatar: 'AH' },
  { id: 2,  role: 'siswa', name: "AHNAF YAFI' MUSA",                     password: '0Q9NHT', nisn: '3091799011', kelas: 'Kelas X-5', avatar: 'AH' },
  { id: 3,  role: 'siswa', name: "AILEEN NA'IL ASFA BAHIYYAH",           password: '4X5C9V', nisn: '0104092843', kelas: 'Kelas X-5', avatar: 'AI' },
  { id: 4,  role: 'siswa', name: 'AISYAH ESKA QUROTUL AINI',             password: '2P0NH6', nisn: '3095142080', kelas: 'Kelas X-5', avatar: 'AI' },
  { id: 5,  role: 'siswa', name: 'ALIFA FIRDANIA ANINDYASARI',           password: 'KX6W28', nisn: '0103462270', kelas: 'Kelas X-5', avatar: 'AL' },
  { id: 6,  role: 'siswa', name: "ANNISA' NUR AFNIKA",                   password: '23ZCTW', nisn: '3095910980', kelas: 'Kelas X-5', avatar: 'AN' },
  { id: 7,  role: 'siswa', name: 'CLORINDA RAFISHA AUDIASTUTI',          password: 'SM2KZW', nisn: '3102394886', kelas: 'Kelas X-5', avatar: 'CL' },
  { id: 8,  role: 'siswa', name: 'DIANA FATIMATUZ ZAHRA',                password: '72HSBN', nisn: '3099133874', kelas: 'Kelas X-5', avatar: 'DI' },
  { id: 9,  role: 'siswa', name: 'FAHIMA NIHAYATUS SHAFIRA',             password: 'VT3B2R', nisn: '0093906958', kelas: 'Kelas X-5', avatar: 'FA' },
  { id: 10, role: 'siswa', name: 'FAIZ ZULFAHMI NASRULLAH',              password: 'YR2XTD', nisn: '0091901860', kelas: 'Kelas X-5', avatar: 'FA' },
  { id: 11, role: 'siswa', name: 'FAJRIKA MALISDA KARDINA',              password: '00JQGX', nisn: '3102071141', kelas: 'Kelas X-5', avatar: 'FA' },
  { id: 12, role: 'siswa', name: 'GENDIS TADYAVEDA TSAWABULKHAIR',       password: '3FSW6B', nisn: '0106739317', kelas: 'Kelas X-5', avatar: 'GE' },
  { id: 13, role: 'siswa', name: 'INNEKE ALYA KAMALIN',                  password: '3TCVRK', nisn: '0102596980', kelas: 'Kelas X-5', avatar: 'IN' },
  { id: 14, role: 'siswa', name: 'IZZA RAHMANIA HANIFA',                 password: 'ZD67TJ', nisn: '3096931081', kelas: 'Kelas X-5', avatar: 'IZ' },
  { id: 15, role: 'siswa', name: 'JIBRILLIANT MUHAMMAD ZAKKY',           password: 'R15CB6', nisn: '0105017602', kelas: 'Kelas X-5', avatar: 'JI' },
  { id: 16, role: 'siswa', name: 'KAFKA GHIFARI AHRIYAN',                password: 'SBN92Y', nisn: '0104017228', kelas: 'Kelas X-5', avatar: 'KA' },
  { id: 17, role: 'siswa', name: 'KARTIKA ZAHROTUL HUMAIROH',            password: '8SZ0KN', nisn: '3098127909', kelas: 'Kelas X-5', avatar: 'KA' },
  { id: 18, role: 'siswa', name: 'KEYSHA EVELYN AQILA BELVANA',          password: '7Y8MV6', nisn: '0111376900', kelas: 'Kelas X-5', avatar: 'KE' },
  { id: 19, role: 'siswa', name: 'MAULIDA ZAKIYAH NURJIHAN',             password: 'QY21J4', nisn: '0109213717', kelas: 'Kelas X-5', avatar: 'MA' },
  { id: 20, role: 'siswa', name: 'MOCHAMMAD SABILILLAH MAHENDRA PERMANA',password: 'K8B70G', nisn: '3098703485', kelas: 'Kelas X-5', avatar: 'MO' },
  { id: 21, role: 'siswa', name: 'MOHAMMAD ARDAN FIRDAUS',               password: 'HM789K', nisn: '0095255078', kelas: 'Kelas X-5', avatar: 'MO' },
  { id: 22, role: 'siswa', name: 'MUHAMMAD ADITYA PRAYOGA',              password: 'YBGH4V', nisn: '0093306931', kelas: 'Kelas X-5', avatar: 'MU' },
  { id: 23, role: 'siswa', name: 'MUHAMMAD FARIS AL-KARIMI NAWAWI',      password: 'YG01JH', nisn: '3091423779', kelas: 'Kelas X-5', avatar: 'MU' },
  { id: 24, role: 'siswa', name: 'MUHAMMAD FIKRI ASSHIDIQI',             password: 'VRGDMT', nisn: '0093092554', kelas: 'Kelas X-5', avatar: 'MU' },
  { id: 25, role: 'siswa', name: 'MUHAMMAD HAFIZUDDIN ZUHRI',            password: 'MBR3Q4', nisn: '0092994125', kelas: 'Kelas X-5', avatar: 'MU' },
  { id: 26, role: 'siswa', name: 'NAILA AZAHRA PUTRI KRISANTI',         password: 'DVB6MY', nisn: '0101710263', kelas: 'Kelas X-5', avatar: 'NA' },
  { id: 27, role: 'siswa', name: 'NAMIAH MEISYAH WIBOWO',               password: '4W7JHC', nisn: '0097173202', kelas: 'Kelas X-5', avatar: 'NA' },
  { id: 28, role: 'siswa', name: 'NARIMA ANTIKA DEWI',                  password: 'GP8KMB', nisn: '3109654650', kelas: 'Kelas X-5', avatar: 'NA' },
  { id: 29, role: 'siswa', name: "NIDA' NUR FADLIN",                    password: '21BTS7', nisn: '0091622657', kelas: 'Kelas X-5', avatar: 'NI' },
  { id: 30, role: 'siswa', name: "RAVI' HAFIZ ELWANDA",                 password: 'NMSGQT', nisn: '0091479032', kelas: 'Kelas X-5', avatar: 'RA' },
  { id: 31, role: 'siswa', name: 'REVA LINGGA SYAMSIYA',                password: 'HWNG68', nisn: '0094230114', kelas: 'Kelas X-5', avatar: 'RE' },
  { id: 32, role: 'siswa', name: 'SAFINATAN NAJAH AL INDONESIA',        password: 'KX4C9Q', nisn: '0106132248', kelas: 'Kelas X-5', avatar: 'SA' },
  { id: 33, role: 'siswa', name: 'SALSABILA ZAHRANI',                   password: 'CH0693', nisn: '3094885645', kelas: 'Kelas X-5', avatar: 'SA' },
  { id: 34, role: 'siswa', name: 'VANETA NAEVA ANNABELLE',              password: 'G7352Q', nisn: '0105013792', kelas: 'Kelas X-5', avatar: 'VA' },
  { id: 35, role: 'siswa', name: 'VANIA LUNETA SAYEKTI',                password: 'MP7W91', nisn: '3096880672', kelas: 'Kelas X-5', avatar: 'VA' },
  { id: 36, role: 'siswa', name: 'YARDAN OKTAVIAN KUSUMA PUTRA',        password: 'KQ2TY0', nisn: '0097851950', kelas: 'Kelas X-5', avatar: 'YA' }
];

// ── STORAGE HELPER ────────────────────────────────────
const Store = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  del: k => localStorage.removeItem(k),
};

// ── USER DATABASE (LocalStorage-backed, siap migrasi ke Firebase) ─
const UserDB = {
  // Inisialisasi data akun ke localStorage jika belum ada
  init() {
    const localUsers = Store.get('mafaco_users');
    // Force reset if missing or if data is corrupted/truncated from previous glitch
    if (!localUsers || !Array.isArray(localUsers) || localUsers.length < INITIAL_USERS.length) {
      Store.set('mafaco_users', INITIAL_USERS);
      console.log('[UserDB] Data akun di-seed / dipulihkan ke localStorage');
    }
  },

  // Ambil semua user
  getAll() {
    return Store.get('mafaco_users') || INITIAL_USERS;
  },

  // Cari user by ID
  getById(id) {
    return this.getAll().find(u => u.id === id) || null;
  },

  // Cari user by NISN
  getByNisn(nisn) {
    return this.getAll().find(u => u.nisn === nisn) || null;
  },

  // Login
  login(nama, nisn, password) {
    const users = this.getAll();
    const u = users.find(u => u.name.toUpperCase() === nama.toUpperCase() && u.nisn === nisn && u.password === password);
    if (u) {
      const sess = { ...u };
      delete sess.password;
      Store.set('sf_user', sess);
      return { ok: true, user: sess };
    }
    return { ok: false, msg: 'Nama, NISN, atau password tidak sesuai.' };
  },

  // Tambah user baru (admin)
  add(userData) {
    const all = this.getAll();
    const newId = all.length ? Math.max(...all.map(u => u.id)) + 1 : 1;
    const newUser = {
      id: newId,
      role: 'siswa',
      avatar: userData.name.substring(0, 2).toUpperCase(),
      ...userData,
    };
    Store.set('mafaco_users', [...all, newUser]);
    if (typeof pushToFirestore === 'function') pushToFirestore('users', newUser);
    return newUser;
  },

  // Hapus user (admin)
  remove(id) {
    const filtered = this.getAll().filter(u => u.id !== id);
    Store.set('mafaco_users', filtered);
    if (typeof deleteFromFirestore === 'function') deleteFromFirestore('users', id);
  },

  // Update user (admin)
  update(id, patch) {
    const all = this.getAll();
    const idx = all.findIndex(u => u.id === id);
    if (idx < 0) return null;
    all[idx] = { ...all[idx], ...patch };
    Store.set('mafaco_users', all);
    if (typeof pushToFirestore === 'function') pushToFirestore('users', all[idx]);
    return all[idx];
  },

  // Reset ke data awal (admin only)
  reset() {
    Store.set('mafaco_users', INITIAL_USERS);
  }
};

// ── PHOTO DATABASE (LocalStorage-backed, siap migrasi ke Firebase) ─
const PhotoDB = {
  // Tambah foto baru
  add(photoData) {
    const all = this.getAll();
    const newId = all.length ? Math.max(...all.map(p => p.id)) + 1 : 1;
    const photo = {
      id: newId,
      uploadedAt: new Date().toISOString(),
      likes: [],
      ...photoData,
    };
    Store.set('mafaco_photos', [...all, photo]);
    if (typeof pushToFirestore === 'function') pushToFirestore('photos', photo);
    return photo;
  },

  // Ambil semua foto
  getAll() {
    return Store.get('mafaco_photos') || [];
  },

  // Ambil foto by user
  getByUser(userId) {
    return this.getAll().filter(p => p.uploadedBy === userId);
  },

  // Hapus foto
  remove(id) {
    Store.set('mafaco_photos', this.getAll().filter(p => p.id !== id));
    if (typeof deleteFromFirestore === 'function') deleteFromFirestore('photos', id);
  },

  // Like/unlike foto
  toggleLike(photoId, userId) {
    const all = this.getAll();
    const idx = all.findIndex(p => p.id === photoId);
    if (idx < 0) return { ok: false };
    const likes = all[idx].likes || [];
    if (likes.includes(userId)) {
      all[idx].likes = likes.filter(id => id !== userId);
    } else {
      all[idx].likes = [...likes, userId];
    }
    Store.set('mafaco_photos', all);
    if (typeof pushToFirestore === 'function') pushToFirestore('photos', all[idx]);
    return { ok: true, liked: all[idx].likes.includes(userId), count: all[idx].likes.length };
  },
};

// Inisialisasi UserDB saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => UserDB.init());
