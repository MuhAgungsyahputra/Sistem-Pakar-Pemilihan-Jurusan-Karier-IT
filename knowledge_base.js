/**
 * BASIS PENGETAHUAN (KNOWLEDGE BASE)
 * Berisi aturan pakar, pemetaan program studi, skill kunci,
 * gaya belajar ideal, dan bobot Certainty Factor (CF_pakar).
 */

const LABEL_KRITERIA = {
    minat_coding: "Minat Pemrograman & Logika Kode",
    minat_data: "Minat Pengolahan Data & Statistik",
    minat_security: "Minat Keamanan Jaringan & Siber",
    minat_desain: "Minat Desain Visual & UX",
    nilai_matematika: "Nilai Matematika",
    nilai_informatika: "Nilai Informatika / TIK",
    nilai_inggris: "Nilai Bahasa Inggris",
    nilai_seni: "Nilai Seni Budaya / Desain",
    gaya_belajar: "Kesesuaian Gaya Belajar"
};

const KNOWLEDGE_BASE = {
    "Software Engineer": {
        prodi: "Teknik Informatika / Ilmu Komputer / Rekayasa Perangkat Lunak (RPL)",
        deskripsi:
            "Fokus pada perancangan arsitektur sistem, pengembangan aplikasi web/mobile, pengujian perangkat lunak, dan pemeliharaan kode skala besar.",
        skills: ["Algoritma & Struktur Data", "Web & Mobile Development", "Git & Database", "Clean Code"],
        gaya_belajar_ideal: "kinestetik",
        bobot: {
            minat_coding: 0.65,
            nilai_informatika: 0.50,
            nilai_matematika: 0.35,
            gaya_belajar: 0.45
        }
    },
    "Data Scientist": {
        prodi: "Sains Data / Teknik Informatika / Statistika Terapan",
        deskripsi:
            "Fokus pada analisis big data, pemodelan statistik, kecerdasan buatan (Machine Learning), serta pengambilan keputusan berbasis data.",
        skills: ["Python / R", "Statistika & Probabilitas", "Machine Learning", "Visualisasi Data"],
        gaya_belajar_ideal: "analitis",
        bobot: {
            minat_data: 0.65,
            nilai_matematika: 0.55,
            nilai_informatika: 0.35,
            gaya_belajar: 0.45
        }
    },
    "Cyber Security": {
        prodi: "Rekayasa Keamanan Siber / Teknik Informatika / Teknik Komputer",
        deskripsi:
            "Fokus pada perlindungan infrastruktur jaringan, pengujian penetrasi (ethical hacking), analisis kerentanan sistem, dan forensik digital.",
        skills: ["Jaringan Komputer", "Linux & Scripting", "Cryptography", "Penetration Testing"],
        gaya_belajar_ideal: "investigatif",
        bobot: {
            minat_security: 0.65,
            nilai_informatika: 0.45,
            nilai_inggris: 0.40,
            gaya_belajar: 0.45
        }
    },
    "UI/UX Designer": {
        prodi: "Sistem Informasi / Desain Komunikasi Visual (DKV) / Teknologi Informasi",
        deskripsi:
            "Fokus pada riset kebutuhan pengguna (UX Research), pembuatan wireframe/prototipe, serta perancangan antarmuka digital yang intuitif dan estetis.",
        skills: ["Figma & Prototyping", "Design Thinking", "User Research", "Visual Hierarchy"],
        gaya_belajar_ideal: "visual",
        bobot: {
            minat_desain: 0.65,
            nilai_seni: 0.50,
            nilai_inggris: 0.35,
            gaya_belajar: 0.45
        }
    }
};