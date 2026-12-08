"use strict";

(() => {
  // Ambil elemen halaman yang akan diperbarui oleh animasi dan interaksi.
  const container = document.getElementById("parallaxContainer");
  const layers = document.querySelectorAll(".layer[data-depth]");
  const merapi = document.getElementById("merapi");
  const jathilan = document.getElementById("jathilan");
  const logo = document.getElementById("logo");
  const panel = document.getElementById("panel");
  const panelContent = document.getElementById("panelContent");
  const panelPeta = document.getElementById("panelPeta");
  const peta = document.getElementById("peta");
  const karakterPeta = document.getElementById("karakterPeta");
  const voiceOverP3 = document.getElementById("voiceOverP3");
  const MAP_START_SCALE = 0.85;
  const MAP_END_SCALE = 1.65;
  const MAP_PROGRESS_START = 2.2;
  const MAP_PROGRESS_DURATION = 1.3;
  // Daftar nama ini menjadi data awal dan harus cocok dengan identitas wilayah pada SVG.
  const dataKelompokKesenian = {
    "Godean" : [],
    "Moyudan" : [],
    "Minggir" : [],
    "Seyegan" : [],
    "Gamping" : [],
    "Mlati" : [],
    "Depok" : [],
    "Berbah" : [],
    "Prambanan" : [],
    "Kalasan" : [],
    "Ngemplak" : [],
    "Ngaglik" : [],
    "Sleman" : [],
    "Tempel" : [],
    "Turi" : [],
    "Pakem" : [],
    "Cangkringan" : []
  };
  // Daftar kapanewon yang memiliki file foto khusus di assets/images/
  const fotoKapanewonTersedia = new Set([
    "Cangkringan",
    "Kalasan",
    "Ngaglik",
    "Pakem",
    "Sleman",
    "Tempel",
    "Turi"
  ]);

  // Informasi tambahan untuk kapanewon; wilayah lain memakai teks bawaan.
  const dataKapanewon = {
    "Godean" : {
      deskripsi : "Jelajah seni, kelompok kesenian, dan kekayaan budaya di Kapanewon Godean."
    }
  };

  const tombolLihatKelompokKesenian = document.getElementById("lihatKelompokKesenian");
  const tombolKembali = document.getElementById("kembaliPopup");
  const daftarKelompokKesenian = document.getElementById("daftarKelompokKesenian");
  const isiDaftarKelompokKesenian = document.getElementById("isiDaftarKelompokKesenian");
  const judulKelompokKesenian = document.getElementById("judulKelompokKesenian");
  const tampilanDaftarKelompokKesenian = document.getElementById("tampilanDaftarKelompokKesenian");
  const detailKelompokKesenian = document.getElementById("detailKelompokKesenian");
  const tombolKembaliDaftarKelompokKesenian = document.getElementById("kembaliDaftarKelompokKesenian");
  const detailNamaKelompokKesenian = document.getElementById("detailNamaKelompokKesenian");
  const detailGambar = document.querySelector("#detailKelompokKesenian .detail-gambar");
  const detailFotoKelompokKesenian = document.getElementById("detailFotoKelompokKesenian");
  const detailJenisKesenian = document.getElementById("detailJenisKesenian");
  const detailDeskripsi = document.getElementById("detailDeskripsi");
  const detailAlamat = document.getElementById("detailAlamat");
  const detailNomorWA = document.getElementById("detailNomorWA");
  const detailTombolWA = document.getElementById("detailTombolWA");
  const pencarianPetaKelompok = document.getElementById("pencarianPetaKelompok");
  const inputCariPetaKelompok = document.getElementById("cariPetaKelompok");
  const statusPencarianPeta = document.getElementById("statusPencarianPeta");
  const hasilPencarianPeta = document.getElementById("hasilPencarianPeta");
  const popup = document.getElementById("popupKapanewon");
  const namaPopup = document.getElementById("popupJudul");
  const deskripsiPopup = document.getElementById("deskripsiPopup");
  const gambarPopup = document.getElementById("popupGambar");
  const popupGambar = document.querySelector(".popup-gambar");
  const tombolTutup = document.getElementById("tutupPopup");
  const jumlahKelompokKesenian = document.getElementById("jumlahKelompokKesenian");
  const scrollHint = document.getElementById("scrollHint");
  const kreditPeta = document.getElementById("kreditPeta");
  const kreditNotice = document.getElementById("kreditNotice");
  const kreditDetails = document.getElementById("kreditDetails");

  // Elemen Profil Fullscreen
  const modalProfilFullscreen = document.getElementById("modalProfilFullscreen");
  const tutupProfilFullscreen = document.getElementById("tutupProfilFullscreen");
  const bagikanProfilFullscreen = document.getElementById("bagikanProfilFullscreen");
  const profilFullscreenFoto = document.getElementById("profilFullscreenFoto");
  const profilFullscreenNama = document.getElementById("profilFullscreenNama");
  const profilFullscreenHero = document.getElementById("profilFullscreenHero");
  const profilFullscreenJenis = document.getElementById("profilFullscreenJenis");
  const profilFullscreenKapanewon = document.getElementById("profilFullscreenKapanewon");
  const profilFullscreenAlamat = document.getElementById("profilFullscreenAlamat");
  const profilFullscreenWA = document.getElementById("profilFullscreenWA");
  const profilFullscreenIG = document.getElementById("profilFullscreenIG");
  const profilFullscreenYT = document.getElementById("profilFullscreenYT");
  const profilFullscreenTikTok = document.getElementById("profilFullscreenTikTok");
  const profilFullscreenGMaps = document.getElementById("profilFullscreenGMaps");
  const profilFullscreenFB = document.getElementById("profilFullscreenFB");
  const profilFullscreenDeskripsi = document.getElementById("profilFullscreenDeskripsi");
  const wrapVideoFullscreen = document.getElementById("wrapVideoFullscreen");
  const profilFullscreenVideo = document.getElementById("profilFullscreenVideo");
  const wrapGaleriFullscreen = document.getElementById("wrapGaleriFullscreen");
  const profilFullscreenGaleri = document.getElementById("profilFullscreenGaleri");
  const profilFullscreenTarif = document.getElementById("profilFullscreenTarif");
  const profilFullscreenPesanTanggapan = document.getElementById("profilFullscreenPesanTanggapan");
  const profilFullscreenJadwal = document.getElementById("profilFullscreenJadwal");
  const profilFullscreenKontakNo = document.getElementById("profilFullscreenKontakNo");
  const bukaFullscreenDariDetail = document.getElementById("bukaFullscreenDariDetail");

  // Elemen Lightbox Foto
  const lightboxModal = document.getElementById("lightboxModal");
  const tutupLightbox = document.getElementById("tutupLightbox");
  const lightboxImg = document.getElementById("lightboxImg");

  let kelompokKesenianTerpilihSaatIni = null;
  // Konfigurasi klien untuk membaca data publik; akses tabel tetap diatur oleh RLS.
  const SUPABASE_URL = "https://anjwlwnysttwyqbewyfj.supabase.co";
  const SUPABASE_KEY = "sb_publishable_kRgEjIGEumAFpCvZf9oO4A_3YiETSkQ";

  // Klien memakai publishable key; aturan RLS Supabase membatasi data yang boleh dibaca.
  const supabaseClient =
    window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
      : null;

  if (!supabaseClient) {
    console.error("Supabase SDK gagal dimuat dari CDN (window.supabase tidak tersedia).");
  }
  let bukaKapanewonDariPencarian = null;
  let kelompokKesenianPublikCache = null;
  let kelompokKesenianPublikPromise = null;

  const backsound = document.getElementById("backsound");
  const voiceOver = document.getElementById("voiceOver");
  const tombolAudio = document.getElementById("tombolAudio");
  let voiceOverSudahDiputar = false;
  let lanjutkanBacksoundSetelahNarasi = false;
  let tahanBacksoundUntukVO1 = false;
  let p3SebelumnyaAktif = false;
  let karakterP3SudahMuncul = false;

  // Samakan ikon dan label tombol dengan status musik saat ini.
  function perbaruiTombolAudio() {
    const sedangDiputar = !backsound.paused;
    tombolAudio.textContent = sedangDiputar ? "🔊" : "🔇";
    tombolAudio.setAttribute(
      "aria-label",
      sedangDiputar ? "Matikan musik" : "Nyalakan musik"
    );
    tombolAudio.title = sedangDiputar ? "Matikan musik" : "Nyalakan musik";
  }

  // Volume backsound tetap 30%; kontrol hanya untuk menyalakan atau mematikan.
  backsound.volume = 0.3;
  backsound.addEventListener("play", perbaruiTombolAudio);
  backsound.addEventListener("pause", perbaruiTombolAudio);
  perbaruiTombolAudio();

  // Coba putar musik saat website dibuka; browser dapat menolak autoplay tanpa interaksi.
  backsound.play().catch(() => {
    console.log("Autoplay diblokir browser. ")
  });

  // Tombol audio mengubah status putar/jeda dan label aksesibilitasnya.
  tombolAudio.addEventListener("click", async () => {
    if (backsound.paused) {
      if (!voiceOverP3.paused && !voiceOverP3.ended) {
        tahanBacksoundUntukVO1 = false;
        lanjutkanBacksoundSetelahNarasi = false;
        voiceOverP3.pause();
      }
      if (!voiceOver.paused && !voiceOver.ended) {
        lanjutkanBacksoundSetelahNarasi = false;
        voiceOver.pause();
      }
      try {
        await backsound.play();
      } catch (error) {
        console.error("Gagal memutar musik:", error);
      }
    } else {
      backsound.pause();
    }
  });

  function lanjutkanBacksound() {
    if (tahanBacksoundUntukVO1 || !lanjutkanBacksoundSetelahNarasi) return;
    lanjutkanBacksoundSetelahNarasi = false;
    backsound.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error("Gagal melanjutkan musik setelah narasi:", error);
      }
    });
  }

  function tanganiGagalVoiceOver(error) {
    if (error.name !== "AbortError") {
      console.error("Gagal memutar VoiceOver:", error);
    }
    lanjutkanBacksound();
  }

  voiceOver.addEventListener("pause", lanjutkanBacksound);
  voiceOver.addEventListener("ended", lanjutkanBacksound);
  voiceOverP3.addEventListener("pause", () => {
    if (!voiceOverP3.ended) {
      tahanBacksoundUntukVO1 = false;
      lanjutkanBacksound();
    }
  });
  voiceOverP3.addEventListener("ended", () => {
    tahanBacksoundUntukVO1 = false;
    lanjutkanBacksound();
  });

  function mulaiVoiceOver() {
    if (voiceOverSudahDiputar) return;
    voiceOverSudahDiputar = true;
    lanjutkanBacksoundSetelahNarasi = !backsound.paused;
    if (lanjutkanBacksoundSetelahNarasi) backsound.pause();

    voiceOver.currentTime = 0;
    voiceOver.play().catch(tanganiGagalVoiceOver);
  }

  function mulaiVoiceOverP3() {
    const lanjutkanMusik = !backsound.paused || lanjutkanBacksoundSetelahNarasi;
    tahanBacksoundUntukVO1 = true;
    lanjutkanBacksoundSetelahNarasi = lanjutkanMusik;
    if (!voiceOver.paused) voiceOver.pause();
    if (lanjutkanMusik && !backsound.paused) backsound.pause();

    voiceOverP3.currentTime = 0;
    voiceOverP3.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error("Gagal memutar VO1:", error);
      }
      tahanBacksoundUntukVO1 = false;
      lanjutkanBacksound();
    });
  }

  function tutupAnimasiP3() {
    karakterPeta.classList.remove("aktif");
    voiceOverP3.pause();
    voiceOverP3.currentTime = 0;
    tahanBacksoundUntukVO1 = false;
    lanjutkanBacksound();
  }

  function putarSound(id, volume = 0.5) {
    const audio = document.getElementById(id);
    if (!audio) {
      console.error("Audio tidak ditemukan:", id);
      return;
    }
    
    audio.pause();
    // Audio klik tombol memiliki sekitar satu detik hening di awal file.
    audio.currentTime = id === "soundKlik" ? 1.05 : 0;
    audio.volume = volume;
    audio.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error("Gagal memutar sound:", error);
      }
    });
  }

  // Hentikan inisialisasi jika HTML belum menyediakan elemen yang dibutuhkan.
  // Pastikan elemen utama tersedia sebelum menjalankan interaksi.
  if (
    !container ||
    !merapi ||
    !jathilan ||
    !logo ||
    !panel ||
    !panelContent ||
    !panelPeta ||
    !peta ||
    !karakterPeta ||
    !voiceOverP3
  ) {
    console.error("Jelajah Budaya Sleman: satu atau lebih elemen utama tidak ditemukan.");
    return;
  }

  if (
    !tombolLihatKelompokKesenian ||
    !tombolKembali ||
    !daftarKelompokKesenian ||
    !isiDaftarKelompokKesenian ||
    !judulKelompokKesenian ||
    !pencarianPetaKelompok ||
    !inputCariPetaKelompok ||
    !statusPencarianPeta ||
    !hasilPencarianPeta ||
    !popup ||
    !namaPopup ||
    !deskripsiPopup ||
    !gambarPopup ||
    !popupGambar ||
    !tombolTutup ||
    !jumlahKelompokKesenian
  ) {
    console.error("Jelajah Budaya Sleman: elemen popup atau daftar kelompok kesenian tidak ditemukan.");
    return;
  }

  gambarPopup.addEventListener("error", () => {
    if (gambarPopup.dataset.fallback !== "true") {
      gambarPopup.dataset.fallback = "true";
      gambarPopup.src = "assets/images/budaya-default.jpg";
      gambarPopup.alt = "Ilustrasi budaya Sleman";
      return;
    }
    gambarPopup.hidden = true;
    popupGambar.hidden = true;
  });
  gambarPopup.addEventListener("load", () => {
    gambarPopup.hidden = false;
  });

  // 1. Efek parallax mouse untuk layar dengan pointer halus.
  // Gerakan mouse hanya mengubah layer dekorasi; layer peta tetap stabil.
  let mouseX = 0;
  let mouseY = 0;
  let parallaxFrame = null;

  function updateParallax() {
    if (parallaxFrame !== null) {
      window.cancelAnimationFrame(parallaxFrame);
    }

    parallaxFrame = window.requestAnimationFrame(() => {
      layers.forEach((layer) => {
        if (layer.classList.contains("map-layer")) return;

        const depth = Number.parseFloat(layer.dataset.depth) || 0;
        const moveX = mouseX * depth * 0.04;
        const moveY = mouseY * depth * 0.04;
        layer.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
      });
      parallaxFrame = null;
    });
  }

  container.addEventListener("pointermove", (event) => {
    // Efek ini hanya diperlukan pada perangkat yang memiliki pointer halus,
    // bukan sentuhan layar ponsel/tablet.
    if (event.pointerType === "touch") return;

    mouseX = event.clientX - window.innerWidth / 2;
    mouseY = event.clientY - window.innerHeight / 2;
    updateParallax();
  });

  container.addEventListener("pointerleave", () => {
    mouseX = 0;
    mouseY = 0;
    updateParallax();
  });

  // 2. Animasi scroll tiga fase.
  // Mengubah posisi scroll menjadi nilai 0-1 untuk mengendalikan animasi peta.
  function getMapProgress(scrollY, viewportHeight) {
    return Math.min(
      Math.max(
        (scrollY - viewportHeight * MAP_PROGRESS_START) /
          (viewportHeight * MAP_PROGRESS_DURATION),
        0
      ),
      1
    );
  }

  function updateScrollAnimation() {
    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;

    if (scrollHint) {
      if (scrollY > 40) {
        scrollHint.classList.add("tersembunyi");
      } else {
        scrollHint.classList.remove("tersembunyi");
      }
    }

    // Fase 1: Merapi meredup, jathilan/panel muncul, dan logo bergerak naik.
    const p1 = Math.min(Math.max(scrollY / viewportHeight, 0), 1);

    // Fase 2: panel informasi melebar.
    const p2 = Math.min(
      Math.max((scrollY - viewportHeight) / (viewportHeight * 1.2), 0),
      1
    );
    if (p2 > 0) mulaiVoiceOver();

    // Fase 3: panel/jathilan/logo dan Merapi memudar, lalu peta muncul.
    const p3 = getMapProgress(scrollY, viewportHeight);
    const p3Aktif = p3 > 0;
    if (p3 >= 0.99 && !karakterP3SudahMuncul) {
      karakterPeta.classList.add("aktif");
      mulaiVoiceOverP3();
      karakterP3SudahMuncul = true;
    } else if (!p3Aktif && p3SebelumnyaAktif) {
      tutupAnimasiP3();
      karakterP3SudahMuncul = false;
    }
    p3SebelumnyaAktif = p3Aktif;

    merapi.style.opacity = String(Math.max(0.50, 1 - p1) * (1 - p3));
    jathilan.style.opacity = String(p1 * (1 - p3 * 0.8));

    const logoOffsetY = p1 * 10 + p2 * viewportHeight * 0.14;
    const logoScale = 1 - p1 * 0.1 - p2 * 0.4;
    logo.style.transform = `translate(-50%, calc(-50% - ${logoOffsetY}px)) scale(${logoScale})`;
    logo.style.opacity = String(1 - p3);

    panel.style.opacity = String(p1 * (1 - p3));

    const targetWidth = Math.min(600, window.innerWidth * 0.85);
    const currentWidth = 280 + p2 * (targetWidth - 280);
    const currentHeight = 60 + p2 * 200;
    panel.style.width = `${currentWidth}px`;
    panel.style.height = `${currentHeight}px`;

    if (p2 > 0.4 && p3 < 0.2) {
      panelContent.style.opacity = String(Math.min((p2 - 0.4) / 0.6, 1));
    } else {
      panelContent.style.opacity = "0";
    }

    panelPeta.style.opacity = String(p3);
    panelPeta.style.transform = `translate(-50%, -50%) scale(${0.92 + p3 * 0.08})`;

    peta.style.opacity = p3;
    peta.style.pointerEvents = p3 > 0 ? "auto" : "none";
    peta.inert = p3 === 0;
    if (kreditPeta) {
      const mapCompleteScroll =
        viewportHeight * (MAP_PROGRESS_START + MAP_PROGRESS_DURATION);
      const mapComplete = scrollY >= mapCompleteScroll;
      const creditVisible = scrollY > mapCompleteScroll;
      kreditPeta.style.opacity = mapComplete ? "1" : "0";
      kreditPeta.classList.toggle("kredit-rincian-terbuka", creditVisible);
      kreditNotice.hidden = !mapComplete || creditVisible;
      kreditDetails.hidden = !creditVisible;
      kreditPeta.style.pointerEvents = creditVisible ? "auto" : "none";
      kreditPeta.inert = !mapComplete;
    }
    pencarianPetaKelompok.style.opacity = String(p3);
    pencarianPetaKelompok.style.pointerEvents = p3 > 0 ? "auto" : "none";
    pencarianPetaKelompok.inert = p3 === 0;
    if (p3 === 0) {
      popup.classList.remove("aktif");
      popup.classList.remove("mode-daftar");
      container.classList.remove("popup-terbuka");
      document.body.style.overflow = "";
    }

    const mapScale = 
      MAP_START_SCALE + 
      p3 * (MAP_END_SCALE - MAP_START_SCALE);
    peta.style.transform = `translate(-50%, -50%) scale(${mapScale})`;
  }

  let scrollFrame = null;
  function requestScrollUpdate() {
    if (scrollFrame !== null) return;
    scrollFrame = window.requestAnimationFrame(() => {
      updateScrollAnimation();
      scrollFrame = null;
    });
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);

  // Muat SVG dari aset lokal, validasi daftar wilayah, lalu siapkan kontrol aksesibel.
  fetch("assets/petaSleman.svg")
    .then((response)=> {
      if (!response.ok) {
        throw new Error("File peta tidak ditemukan.");
      }
      return response.text();
    })
    .then((svgText) => {
      peta.innerHTML = svgText;

      const svg = peta.querySelector("svg");

      if (!svg) {
        console.error("Elemen SVG tidak ditemukan.");
        return;
      }

      svg.style.display = "block";
      svg.style.width = "100%";
      svg.style.height = "auto";
      svg.style.overflow = "visible";
      svg.setAttribute("role", "group");
      svg.setAttribute("aria-label", "Pilih salah satu kapanewon di Kabupaten Sleman");

      console.log("SVG berhasil dimuat:", !!peta.querySelector("svg"));
      console.log("Ukuran elemen peta:", peta.getBoundingClientRect());
      console.log("Grup Kecamatan:", !!peta.querySelector("#Kecamatan"));

     
      const grupWilayah = svg?.querySelector("#Kecamatan");

      if (!grupWilayah) {
        console.error("Grup Kecamatan tidak ditemukan.");
        return;
      }

    const wilayahList = Array.from(
      grupWilayah.querySelectorAll("path[data-kapanewon]")
    );
    const namaKapanewonTersedia = new Set(
      wilayahList.map((wilayah) => wilayah.dataset.kapanewon)
    );
    const semuaNamaKapanewon = Object.keys(dataKelompokKesenian);

    if (
      wilayahList.length !== semuaNamaKapanewon.length ||
      namaKapanewonTersedia.size !== wilayahList.length ||
      !semuaNamaKapanewon.every((nama) => namaKapanewonTersedia.has(nama))
    ) {
      console.error("Identitas wilayah pada SVG tidak lengkap atau tidak valid.");
      return;
    }

    wilayahList.forEach((wilayah) => {
      const namaKapanewon = wilayah.dataset.kapanewon;
      wilayah.dataset.wilayah = wilayah.id;
      wilayah.setAttribute("role", "button");
      wilayah.setAttribute("tabindex", "0");
      wilayah.setAttribute("aria-label", `Pilih Kapanewon ${namaKapanewon}`);
      wilayah.setAttribute("aria-pressed", "false");
      wilayah.style.cursor = "pointer";
      wilayah.style.pointerEvents = "visiblePainted";

      const bounds = wilayah.getBBox();
      const label = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text"
      );
      label.setAttribute("class", "label-kapanewon");
      label.setAttribute("x", String(bounds.x + bounds.width / 2));
      label.setAttribute("y", String(bounds.y + bounds.height / 2));
      label.textContent = namaKapanewon;
      grupWilayah.append(label);
    });

    let wilayahTerpilih = null;

    wilayahList.forEach((wilayah) => {
      wilayah.dataset.warnaAsli = wilayah.getAttribute("fill") || "";
    });

    // Perbarui popup dan sorotan wilayah yang sedang dipilih.
    function pilihWilayah(wilayah, pertahankanPilihan = false) {
      if (peta.inert) return;
      putarSound("soundPeta");

      const namaKapanewon = wilayah.dataset.kapanewon;
      const data = dataKapanewon[namaKapanewon];

      daftarKelompokKesenian.hidden = true;
      tampilanDaftarKelompokKesenian.hidden = false;
      detailKelompokKesenian.hidden = true;
      popup.classList.remove("mode-daftar");
      tombolLihatKelompokKesenian.hidden = false;
      namaPopup.hidden = false;
      gambarPopup.hidden = false;
      deskripsiPopup.hidden = false;

      namaPopup.textContent = namaKapanewon;
      deskripsiPopup.textContent = data
        ? data.deskripsi
        : `Jelajah seni dan budaya di Kapanewon ${namaKapanewon}.`;
      popupGambar.hidden = false;
      gambarPopup.hidden = false;
      gambarPopup.dataset.fallback = "false";
      const adaFotoKapanewon = fotoKapanewonTersedia.has(namaKapanewon);
      gambarPopup.src = data?.gambar || (adaFotoKapanewon ? `assets/images/${namaKapanewon}.jpg` : "assets/images/budaya-default.jpg");
      gambarPopup.alt = `Ilustrasi budaya ${namaKapanewon}`;
      popup.classList.add("aktif");
      container.classList.add("popup-terbuka");
      document.body.style.overflow = "hidden";

      jumlahKelompokKesenian.textContent = "Menghitung kelompok kesenian...";

      hitungKelompokKesenian(namaKapanewon).then((jumlah) => {
        if (namaPopup.textContent !== namaKapanewon) return;

        jumlahKelompokKesenian.textContent = jumlah === null
          ? "Jumlah kelompok kesenian belum tersedia"
          : `${jumlah} kelompok kesenian`;
      });

      if (wilayahTerpilih === wilayah && !pertahankanPilihan) {
        wilayah.classList.remove("wilayah-terpilih");
        wilayah.style.removeProperty("fill");
        wilayah.setAttribute("fill", wilayah.dataset.warnaAsli);
        wilayah.removeAttribute("stroke");
        wilayah.removeAttribute("stroke-width");
        wilayah.setAttribute("aria-pressed", "false");
        wilayahTerpilih = null;
        return;
      }

      if (wilayahTerpilih) {
        wilayahTerpilih.classList.remove("wilayah-terpilih");
        wilayahTerpilih.style.removeProperty("fill");
        wilayahTerpilih.setAttribute("fill", wilayahTerpilih.dataset.warnaAsli);
        wilayahTerpilih.removeAttribute("stroke");
        wilayahTerpilih.removeAttribute("stroke-width");
        wilayahTerpilih.setAttribute("aria-pressed", "false");
      }

      wilayahTerpilih = wilayah;
      wilayah.style.fill = "#F4A340";
      wilayah.setAttribute("stroke", "#FFE7A3");
      wilayah.setAttribute("stroke-width", "2");
      wilayah.setAttribute("aria-pressed", "true");
      wilayah.classList.add("wilayah-terpilih");
    }

    bukaKapanewonDariPencarian = (namaKapanewon) => {
      const wilayah = wilayahList.find(
        (item) => item.dataset.kapanewon === namaKapanewon
      );
      if (!wilayah) {
        throw new Error(`Kapanewon ${namaKapanewon} tidak ditemukan pada peta.`);
      }
      pilihWilayah(wilayah, true);
    };

    // Cari path wilayah dari target event, termasuk saat target berasal dari SVG.
    function dapatkanWilayah(target) {
      if (!(target instanceof Element)) return null;

      const wilayah = target.closest("path[data-kapanewon]");
      return wilayah && grupWilayah.contains(wilayah) ? wilayah : null;
    }

    peta.addEventListener("click", (event) => {
      const wilayah = dapatkanWilayah(event.target);
      if (wilayah) pilihWilayah(wilayah);
    });

    peta.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;

      const wilayah = dapatkanWilayah(event.target);
      if (!wilayah) return;

      event.preventDefault();
      pilihWilayah(wilayah);
    });

  })
    .catch((error) => {
      console.error("Gagal memuat peta:", error);
    });

  tombolTutup.addEventListener("click", () => {
    putarSound("soundKlik");
    daftarKelompokKesenian.hidden = true;
    tampilanDaftarKelompokKesenian.hidden = false;
    detailKelompokKesenian.hidden = true;
    popup.classList.remove("aktif");
    popup.classList.remove("mode-daftar");
    container.classList.remove("popup-terbuka");
    document.body.style.overflow = "";
  });

    // Ambil hanya kelompok kesenian yang sudah dipublikasikan pada kapanewon terpilih.
    async function ambilDataKelompokKesenian(namaKapanewon) {
    if (!supabaseClient) {
      console.error("Koneksi database belum siap: Supabase SDK gagal dimuat.");
      return null;
    }
    const { data, error } = await supabaseClient
      .from("kelompok_kesenian_budaya")
      .select("*")
      .eq("kapanewon", namaKapanewon)
      .eq("dipublikasikan", true)
      .order("kelompok_kesenian", { ascending: true });

    if (error) {
      console.error("Gagal mengambil data kelompok kesenian:", error);
      return null;
    }
    return data;
  };

  // Hitung jumlah kelompok kesenian publik untuk ditampilkan di popup wilayah.
  async function hitungKelompokKesenian(namaKapanewon) {
    if (!supabaseClient) {
      return null;
    }
    const { count, error } = await supabaseClient
      .from("kelompok_kesenian_budaya")
      .select("*", { count: "exact", head: true })
      .eq("kapanewon", namaKapanewon)
      .eq("dipublikasikan", true);

    if (error) {
      console.error("Gagal menghitung kelompok kesenian:", error.message);
      return null;
    }
    return count ?? 0;
  };

  async function ambilSemuaKelompokKesenianPublik() {
    if (!supabaseClient) {
      throw new Error("Koneksi ke database gagal: pustaka Supabase belum termuat. Periksa koneksi internet.");
    }
    if (kelompokKesenianPublikCache) return kelompokKesenianPublikCache;
    if (!kelompokKesenianPublikPromise) {
      kelompokKesenianPublikPromise = (async () => {
        const hasil = [];
        const ukuranHalaman = 1000;

        for (let offset = 0; ; offset += ukuranHalaman) {
          const { data, error } = await supabaseClient
            .from("kelompok_kesenian_budaya")
            .select("*")
            .eq("dipublikasikan", true)
            .order("id", { ascending: true })
            .range(offset, offset + ukuranHalaman - 1);

          if (error) {
            throw new Error(`Data pencarian kelompok kesenian gagal dimuat: ${error.message}`);
          }

          hasil.push(...(data || []));
          if (!data || data.length < ukuranHalaman) break;
        }

        kelompokKesenianPublikCache = hasil;
        return hasil;
      })();
    }

    try {
      return await kelompokKesenianPublikPromise;
    } catch (error) {
      kelompokKesenianPublikPromise = null;
      throw error;
    }
  }

  let pencarianPetaTimer = null;
  let pencarianPetaVersi = 0;

  // Buang tanda baca dan spasi serta pastikan awalan kode negara 62 untuk URL wa.me.
  function ambilNomorWhatsApp(kelompokKesenian) {
    let nomor = String(kelompokKesenian.no_whatsapp || kelompokKesenian.whatsapp || "").replace(/\D/g, "");
    if (nomor.startsWith("0")) {
      nomor = "62" + nomor.slice(1);
    } else if (nomor.startsWith("8")) {
      nomor = "62" + nomor;
    }
    return nomor;
  }

  // Isi panel detail di dalam popup Kapanewon.
  // Beberapa nama kolom foto/WhatsApp dicoba agar kompatibel dengan data lama.
  function isiDetailPopupKelompokKesenian(kelompokKesenian) {
    kelompokKesenianTerpilihSaatIni = kelompokKesenian;
    detailNamaKelompokKesenian.textContent = kelompokKesenian.kelompok_kesenian || "Nama kelompok kesenian";
    detailJenisKesenian.textContent =
      `Jenis kesenian: ${kelompokKesenian.jenis_kesenian || "-"}`;
    detailDeskripsi.replaceChildren();
    const teksDeskripsi = (kelompokKesenian.deskripsi || "").trim();
    const batasPanjangDeskripsi = 130;
    if (!teksDeskripsi) {
      detailDeskripsi.textContent = "Deskripsi belum tersedia.";
    } else if (teksDeskripsi.length > batasPanjangDeskripsi) {
      let potongan = teksDeskripsi.slice(0, batasPanjangDeskripsi);
      const spasiTerakhir = potongan.lastIndexOf(" ");
      if (spasiTerakhir > batasPanjangDeskripsi * 0.6) {
        potongan = potongan.slice(0, spasiTerakhir);
      }
      detailDeskripsi.append(document.createTextNode(`${potongan}..... `));

      const tombolBacaSelengkapnya = document.createElement("button");
      tombolBacaSelengkapnya.type = "button";
      tombolBacaSelengkapnya.className = "btn-baca-selengkapnya";
      tombolBacaSelengkapnya.textContent = "(baca selengkapnya)";
      tombolBacaSelengkapnya.addEventListener("click", () => {
        bukaProfilFullscreen(kelompokKesenian);
      });
      detailDeskripsi.append(tombolBacaSelengkapnya);
    } else {
      detailDeskripsi.textContent = teksDeskripsi;
    }
    detailAlamat.textContent = `Alamat: ${kelompokKesenian.alamat || "-"}`;

    const nomor = ambilNomorWhatsApp(kelompokKesenian);
    detailNomorWA.textContent = nomor ? `WhatsApp: ${nomor}` : "WhatsApp: -";
    detailTombolWA.hidden = !nomor;
    if (nomor) {
      detailTombolWA.href = `https://wa.me/${nomor}`;
    } else {
      detailTombolWA.removeAttribute("href");
    }

    const foto =
      kelompokKesenian.foto_url ||
      kelompokKesenian.url_foto ||
      kelompokKesenian.gambar_url ||
      kelompokKesenian.foto ||
      kelompokKesenian.gambar ||
      "";
    detailFotoKelompokKesenian.onerror = () => {
      detailFotoKelompokKesenian.hidden = true;
      detailGambar.hidden = true;
    };
    detailFotoKelompokKesenian.onload = () => {
      detailFotoKelompokKesenian.hidden = false;
      detailGambar.hidden = false;
    };
    detailGambar.hidden = !foto;
    detailFotoKelompokKesenian.hidden = !foto;
    detailFotoKelompokKesenian.src = foto;
    detailFotoKelompokKesenian.alt = foto
      ? `Dokumentasi ${kelompokKesenian.kelompok_kesenian || "kelompok kesenian"}`
      : "";
  }

  function tampilkanDetailDalamPopup(kelompokKesenian) {
    isiDetailPopupKelompokKesenian(kelompokKesenian);
    daftarKelompokKesenian.hidden = false;
    tampilanDaftarKelompokKesenian.hidden = true;
    detailKelompokKesenian.hidden = false;
    namaPopup.hidden = true;
    popupGambar.hidden = true;
    deskripsiPopup.hidden = true;
    tombolLihatKelompokKesenian.hidden = true;
    popup.classList.add("aktif", "mode-daftar");
    container.classList.add("popup-terbuka");
    document.body.style.overflow = "hidden";
    popup.scrollTop = 0;
  }

  function buatKartuKelompokKesenian(kelompokKesenian, pilihKelompok) {
    const kartu = document.createElement("article");
    kartu.className = "kartu-kelompok-kesenian";

    const judul = document.createElement("h4");
    judul.textContent = kelompokKesenian.kelompok_kesenian || "Nama belum tersedia";

    const kesenian = document.createElement("p");
    kesenian.textContent = `Jenis kesenian: ${kelompokKesenian.jenis_kesenian || "-"}`;

    const alamat = document.createElement("p");
    alamat.textContent = `Alamat: ${kelompokKesenian.alamat || "-"}`;

    const tombolDetail = document.createElement("button");
    tombolDetail.type = "button";
    tombolDetail.className = "btn-lihat-detail";
    tombolDetail.textContent = "Lihat detail";

    const bukaDetail = () => {
      putarSound("soundKlik");
      pilihKelompok(kelompokKesenian);
    };
    kartu.append(judul, kesenian, alamat, tombolDetail);
    kartu.addEventListener("click", bukaDetail);
    tombolDetail.addEventListener("click", (event) => {
      event.stopPropagation();
      bukaDetail();
    });
    return kartu;
  }

  async function tampilkanDaftarKelompokKesenian(namaKapanewon, kelompokPilihan = null) {
    const daftar = await ambilDataKelompokKesenian(namaKapanewon);
    judulKelompokKesenian.textContent = `Kapanewon ${namaKapanewon}`;
    isiDaftarKelompokKesenian.replaceChildren();

    if (daftar === null) {
      isiDaftarKelompokKesenian.textContent =
        "Data kelompok kesenian gagal dimuat. Silakan coba lagi.";
    } else if (daftar.length === 0) {
      isiDaftarKelompokKesenian.textContent =
        "Data kelompok kesenian untuk kapanewon ini belum tersedia.";
    } else {
      daftar.forEach((kelompokKesenian) => {
        isiDaftarKelompokKesenian.append(
          buatKartuKelompokKesenian(kelompokKesenian, tampilkanDetailDalamPopup)
        );
      });
    }

    daftarKelompokKesenian.hidden = false;
    popup.classList.add("mode-daftar");
    tampilanDaftarKelompokKesenian.hidden = false;
    detailKelompokKesenian.hidden = true;
    namaPopup.hidden = true;
    popupGambar.hidden = true;
    deskripsiPopup.hidden = true;
    tombolLihatKelompokKesenian.hidden = true;
    popup.classList.add("aktif");
    container.classList.add("popup-terbuka");
    document.body.style.overflow = "hidden";
    popup.scrollTop = 0;

    if (!kelompokPilihan) return true;
    const kelompokDitemukan = daftar?.find((item) => item.id === kelompokPilihan.id);
    if (!kelompokDitemukan) return false;
    tampilkanDetailDalamPopup(kelompokDitemukan);
    return true;
  }

  async function bukaHasilPencarianKelompok(kelompokKesenian) {
    try {
      if (!bukaKapanewonDariPencarian) {
        throw new Error("Peta belum siap. Silakan coba kembali sebentar lagi.");
      }
      bukaKapanewonDariPencarian(kelompokKesenian.kapanewon);
      const berhasilDibuka = await tampilkanDaftarKelompokKesenian(
        kelompokKesenian.kapanewon,
        kelompokKesenian
      );
      if (!berhasilDibuka) {
        statusPencarianPeta.textContent =
          "Data kelompok kesenian berubah. Coba jalankan pencarian kembali.";
      }
    } catch (error) {
      console.error("Gagal membuka hasil pencarian kelompok kesenian:", error);
      statusPencarianPeta.textContent =
        error.message || "Kelompok kesenian gagal dibuka. Silakan coba lagi.";
    }
  }

  inputCariPetaKelompok.addEventListener("input", () => {
    const versi = ++pencarianPetaVersi;
    const query = inputCariPetaKelompok.value.trim().toLocaleLowerCase("id");
    clearTimeout(pencarianPetaTimer);
    hasilPencarianPeta.replaceChildren();

    if (query.length < 2) {
      statusPencarianPeta.textContent =
        "Ketik minimal 2 karakter untuk mencari di seluruh Kapanewon.";
      return;
    }

    statusPencarianPeta.textContent = "Mencari kelompok kesenian...";
    pencarianPetaTimer = setTimeout(async () => {
      try {
        const semuaKelompok = await ambilSemuaKelompokKesenianPublik();
        if (versi !== pencarianPetaVersi) return;

        const hasil = semuaKelompok.filter((kelompok) => {
          const teks = [
            kelompok.kelompok_kesenian,
            kelompok.kapanewon,
            kelompok.jenis_kesenian,
            kelompok.alamat,
            kelompok.deskripsi,
          ].filter(Boolean).join(" ").toLocaleLowerCase("id");
          return teks.includes(query);
        });

        if (!hasil.length) {
          statusPencarianPeta.textContent =
            "Tidak ada kelompok kesenian yang cocok di seluruh Kapanewon.";
          return;
        }

        hasil.forEach((kelompok) => {
          hasilPencarianPeta.append(
            buatKartuKelompokKesenian(kelompok, bukaHasilPencarianKelompok)
          );
        });
        statusPencarianPeta.textContent =
          `${hasil.length} kelompok kesenian ditemukan di seluruh Kapanewon.`;
      } catch (error) {
        if (versi !== pencarianPetaVersi) return;
        console.error("Pencarian kelompok kesenian gagal:", error);
        statusPencarianPeta.textContent =
          error.message || "Pencarian gagal. Silakan coba lagi.";
      }
    }, 200);
  });

  tombolLihatKelompokKesenian.addEventListener("click", async () => {
    putarSound("soundKlik");
    await tampilkanDaftarKelompokKesenian(namaPopup.textContent);
  });

  tombolKembali.addEventListener("click", () => {
    putarSound("soundKlik");
    daftarKelompokKesenian.hidden = true;
    popup.classList.remove("mode-daftar");
    tampilanDaftarKelompokKesenian.hidden = false;
    detailKelompokKesenian.hidden = true;
    namaPopup.hidden = false;
    popupGambar.hidden = false;
    deskripsiPopup.hidden = false;
    tombolLihatKelompokKesenian.hidden = false;
    popup.classList.add("aktif");
    document.body.style.overflow = "";
  });

  tombolKembaliDaftarKelompokKesenian.addEventListener("click", () => {
    putarSound("soundKlik");
    detailKelompokKesenian.hidden = true;
    tampilanDaftarKelompokKesenian.hidden = false;
    popup.scrollTop = 0;
  });

  // ==========================================
  // LOGIKA PROFIL FULLSCREEN KELOMPOK KESENIAN
  // ==========================================
  function safeMediaUrl(value) {
    if (!value || typeof value !== "string") return "";
    try {
      const url = new URL(value.trim());
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function ambilEmbedYouTube(url) {
    if (!url || typeof url !== "string") return null;
    try {
      const parsed = new URL(url.trim());
      let videoId = "";
      if (parsed.hostname.includes("youtube.com")) {
        if (parsed.pathname === "/watch") {
          videoId = parsed.searchParams.get("v");
        } else if (parsed.pathname.startsWith("/embed/")) {
          videoId = parsed.pathname.split("/embed/")[1];
        } else if (parsed.pathname.startsWith("/shorts/")) {
          videoId = parsed.pathname.split("/shorts/")[1];
        }
      } else if (parsed.hostname.includes("youtu.be")) {
        videoId = parsed.pathname.slice(1);
      }
      if (videoId) {
        videoId = videoId.split("?")[0].split("&")[0];
        return `https://www.youtube-nocookie.com/embed/${videoId}`;
      }
    } catch {
      return null;
    }
    return null;
  }

  function bukaProfilFullscreen(kelompok) {
    if (!kelompok) return;
    putarSound("soundKlik");

    // Tautkan hash URL agar bisa dibagikan langsung
    if (kelompok.id) {
      window.location.hash = `#profil-${encodeURIComponent(kelompok.id)}`;
    }

    // Identitas
    const foto = kelompok.foto_url || kelompok.url_foto || kelompok.gambar_url || kelompok.foto || "assets/images/budaya-default.jpg";
    profilFullscreenFoto.src = foto;
    profilFullscreenFoto.alt = `Foto ${kelompok.kelompok_kesenian || "Kelompok Kesenian"}`;
    profilFullscreenFoto.onerror = () => {
      profilFullscreenFoto.src = "assets/images/budaya-default.jpg";
    };
    const bannerUrl = safeMediaUrl(kelompok.banner_url);
    profilFullscreenHero.style.backgroundImage = bannerUrl
      ? `linear-gradient(135deg, rgba(18, 44, 36, .78), rgba(28, 74, 60, .7)), url("${bannerUrl}")`
      : "";

    profilFullscreenNama.textContent = kelompok.kelompok_kesenian || "Nama belum tersedia";
    profilFullscreenJenis.textContent = kelompok.jenis_kesenian || "Seni Tradisi";
    profilFullscreenKapanewon.textContent = `Kapanewon ${kelompok.kapanewon || "-"}`;
    profilFullscreenAlamat.textContent = `📍 ${kelompok.alamat || "Alamat belum tercatat"}`;

    // Kontak WhatsApp & Pesan Tanggapan
    const nomorWA = ambilNomorWhatsApp(kelompok);
    if (nomorWA) {
      const waLink = `https://wa.me/${nomorWA}`;
      profilFullscreenWA.href = waLink;
      profilFullscreenWA.hidden = false;
      profilFullscreenKontakNo.textContent = `+${nomorWA}`;

      const pesanTanggapan = encodeURIComponent(
        `Halo ${kelompok.kelompok_kesenian || ""}, saya ingin berkonsultasi mengenai informasi paket / tanggapan pertunjukan kesenian melalui SENADA.`
      );
      profilFullscreenPesanTanggapan.href = `https://wa.me/${nomorWA}?text=${pesanTanggapan}`;
      profilFullscreenPesanTanggapan.hidden = false;
    } else {
      profilFullscreenWA.hidden = true;
      profilFullscreenPesanTanggapan.hidden = true;
      profilFullscreenKontakNo.textContent = "Belum dicantumkan";
    }

    // Tautan Media Sosial & Google Maps
    const links = [
      { el: profilFullscreenIG, url: kelompok.link_instagram },
      { el: profilFullscreenYT, url: kelompok.link_youtube },
      { el: profilFullscreenTikTok, url: kelompok.link_tiktok },
      { el: profilFullscreenGMaps, url: kelompok.link_gmaps },
      { el: profilFullscreenFB, url: kelompok.link_facebook },
    ];
    links.forEach(({ el, url }) => {
      if (el) {
        if (url && typeof url === "string" && url.trim().startsWith("http")) {
          el.href = url.trim();
          el.hidden = false;
        } else {
          el.hidden = true;
          el.removeAttribute("href");
        }
      }
    });

    // Deskripsi
    profilFullscreenDeskripsi.textContent = kelompok.deskripsi || "Deskripsi dan profil mendalam kelompok kesenian ini belum tersedia.";

    // Video Dokumentasi YouTube
    const embedUrl = ambilEmbedYouTube(kelompok.video_url);
    if (embedUrl) {
      profilFullscreenVideo.src = embedUrl;
      wrapVideoFullscreen.hidden = false;
    } else {
      profilFullscreenVideo.src = "";
      wrapVideoFullscreen.hidden = true;
    }

    // Galeri Foto Dokumentasi
    profilFullscreenGaleri.replaceChildren();
    let galeri = [];
    if (Array.isArray(kelompok.galeri_foto)) {
      galeri = kelompok.galeri_foto;
    } else if (typeof kelompok.galeri_foto === "string" && kelompok.galeri_foto.trim()) {
      try {
        galeri = JSON.parse(kelompok.galeri_foto);
      } catch {
        galeri = [];
      }
    }

    if (Array.isArray(galeri) && galeri.length > 0) {
      galeri.forEach((mediaData) => {
        const url = safeMediaUrl(typeof mediaData === "string" ? mediaData : mediaData?.url);
        if (!url) return;
        const type = typeof mediaData === "object" && mediaData?.type === "video"
          ? "video"
          : "image";
        const ratioOptions = type === "video" ? ["9:16", "16:9"] : ["9:16", "4:5", "1:1"];
        const ratio = typeof mediaData === "object" && ratioOptions.includes(mediaData?.ratio)
          ? mediaData.ratio
          : "1:1";
        const thumb = document.createElement("div");
        thumb.className = "galeri-item";
        thumb.style.aspectRatio = ratio.replace(":", " / ");

        if (type === "video") {
          const video = document.createElement("video");
          video.src = url;
          video.controls = true;
          video.playsInline = true;
          video.preload = "metadata";
          video.setAttribute("aria-label", `Video ${kelompok.kelompok_kesenian || "kesenian"}`);
          thumb.appendChild(video);
        } else {
          const img = document.createElement("img");
          img.src = url;
          img.alt = `Dokumentasi ${kelompok.kelompok_kesenian || "Kesenian"}`;
          img.loading = "lazy";
          thumb.appendChild(img);
          thumb.addEventListener("click", () => {
            bukaLightbox(url, img.alt);
          });
        }
        profilFullscreenGaleri.appendChild(thumb);
      });
      wrapGaleriFullscreen.hidden = false;
    } else {
      wrapGaleriFullscreen.hidden = true;
    }

    // Paket & Tarif Tanggapan
    if (kelompok.tarif_paket && kelompok.tarif_paket.trim()) {
      profilFullscreenTarif.textContent = kelompok.tarif_paket;
    } else {
      profilFullscreenTarif.textContent = "Tarif dan penyesuaian paket pementasan dapat dinegosiasikan langsung dengan narahubung.";
    }

    // Jadwal Latihan / Kegiatan
    if (kelompok.jadwal_latihan && kelompok.jadwal_latihan.trim()) {
      profilFullscreenJadwal.textContent = kelompok.jadwal_latihan;
    } else {
      profilFullscreenJadwal.textContent = "Jadwal kegiatan atau latihan rutin belum dicantumkan.";
    }

    // Buka modal fullscreen
    modalProfilFullscreen.hidden = false;
    document.body.style.overflow = "hidden";
    const scrollBody = modalProfilFullscreen.querySelector(".fullscreen-scroll-body");
    if (scrollBody) scrollBody.scrollTop = 0;
  }

  function tutupProfilFullscreenModal() {
    putarSound("soundKlik");
    modalProfilFullscreen.hidden = true;
    profilFullscreenVideo.src = ""; // Menghentikan pemutaran audio/video

    // Kembalikan overflow body bila popup utama tidak sedang aktif
    if (!popup.classList.contains("aktif")) {
      document.body.style.overflow = "";
    }

    // Hapus hash profil dari URL secara halus tanpa reload
    if (window.location.hash.startsWith("#profil-")) {
      history.pushState("", document.title, window.location.pathname + window.location.search);
    }
  }

  function bukaLightbox(src, alt) {
    putarSound("soundKlik");
    lightboxImg.src = src;
    lightboxImg.alt = alt || "Foto Dokumentasi";
    lightboxModal.hidden = false;
  }

  function tutupLightboxModal() {
    putarSound("soundKlik");
    lightboxModal.hidden = true;
    lightboxImg.src = "";
  }

  // Event Listeners Fullscreen
  bukaFullscreenDariDetail.addEventListener("click", () => {
    if (kelompokKesenianTerpilihSaatIni) {
      bukaProfilFullscreen(kelompokKesenianTerpilihSaatIni);
    }
  });

  tutupProfilFullscreen.addEventListener("click", tutupProfilFullscreenModal);

  bagikanProfilFullscreen.addEventListener("click", async () => {
    putarSound("soundKlik");
    const url = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const dummy = document.createElement("input");
        dummy.value = url;
        document.body.appendChild(dummy);
        dummy.select();
        document.execCommand("copy");
        document.body.removeChild(dummy);
      }
      const teksAsli = bagikanProfilFullscreen.textContent;
      bagikanProfilFullscreen.textContent = "✓ Tautan Disalin!";
      setTimeout(() => {
        bagikanProfilFullscreen.textContent = teksAsli;
      }, 2000);
    } catch {
      alert(`Salin tautan ini: ${url}`);
    }
  });

  // Lightbox listener
  tutupLightbox.addEventListener("click", tutupLightboxModal);
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) tutupLightboxModal();
  });

  // Listener tombol Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!lightboxModal.hidden) {
        tutupLightboxModal();
      } else if (!modalProfilFullscreen.hidden) {
        tutupProfilFullscreenModal();
      }
    }
  });

  // Deep-linking hash URL handler
  async function periksaHashProfil() {
    const hash = window.location.hash;
    if (hash.startsWith("#profil-")) {
      const idDicari = decodeURIComponent(hash.replace("#profil-", ""));
      try {
        const semua = await ambilSemuaKelompokKesenianPublik();
        const sasaran = semua.find((k) => String(k.id) === String(idDicari));
        if (sasaran) {
          bukaProfilFullscreen(sasaran);
        }
      } catch (err) {
        console.error("Gagal memuat profil dari tautan:", err);
      }
    }
  }

  window.addEventListener("hashchange", periksaHashProfil);
  periksaHashProfil();

  // Jalankan saat halaman pertama dibuka, termasuk bila browser memulihkan scroll.
  updateScrollAnimation();
})();
