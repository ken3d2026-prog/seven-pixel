'use strict';

/* =========================================================
   Seven Pixel — Class Profile Script
   ========================================================= */

const DATA_URL = './data/students.json';

const CARD_GRADIENTS = [
  'from-violet-400 to-indigo-600',
  'from-cyan-300 to-blue-600',
  'from-fuchsia-400 to-violet-600',
];

const state = {
  students: [],
  revealObserver: null,
};

/**
 * Shorthand selector untuk mengambil satu elemen DOM.
 */
const $ = (selector) => document.querySelector(selector);

/**
 * Escape karakter HTML untuk mencegah XSS saat merender data dinamis.
 */
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return map[char];
  });
}

/**
 * Perbarui label jumlah anggota yang tampil.
 */
function updateMemberCount(count) {
  const counterEl = $('#member-count');
  if (counterEl) {
    counterEl.textContent = `${String(count).padStart(2, '0')} MEMBERS`;
  }
}

/**
 * Aktifkan efek tilt 3D saat kursor berada di atas kartu.
 */
function bindTiltEffect() {
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
      const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

      card.style.transform =
        `perspective(900px) rotateX(${-offsetY * 8}deg) rotateY(${offsetX * 8}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  });
}

/**
 * Amati elemen dengan class .reveal agar animasi muncul saat di-scroll.
 */
function observeReveal() {
  if (!state.revealObserver) {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach((el) => {
        el.classList.add('visible');
      });
      return;
    }

    state.revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
  }

  document.querySelectorAll('.reveal:not(.visible)').forEach((el) => {
    state.revealObserver.observe(el);
  });
}

/**
 * Render daftar kartu siswa ke dalam #student-grid.
 */
function renderStudents(items) {
  const grid = $('#student-grid');
  if (!grid) return;

  const list = Array.isArray(items) ? items : [];
  updateMemberCount(list.length);

  if (list.length === 0) {
    grid.innerHTML =
      '<p class="text-white/40 col-span-full">Tidak ada siswa yang cocok.</p>';
    return;
  }

  grid.innerHTML = list
    .map((student, index) => {
      const gradient = CARD_GRADIENTS[index % CARD_GRADIENTS.length];
      const displayName = student.name || 'Tanpa Nama';
      const nickname = student.nickname || '';
      const initial = (nickname || displayName).trim().slice(0, 1).toUpperCase() || '?';
      const memberId = String(student.id ?? index + 1).padStart(3, '0');
      const role = student.role || 'Anggota';
      const quote = student.quote || '';

      return `
        <article class="tilt glass rounded-2xl p-6" data-tilt>
          <div class="tilt-inner">
            <div class="flex justify-between items-start">
              <div class="w-14 h-14 rounded-2xl grid place-items-center text-xl font-bold bg-gradient-to-br ${gradient} text-white">
                ${escapeHtml(initial)}
              </div>
              <span class="mono text-[10px] text-white/30">SP / ${escapeHtml(memberId)}</span>
            </div>

            <p class="text-xs text-cyan-200 mono mt-6">${escapeHtml(role)}</p>
            <h3 class="text-xl font-bold mt-1">${escapeHtml(displayName)}</h3>
            <p class="text-sm text-white/45">${escapeHtml(nickname)}</p>

            ${
              quote
                ? `<div class="mt-5 pt-4 border-t border-white/10 text-sm text-white/55 italic">“${escapeHtml(quote)}”</div>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');

  bindTiltEffect();
}

/**
 * Render daftar kartu aktivitas kelas ke dalam #activity-grid.
 */
function renderActivities(items) {
  const grid = $('#activity-grid');
  if (!grid) return;

  const list = Array.isArray(items) ? items : [];

  if (list.length === 0) {
    grid.innerHTML =
      '<p class="text-white/40 col-span-full">Belum ada aktivitas yang ditambahkan.</p>';
    return;
  }

  grid.innerHTML = list
    .map((activity, index) => {
      const number = String(index + 1).padStart(2, '0');
      return `
        <article class="glass rounded-2xl p-7 reveal">
          <div class="flex justify-between">
            <span class="text-3xl text-violet-200">${escapeHtml(activity.icon || '✦')}</span>
            <span class="mono text-[10px] text-white/30">${escapeHtml(number)}</span>
          </div>
          <h3 class="text-xl font-bold mt-8">${escapeHtml(activity.title || 'Aktivitas')}</h3>
          <p class="text-xs text-cyan-200 mono mt-2">${escapeHtml(activity.date || '')}</p>
          <p class="text-sm text-white/50 mt-4 leading-6">${escapeHtml(activity.description || '')}</p>
        </article>
      `;
    })
    .join('');

  observeReveal();
}

/**
 * Validasi struktur dasar JSON yang dimuat.
 */
function validateData(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Format data JSON tidak valid.');
  }
  if (!data.class || typeof data.class !== 'object') {
    throw new Error('Bagian "class" tidak ditemukan di dalam students.json.');
  }
  if (!data.stats || typeof data.stats !== 'object') {
    throw new Error('Bagian "stats" tidak ditemukan di dalam students.json.');
  }
}

/**
 * Terapkan seluruh data dari JSON ke elemen halaman.
 */
function applyClassData(data) {
  validateData(data);

  const classInfo = data.class;
  const stats = data.stats;

  // Perbarui judul halaman & nama kelas
  const className = classInfo.name || 'Seven Pixel';
  document.title = `${className} — Class Profile`;

  const classNameEl = $('#class-name');
  if (classNameEl) {
    classNameEl.innerHTML =
      `${escapeHtml(className).replace(' ', '<br>')}<span class="text-cyan-300">.</span>`;
  }

  const heroClassNameEl = $('#hero-class-name');
  if (heroClassNameEl) heroClassNameEl.textContent = className;

  // Informasi umum kelas
  if ($('#tagline')) $('#tagline').textContent = classInfo.tagline || '';
  if ($('#school-year')) $('#school-year').textContent = classInfo.school_year || '';
  if ($('#description')) $('#description').textContent = classInfo.description || '';

  const gradeParts = [classInfo.grade, classInfo.major].filter(Boolean);
  if ($('#grade-label')) $('#grade-label').textContent = gradeParts.join(' · ');

  // Statistik kelas
  if ($('#stat-total')) $('#stat-total').textContent = stats.students ?? 0;
  if ($('#stat-boys')) $('#stat-boys').textContent = stats.boys ?? 0;
  if ($('#stat-girls')) $('#stat-girls').textContent = stats.girls ?? 0;

  const motto = stats.class_motto || '';
  if ($('#motto')) $('#motto').textContent = motto.toUpperCase();
  if ($('#closing-motto')) $('#closing-motto').textContent = motto;

  // Simpan dan render daftar siswa & aktivitas
  state.students = Array.isArray(data.students) ? data.students : [];

  const searchInput = $('#search');
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const filtered = query ? filterStudents(query) : state.students;

  renderStudents(filtered);
  renderActivities(data.activities);
}

/**
 * Saring siswa berdasarkan nama, panggilan, atau peran.
 */
function filterStudents(query) {
  return state.students.filter((student) =>
    [student.name, student.nickname, student.role]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query)
  );
}

/**
 * Muat data JSON dari file yang dipilih user secara manual
 * (berguna saat index.html dibuka langsung lewat file://).
 */
async function loadFromFile(file) {
  if (!file) return;

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    applyClassData(parsed);
  } catch (error) {
    renderLoadError(error);
  }
}

/**
 * Tampilkan pesan error yang informatif beserta opsi muat file JSON manual.
 */
function renderLoadError(error) {
  const studentGrid = $('#student-grid');
  const activityGrid = $('#activity-grid');
  const isFileProtocol = window.location.protocol === 'file:';

  updateMemberCount(0);

  let reason = 'Gagal membaca data dari data/students.json.';
  let hint = 'Pastikan struktur folder sesuai dan file data/students.json valid.';

  if (isFileProtocol) {
    reason = 'Browser memblokir fetch() karena halaman dibuka langsung melalui file://.';
    hint =
      'Jalankan melalui Live Server / local server (contoh: python -m http.server 8000), ' +
      'atau pilih file data/students.json secara manual di bawah.';
  } else if (error instanceof SyntaxError) {
    reason = 'Format JSON di dalam data/students.json tidak valid.';
    hint = 'Periksa tanda kutip, koma berlebih, atau kurung kurawal pada students.json.';
  } else if (error && error.message) {
    reason = error.message;
  }

  if (studentGrid) {
    studentGrid.innerHTML = `
      <div class="glass rounded-2xl p-6 border-rose-400/30 col-span-full">
        <p class="mono text-xs text-rose-300 tracking-wider">DATA ERROR</p>
        <h3 class="text-lg font-bold mt-2">Data JSON gagal dimuat</h3>
        <p class="text-sm text-white/70 mt-2">${escapeHtml(reason)}</p>
        <p class="text-xs text-white/50 mt-2 leading-5">${escapeHtml(hint)}</p>
        <div class="flex flex-wrap gap-3 mt-5">
          <label class="cursor-pointer rounded-full bg-violet-300 text-slate-950 text-sm font-semibold px-5 py-2.5 hover:bg-white transition">
            Pilih file students.json
            <input id="json-file-input" type="file" accept=".json,application/json" class="hidden">
          </label>
          <button id="retry-load" type="button" class="rounded-full border border-white/20 text-sm px-5 py-2.5 hover:bg-white/10 transition">
            Coba muat ulang
          </button>
        </div>
      </div>
    `;

    const fileInput = $('#json-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', (event) => {
        const [selectedFile] = event.target.files || [];
        loadFromFile(selectedFile);
      });
    }

    const retryBtn = $('#retry-load');
    if (retryBtn) {
      retryBtn.addEventListener('click', loadClassData);
    }
  }

  if (activityGrid) {
    activityGrid.innerHTML =
      '<p class="text-white/40 col-span-full">Aktivitas akan tampil setelah data JSON berhasil dimuat.</p>';
  }

  console.error('Gagal memuat data kelas:', error);
}

/**
 * Ambil data JSON dari server lokal menggunakan fetch().
 */
async function loadClassData() {
  try {
    const response = await fetch(DATA_URL, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} — File ${DATA_URL} tidak ditemukan.`);
    }

    const data = await response.json();
    applyClassData(data);
  } catch (error) {
    renderLoadError(error);
  }
}

/**
 * Inisialisasi aplikasi saat halaman siap.
 */
function init() {
  const yearEl = $('#year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const searchInput = $('#search');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      const query = event.target.value.trim().toLowerCase();
      renderStudents(filterStudents(query));
    });
  }

  observeReveal();
  loadClassData();
}

document.addEventListener('DOMContentLoaded', init);
