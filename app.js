/**
 * MESIN INFERENSI (FORWARD CHAINING & CERTAINTY FACTOR)
 * Serta pengendali interaksi komponen UI modern.
 */

const SKALA_MINAT_TEXT = {
    1: "1 • Sangat Tidak Minat",
    2: "2 • Kurang Minat",
    3: "3 • Cukup Minat",
    4: "4 • Minat",
    5: "5 • Sangat Minat"
};

document.addEventListener("DOMContentLoaded", () => {
    const sliders = [
        { inputId: "minatCoding", labelId: "labelMinatCoding" },
        { inputId: "minatData", labelId: "labelMinatData" },
        { inputId: "minatSecurity", labelId: "labelMinatSecurity" },
        { inputId: "minatDesain", labelId: "labelMinatDesain" }
    ];

    sliders.forEach(({ inputId, labelId }) => {
        const inputEl = document.getElementById(inputId);
        const labelEl = document.getElementById(labelId);

        const syncSliderUI = () => {
            const val = Number(inputEl.value);
            const min = Number(inputEl.min);
            const max = Number(inputEl.max);
            const percent = ((val - min) / (max - min)) * 100;

            const thumbOffset = 10 - percent * 0.2;
            const stopPos = `calc(${percent}% ${thumbOffset >= 0 ? "+" : "-"} ${Math.abs(thumbOffset)}px)`;

            inputEl.style.background = `linear-gradient(90deg, #4f46e5 0%, #06b6d4 ${stopPos}, #e2e8f0 ${stopPos}, #e2e8f0 100%)`;
            labelEl.textContent = SKALA_MINAT_TEXT[val];
            labelEl.classList.toggle("level-high", val >= 4);
        };

        inputEl.addEventListener("input", syncSliderUI);
        inputEl.addEventListener("change", syncSliderUI);
        syncSliderUI();
    });

    document.querySelectorAll(".range-ticks").forEach((tickRow) => {
        const targetId = tickRow.dataset.target;
        const sliderEl = document.getElementById(targetId);

        tickRow.querySelectorAll("span").forEach((spanEl) => {
            spanEl.addEventListener("click", () => {
                sliderEl.value = spanEl.textContent.trim();
                sliderEl.dispatchEvent(new Event("input"));
            });
        });
    });

    const gradeInputs = [
        { inputId: "nilaiMatematika", badgeId: "badgeMatematika" },
        { inputId: "nilaiInformatika", badgeId: "badgeInformatika" },
        { inputId: "nilaiInggris", badgeId: "badgeInggris" },
        { inputId: "nilaiSeni", badgeId: "badgeSeni" }
    ];

    gradeInputs.forEach(({ inputId, badgeId }) => {
        const inputEl = document.getElementById(inputId);
        const badgeEl = document.getElementById(badgeId);

        const syncGradeBadge = () => {
            const raw = inputEl.value;
            badgeEl.classList.remove("is-high", "is-mid");

            if (raw === "") {
                badgeEl.textContent = "0 – 100";
                return;
            }

            const num = parseFloat(raw);
            if (num >= 85) {
                badgeEl.textContent = "Sangat Baik";
                badgeEl.classList.add("is-high");
            } else if (num >= 75) {
                badgeEl.textContent = "Baik";
                badgeEl.classList.add("is-mid");
            } else {
                badgeEl.textContent = "Cukup";
            }
        };

        inputEl.addEventListener("input", syncGradeBadge);
    });

    const choiceCards = document.querySelectorAll(".choice-card");
    const syncChoiceCards = () => {
        choiceCards.forEach((card) => {
            const radio = card.querySelector('input[type="radio"]');
            card.classList.toggle("is-selected", radio.checked);
        });
    };

    choiceCards.forEach((card) => {
        card.querySelector('input[type="radio"]').addEventListener("change", syncChoiceCards);
    });
    syncChoiceCards();

    document.getElementById("btnSample").addEventListener("click", () => {
        const session = window.AuthSystem?.getActiveSession();
        document.getElementById("namaSiswa").value =
            session?.role === "Siswa" ? session.nama : "Alya Putri Ramadhani";
        document.getElementById("jenjangSekolah").value = session?.jenjang || "SMK";
        document.getElementById("nilaiMatematika").value = 88;
        document.getElementById("nilaiInformatika").value = 94;
        document.getElementById("nilaiInggris").value = 85;
        document.getElementById("nilaiSeni").value = 78;

        gradeInputs.forEach(({ inputId }) => {
            document.getElementById(inputId).dispatchEvent(new Event("input"));
        });

        document.getElementById("minatCoding").value = 5;
        document.getElementById("minatData").value = 4;
        document.getElementById("minatSecurity").value = 3;
        document.getElementById("minatDesain").value = 2;

        sliders.forEach(({ inputId }) => {
            document.getElementById(inputId).dispatchEvent(new Event("input"));
        });

        document.querySelector('input[name="gayaBelajar"][value="kinestetik"]').checked = true;
        syncChoiceCards();
    });

    document.getElementById("btnReset").addEventListener("click", () => {
        document.getElementById("expertForm").reset();
        document.getElementById("resultSection").classList.add("hidden");

        gradeInputs.forEach(({ inputId }) => {
            document.getElementById(inputId).dispatchEvent(new Event("input"));
        });
        sliders.forEach(({ inputId }) => {
            document.getElementById(inputId).dispatchEvent(new Event("input"));
        });
        syncChoiceCards();
    });

    document.getElementById("btnPrint").addEventListener("click", () => window.print());

    document.getElementById("expertForm").addEventListener("submit", (e) => {
        e.preventDefault();
        jalankanSistemPakar();
    });
});

function kombinasiCF(cf1, cf2) {
    return cf1 + cf2 * (1.0 - cf1);
}

function prosesInferensi(faktaSiswa) {
    const cfUserMap = {
        minat_coding: faktaSiswa.minat_coding / 5.0,
        minat_data: faktaSiswa.minat_data / 5.0,
        minat_security: faktaSiswa.minat_security / 5.0,
        minat_desain: faktaSiswa.minat_desain / 5.0,
        nilai_matematika: faktaSiswa.nilai_matematika / 100.0,
        nilai_informatika: faktaSiswa.nilai_informatika / 100.0,
        nilai_inggris: faktaSiswa.nilai_inggris / 100.0,
        nilai_seni: faktaSiswa.nilai_seni / 100.0
    };

    const hasil = [];

    for (const [karier, aturan] of Object.entries(KNOWLEDGE_BASE)) {
        let cfTotal = 0.0;
        const rincianCF = [];

        for (const [kriteria, cfPakar] of Object.entries(aturan.bobot)) {
            const cfUser =
                kriteria === "gaya_belajar"
                    ? faktaSiswa.gaya_belajar === aturan.gaya_belajar_ideal
                        ? 1.0
                        : 0.25
                    : cfUserMap[kriteria];

            const cfGejala = cfPakar * cfUser;
            cfTotal = kombinasiCF(cfTotal, cfGejala);

            rincianCF.push({
                kriteria: LABEL_KRITERIA[kriteria] || kriteria,
                cfPakar: cfPakar.toFixed(2),
                cfUser: cfUser.toFixed(2),
                cfGejala: cfGejala.toFixed(4),
                cfKumulatif: cfTotal.toFixed(4)
            });
        }

        hasil.push({
            karier,
            prodi: aturan.prodi,
            deskripsi: aturan.deskripsi,
            skills: aturan.skills,
            persentase: Number((cfTotal * 100).toFixed(1)),
            rincianCF
        });
    }

    hasil.sort((a, b) => b.persentase - a.persentase);
    return hasil;
}

function jalankanSistemPakar() {
    const nama = document.getElementById("namaSiswa").value.trim();
    const jenjang = document.getElementById("jenjangSekolah").value;

    const faktaSiswa = {
        nilai_matematika: parseFloat(document.getElementById("nilaiMatematika").value),
        nilai_informatika: parseFloat(document.getElementById("nilaiInformatika").value),
        nilai_inggris: parseFloat(document.getElementById("nilaiInggris").value),
        nilai_seni: parseFloat(document.getElementById("nilaiSeni").value),
        minat_coding: parseInt(document.getElementById("minatCoding").value, 10),
        minat_data: parseInt(document.getElementById("minatData").value, 10),
        minat_security: parseInt(document.getElementById("minatSecurity").value, 10),
        minat_desain: parseInt(document.getElementById("minatDesain").value, 10),
        gaya_belajar: document.querySelector('input[name="gayaBelajar"]:checked').value
    };

    const rekomendasi = prosesInferensi(faktaSiswa);
    renderHasil(nama, jenjang, rekomendasi);

    // Simpan hasil ke riwayat akun yang sedang login
    if (window.AuthSystem?.saveUserConsultation) {
        window.AuthSystem.saveUserConsultation({
            namaSiswa: nama,
            jenjang,
            karier: rekomendasi[0].karier,
            prodi: rekomendasi[0].prodi,
            persentase: rekomendasi[0].persentase
        });
    }
}

function renderHasil(nama, jenjang, rekomendasi) {
    const resultSection = document.getElementById("resultSection");
    document.getElementById("resultStudentInfo").textContent = `Peserta Didik: ${nama} • Jenjang ${jenjang}`;

    const utama = rekomendasi[0];
    const radius = 48;
    const circumference = 2 * Math.PI * radius;
    const strokeOffset = circumference - (utama.persentase / 100) * circumference;

    const skillsHtml = utama.skills.map((s) => `<span class="skill-pill">${s}</span>`).join("");

    document.getElementById("topRecommendation").innerHTML = `
    <div class="spotlight-grid">
      <div class="spotlight-info">
        <span class="spotlight-tag">REKOMENDASI TERBAIK (#1)</span>
        <h3>${utama.karier}</h3>
        <p>${utama.deskripsi}</p>
        <div class="prodi-highlight">
          <span>Rekomendasi Program Studi Kuliah</span>
          <strong>${utama.prodi}</strong>
        </div>
        <div class="skill-pills">${skillsHtml}</div>
      </div>

      <div class="score-ring-box">
        <svg width="118" height="118" viewBox="0 0 118 118">
          <circle cx="59" cy="59" r="${radius}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="10" />
          <circle
            cx="59"
            cy="59"
            r="${radius}"
            fill="none"
            stroke="#38bdf8"
            stroke-width="10"
            stroke-linecap="round"
            stroke-dasharray="${circumference}"
            stroke-dashoffset="${strokeOffset}"
          />
        </svg>
        <div class="score-ring-text">
          <strong>${utama.persentase}%</strong>
          <small>Kecocokan</small>
        </div>
      </div>
    </div>
  `;

    document.getElementById("allRecommendations").innerHTML = rekomendasi
        .map(
            (item, idx) => `
      <div class="rank-card">
        <div class="rank-head">
          <div class="rank-title">
            <span class="rank-badge">#${idx + 1}</span>
            <span>${item.karier}</span>
          </div>
          <span class="rank-pct">${item.persentase}%</span>
        </div>
        <div class="meter-track">
          <div class="meter-fill" style="width: ${item.persentase}%"></div>
        </div>
        <div class="rank-sub">${item.prodi}</div>
      </div>
    `
        )
        .join("");

    document.getElementById("cfBreakdownBody").innerHTML = utama.rincianCF
        .map(
            (row) => `
      <tr>
        <td>${row.kriteria}</td>
        <td>${row.cfPakar}</td>
        <td>${row.cfUser}</td>
        <td>${row.cfGejala}</td>
        <td><strong>${row.cfKumulatif}</strong></td>
      </tr>
    `
        )
        .join("");

    resultSection.classList.remove("hidden");
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
}