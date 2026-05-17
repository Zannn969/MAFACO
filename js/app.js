// MAFACO - Core Application Logic
// ⚠️  Data akun SUDAH DIPINDAH ke js/db.js (UserDB)
// File ini hanya berisi logika UI dan Auth yang memanggil UserDB

const SEED = [
  { id:1, namaFasilitas:'Proyektor Kelas Baru', deskripsi:'Setiap kelas memerlukan proyektor untuk mendukung pembelajaran berbasis digital. Banyak kelas belum memiliki proyektor sehingga KBM kurang optimal.', kategori:'Elektronik', pengajuId:1, pengajuName:'Ahmad Fauzan', tanggal:'2026-04-15', votes:[2,3], status:'pending',   createdAt:'2026-04-15T08:00:00Z' },
  { id:2, namaFasilitas:'AC Ruang Perpustakaan', deskripsi:'Ruang perpustakaan terasa panas sehingga siswa tidak nyaman membaca. Perlu dipasang AC agar suasana belajar lebih kondusif.', kategori:'HVAC', pengajuId:2, pengajuName:'Budi Santoso', tanggal:'2026-04-18', votes:[1,3], status:'approved', createdAt:'2026-04-18T09:30:00Z' },
  { id:3, namaFasilitas:'Kursi Ergonomis Lab Komputer', deskripsi:'Kursi di lab komputer sudah rusak dan tidak ergonomis. Siswa sering mengeluh sakit punggung setelah praktek berlama-lama.', kategori:'Furnitur', pengajuId:3, pengajuName:'Citra Dewi', tanggal:'2026-04-20', votes:[1,2], status:'pending',  createdAt:'2026-04-20T10:00:00Z' },
  { id:4, namaFasilitas:'WiFi Kantin Sekolah', deskripsi:'Siswa sering butuh internet saat istirahat untuk belajar. Pemasangan WiFi di kantin akan sangat membantu akses informasi dan penyelesaian tugas.', kategori:'Jaringan', pengajuId:1, pengajuName:'Ahmad Fauzan', tanggal:'2026-04-22', votes:[2], status:'rejected', createdAt:'2026-04-22T11:00:00Z' },
  { id:5, namaFasilitas:'Papan Tulis Interaktif', deskripsi:'Smartboard untuk menggantikan papan tulis konvensional. Guru dapat menampilkan materi lebih menarik dan interaktif meningkatkan semangat belajar siswa.', kategori:'Elektronik', pengajuId:2, pengajuName:'Budi Santoso', tanggal:'2026-04-25', votes:[1,3], status:'pending',  createdAt:'2026-04-25T13:00:00Z' },
];

// Storage
const S = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k,v) => localStorage.setItem(k, JSON.stringify(v)),
  del: k => localStorage.removeItem(k),
};

function initData() {
  if (!S.get('sf_data')) S.set('sf_data', SEED);
}

// Auth — menggunakan UserDB dari db.js
const Auth = {
  // Ambil semua user dari UserDB (localStorage)
  getUsers() { return (typeof UserDB !== 'undefined') ? UserDB.getAll() : []; },
  login(nama, nisn, password) {
    if (typeof UserDB !== 'undefined') return UserDB.login(nama, nisn, password);
    return {ok:false, msg:'Database belum siap, muat ulang halaman.'};
  },
  logout() { S.del('sf_user'); window.location.href='login.html'; },
  me() { return S.get('sf_user'); },
  require(role=null) {
    const u = this.me();
    if (!u) { window.location.href='login.html'; return null; }
    if (role && u.role!==role) { window.location.href = u.role==='admin' ? 'dashboard-admin.html' : 'dashboard-siswa.html'; return null; }
    return u;
  }
};

const Admin = {
  exportUsers() {
    const users = (typeof UserDB !== 'undefined') ? UserDB.getAll() : Auth.getUsers();
    const siswa = users.filter(u => u.role === 'siswa');
    
    // Create CSV content
    const headers = ['ID', 'Nama Lengkap', 'NISN', 'Kelas'];
    const rows = siswa.map(u => [
      u.id, 
      `"${u.name}"`, 
      `"${u.nisn || '-'}"`, 
      `"${u.kelas || '-'}"`
    ].join(','));
    
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(',') + "\n" + rows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Data_Akun_Siswa_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

// DB
const DB = {
  all() { return S.get('sf_data') || []; },
  byId(id) { return this.all().find(p=>p.id===id); },
  byUser(uid) { return this.all().filter(p=>p.pengajuId===uid); },
  add(d) {
    const all = this.all();
    const id = all.length ? Math.max(...all.map(p=>p.id))+1 : 1;
    const item = {...d, id, votes:[], status:'pending', createdAt:new Date().toISOString()};
    S.set('sf_data', [...all, item]);
    if (typeof pushToFirestore === 'function') pushToFirestore('pengajuan', item);
    return item;
  },
  update(id, patch) {
    const all = this.all(), i = all.findIndex(p=>p.id===id);
    if (i<0) return null;
    all[i] = {...all[i], ...patch};
    S.set('sf_data', all);
    if (typeof pushToFirestore === 'function') pushToFirestore('pengajuan', all[i]);
    return all[i];
  },
  del(id) {
    S.set('sf_data', this.all().filter(p=>p.id!==id));
    if (typeof deleteFromFirestore === 'function') deleteFromFirestore('pengajuan', id);
  },
  vote(pid, uid) {
    const all = this.all(), i = all.findIndex(p=>p.id===pid);
    if (i<0) return {ok:false, msg:'Tidak ditemukan.'};
    if (all[i].votes.includes(uid)) return {ok:false, msg:'Kamu sudah mendukung pengajuan ini!'};
    all[i].votes.push(uid);
    S.set('sf_data', all);
    if (typeof pushToFirestore === 'function') pushToFirestore('pengajuan', all[i]);
    return {ok:true, msg:'Dukungan berhasil diberikan! 👍', votes: all[i].votes.length};
  },
  leaderboard() { return [...this.all()].sort((a,b)=>b.votes.length-a.votes.length); },
  stats() {
    const all = this.all();
    return {
      total: all.length,
      pending: all.filter(p=>p.status==='pending').length,
      approved: all.filter(p=>p.status==='approved').length,
      rejected: all.filter(p=>p.status==='rejected').length,
      topVotes: all.reduce((m,p)=>p.votes.length>(m?.votes?.length||0)?p:m, null),
    };
  }
};

// UI
const UI = {
  toast(msg, type='success') {
    let wrap = document.querySelector('.toast-container');
    if (!wrap) { wrap = document.createElement('div'); wrap.className='toast-container'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className=`toast toast-${type}`;
    const icons={success:'✓',error:'✕',info:'ℹ',warning:'⚠'};
    t.innerHTML=`<span class="toast-icon">${icons[type]||'ℹ'}</span><span class="toast-message">${msg}</span>`;
    wrap.appendChild(t);
    setTimeout(()=>t.classList.add('show'),10);
    setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>t.remove(),300); },3500);
  },
  fmtDate(s) {
    if (!s) return '-';
    return new Date(s).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});
  },
  badge(status) {
    const map={pending:{l:'Menunggu',c:'badge-pending'},approved:{l:'Disetujui',c:'badge-approved'},rejected:{l:'Ditolak',c:'badge-rejected'}};
    const s=map[status]||map.pending;
    return `<span class="badge ${s.c}">${s.l}</span>`;
  },
  catIcon(k) {
    const m={'Elektronik':'💻','Furnitur':'🪑','HVAC':'❄️','Jaringan':'📶','Olahraga':'⚽','Kebersihan':'🧹','Keamanan':'🔒','Lainnya':'📦'};
    return m[k]||'📦';
  },
  confirm(msg) {
    return new Promise(res => {
      const ov = document.createElement('div');
      ov.className='confirm-overlay';
      ov.innerHTML=`<div class="confirm-box"><div class="confirm-icon">⚠️</div><p class="confirm-message">${msg}</p><div class="confirm-actions"><button class="btn btn-ghost" id="cNo">Batal</button><button class="btn btn-danger" id="cYes">Ya, Lanjutkan</button></div></div>`;
      document.body.appendChild(ov);
      setTimeout(()=>ov.classList.add('show'),10);
      const done = v => { ov.classList.remove('show'); setTimeout(()=>ov.remove(),300); res(v); };
      document.getElementById('cYes').onclick = ()=>done(true);
      document.getElementById('cNo').onclick  = ()=>done(false);
    });
  },
  openLightbox(src) {
    let lb = document.getElementById('ui-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'ui-lightbox';
      lb.className = 'lightbox';
      lb.innerHTML = `<button class="lightbox-close" onclick="UI.closeLightbox()"><i class="fas fa-times"></i></button><img id="ui-lightbox-img" src="" alt="Full view"/>`;
      document.body.appendChild(lb);
      lb.addEventListener('click', (e) => { if (e.target === lb) UI.closeLightbox(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lb.classList.contains('show')) UI.closeLightbox(); });
    }
    document.getElementById('ui-lightbox-img').src = src;
    lb.classList.add('show');
  },
  closeLightbox() {
    const lb = document.getElementById('ui-lightbox');
    if (lb) lb.classList.remove('show');
  },
  compressImage(file, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width, height = img.height;
        const max_size = 1000;
        if (width > height && width > max_size) { height *= max_size / width; width = max_size; }
        else if (height > max_size) { width *= max_size / height; height = max_size; }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/webp', 0.75));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

// Sidebar + Dark Mode
function initUI() {
  // Dark mode
  const saved = localStorage.getItem('sf_theme');
  if (saved==='dark') document.documentElement.setAttribute('data-theme','dark');
  const dmBtn = document.getElementById('darkModeToggle');
  if (dmBtn) {
    const update = () => {
      const dark = document.documentElement.getAttribute('data-theme')==='dark';
      dmBtn.innerHTML = dark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    };
    update();
    dmBtn.addEventListener('click', () => {
      const dark = document.documentElement.getAttribute('data-theme')==='dark';
      document.documentElement.setAttribute('data-theme', dark?'light':'dark');
      localStorage.setItem('sf_theme', dark?'light':'dark');
      update();
    });
  }
  // Sidebar
  const tog = document.getElementById('sidebarToggle');
  const sb  = document.getElementById('sidebar');
  const ov  = document.getElementById('sidebarOverlay');
  if (tog&&sb) tog.addEventListener('click',()=>{ sb.classList.toggle('open'); ov&&ov.classList.toggle('show'); });
  if (ov)      ov.addEventListener('click',()=>{ sb.classList.remove('open'); ov.classList.remove('show'); });
}

document.addEventListener('DOMContentLoaded', () => { initData(); initUI(); });
