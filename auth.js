/**
 * MODUL AUTENTIKASI & MANAJEMEN SESI PENGGUNA
 * Mengelola akun demo, registrasi pengguna baru, validasi login,
 * proteksi rute halaman, dan riwayat konsultasi per pengguna.
 */

const STORAGE_KEYS = {
    USERS: "sp_it_users_v1",
    SESSION: "sp_it_session_v1",
    HISTORY: "sp_it_history_v1"
};

// Akun bawaan agar sistem langsung siap diuji
const DEFAULT_USERS = [
    {
        nama: "Alya Putri Ramadhani",
        email: "siswa@pakarit.id",
        password: "password123",
        role: "Siswa",
        jenjang: "SMK"
    },
    {
        nama: "Budi Santoso, S.Kom",
        email: "bk@pakarit.id",
        password: "password123",
        role: "Guru BK",
        jenjang: "SMA"
    }
];

function initDefaultUsers() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    }
}

function getAllUsers() {
    initDefaultUsers();
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    } catch {
        return [...DEFAULT_USERS];
    }
}

function saveAllUsers(users) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function getActiveSession() {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION) || sessionStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function setActiveSession(user, remember = true) {
    const sessionData = JSON.stringify({
        nama: user.nama,
        email: user.email,
        role: user.role,
        jenjang: user.jenjang
    });

    if (remember) {
        localStorage.setItem(STORAGE_KEYS.SESSION, sessionData);
        sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    } else {
        sessionStorage.setItem(STORAGE_KEYS.SESSION, sessionData);
        localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
}

function clearActiveSession() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.SESSION);
}

// ============================================================================
// LOGIKA HALAMAN LOGIN & REGISTER (login.html)
// ============================================================================
function setupAuthPage() {
    // Jika sudah login, langsung arahkan ke halaman utama
    if (getActiveSession()) {
        window.location.replace("index.html");
        return;
    }

    initDefaultUsers();

    const alertBox = document.getElementById("authAlert");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const tabs = document.querySelectorAll(".auth-tab");

    function showAlert(message, type = "error") {
        alertBox.textContent = message;
        alertBox.className = `auth-alert is-${type}`;
    }

    function hideAlert() {
        alertBox.className = "auth-alert hidden";
    }

    // Switch Tab Masuk / Daftar
    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            tabs.forEach((t) => t.classList.remove("is-active"));
            tab.classList.add("is-active");
            hideAlert();

            if (tab.dataset.tab === "loginTab") {
                loginForm.classList.remove("hidden");
                registerForm.classList.add("hidden");
            } else {
                loginForm.classList.add("hidden");
                registerForm.classList.remove("hidden");
            }
        });
    });

    // Toggle Lihat / Sembunyikan Password
    document.querySelectorAll(".toggle-pass").forEach((btn) => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.dataset.target);
            input.type = input.type === "password" ? "text" : "password";
        });
    });

    // Submit Login
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const remember = document.getElementById("rememberMe").checked;

        const users = getAllUsers();
        const matched = users.find((u) => u.email.toLowerCase() === email && u.password === password);

        if (!matched) {
            showAlert("Email atau kata sandi tidak sesuai. Silakan periksa kembali.", "error");
            return;
        }

        setActiveSession(matched, remember);
        showAlert("Login berhasil! Mengalihkan ke Sistem Pakar...", "success");
        setTimeout(() => {
            window.location.href = "index.html";
        }, 450);
    });

    // Tombol Login Instan Akun Demo
    document.getElementById("demoSiswaBtn").addEventListener("click", () => {
        const siswa = getAllUsers()[0];
        setActiveSession(siswa, true);
        window.location.href = "index.html";
    });

    document.getElementById("demoGuruBtn").addEventListener("click", () => {
        const guru = getAllUsers()[1];
        setActiveSession(guru, true);
        window.location.href = "index.html";
    });

    // Submit Register
    registerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const nama = document.getElementById("regNama").value.trim();
        const role = document.getElementById("regRole").value;
        const jenjang = document.getElementById("regJenjang").value;
        const email = document.getElementById("regEmail").value.trim().toLowerCase();
        const password = document.getElementById("regPassword").value;

        const users = getAllUsers();
        if (users.some((u) => u.email.toLowerCase() === email)) {
            showAlert("Email tersebut sudah terdaftar. Silakan gunakan email lain atau masuk.", "error");
            return;
        }

        const newUser = { nama, email, password, role, jenjang };
        users.push(newUser);
        saveAllUsers(users);
        setActiveSession(newUser, true);

        showAlert("Akun berhasil dibuat! Mengalihkan ke Sistem Pakar...", "success");
        setTimeout(() => {
            window.location.href = "index.html";
        }, 500);
    });
}

// ============================================================================
// LOGIKA HALAMAN UTAMA (index.html) & RIWAYAT ANALISIS
// ============================================================================
function setupMainAppAuth() {
    const session = getActiveSession();
    if (!session) {
        window.location.replace("login.html");
        return;
    }

    // Tampilkan info pengguna di navbar
    const initials = session.nama
        .split(" ")
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || "")
        .join("");

    document.getElementById("userAvatar").textContent = initials || "U";
    document.getElementById("userDisplayName").textContent = session.nama;
    document.getElementById("userDisplayRole").textContent = `${session.role} • ${session.jenjang}`;

    // Jika login sebagai Siswa, otomatis isi nama & jenjang di form asesmen
    if (session.role === "Siswa") {
        const namaInput = document.getElementById("namaSiswa");
        const jenjangSelect = document.getElementById("jenjangSekolah");
        if (namaInput && !namaInput.value) namaInput.value = session.nama;
        if (jenjangSelect && session.jenjang) jenjangSelect.value = session.jenjang;
    }

    // Tombol Logout
    document.getElementById("btnLogout").addEventListener("click", () => {
        clearActiveSession();
        window.location.href = "login.html";
    });

    // Tombol Hapus Riwayat
    const btnClearHistory = document.getElementById("btnClearHistory");
    if (btnClearHistory) {
        btnClearHistory.addEventListener("click", () => {
            const allHistory = getAllHistoryMap();
            delete allHistory[session.email];
            localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(allHistory));
            renderUserHistory();
        });
    }

    renderUserHistory();
}

function getAllHistoryMap() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || {};
    } catch {
        return {};
    }
}

function saveUserConsultation(record) {
    const session = getActiveSession();
    if (!session) return;

    const allHistory = getAllHistoryMap();
    const userList = allHistory[session.email] || [];

    userList.unshift({
        ...record,
        waktu: new Date().toLocaleString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        })
    });

    // Simpan maksimal 6 riwayat terbaru per akun
    allHistory[session.email] = userList.slice(0, 6);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(allHistory));
    renderUserHistory();
}

function renderUserHistory() {
    const session = getActiveSession();
    const sectionEl = document.getElementById("historySection");
    const listEl = document.getElementById("historyList");
    if (!session || !sectionEl || !listEl) return;

    const userList = getAllHistoryMap()[session.email] || [];
    if (userList.length === 0) {
        sectionEl.classList.add("hidden");
        return;
    }

    sectionEl.classList.remove("hidden");
    listEl.innerHTML = userList
        .map(
            (item) => `
      <div class="history-card">
        <div class="history-top">
          <strong>${item.namaSiswa} (${item.jenjang})</strong>
          <span class="rank-badge">${item.persentase}%</span>
        </div>
        <div class="rank-sub"><strong>Rekomendasi:</strong> ${item.karier}</div>
        <div class="rank-sub">${item.prodi}</div>
        <div class="history-date">Dianalisis pada ${item.waktu}</div>
      </div>
    `
        )
        .join("");
}

// Ekspor fungsi global agar bisa dipanggil oleh app.js
window.AuthSystem = {
    saveUserConsultation,
    getActiveSession
};

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("authContainer")) {
        setupAuthPage();
    } else if (document.getElementById("expertForm")) {
        setupMainAppAuth();
    }
});