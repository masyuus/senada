"use strict";

const SUPABASE_URL = "https://anjwlwnysttwyqbewyfj.supabase.co";
const SUPABASE_KEY = "sb_publishable_kRgEjIGEumAFpCvZf9oO4A_3YiETSkQ";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const MAX_MEDIA_ITEMS = 20;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 20 * 1024 * 1024;
const MAX_VIDEO_DURATION_SECONDS = 30;
const galleryRatios = {
  image: ["9:16", "4:5", "1:1"],
  video: ["9:16", "16:9"],
};

// Elemen formulir, pesan, dan panel status yang dipakai oleh semua alur autentikasi.
const authForms = document.querySelector("#authForms");
const panelAkun = document.querySelector("#panelAkun");
const authShell = document.querySelector(".auth-shell");
const authCard = document.querySelector(".auth-card");
const pesanAuth = document.querySelector("#pesanAuth");
const formLogin = document.querySelector("#formLogin");
const formDaftar = document.querySelector("#formDaftar");
const formResetPassword = document.querySelector("#formResetPassword");
const formTabs = document.querySelector(".form-tabs");
const tabLogin = document.querySelector("#tabLogin");
const tabDaftar = document.querySelector("#tabDaftar");
const lupaPassword = document.querySelector("#lupaPassword");
const statusLabels = {
  menunggu_persetujuan: {
    title: "Menunggu persetujuan Dinas",
    detail: "Pengajuan sudah tercatat dan belum ditampilkan kepada publik.",
  },
  disetujui: {
    title: "Disetujui",
    detail: "Pengajuan telah disetujui Dinas.",
  },
  perlu_perbaikan: {
    title: "Perlu perbaikan",
    detail: "Silakan hubungi Dinas untuk mengetahui bagian yang perlu diperbaiki.",
  },
  ditolak: {
    title: "Belum disetujui",
    detail: "Silakan hubungi Dinas untuk informasi lebih lanjut.",
  },
};
let sedangResetPassword = window.location.hash.includes("type=recovery");
let dataPengajuanAktif = null;
let galeriDraftSaatIni = [];
let previewFotoObjectUrl = "";
let previewBannerObjectUrl = "";

function parseGaleriArray(val) {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string" && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mediaRatio(type, ratio) {
  return galleryRatios[type]?.includes(ratio)
    ? ratio
    : type === "video" ? "16:9" : "1:1";
}

function ambilPathStorage(url) {
  if (!url || typeof url !== "string") return "";
  try {
    const parsed = new URL(url);
    const basePath = "/storage/v1/object/public/sanggar-foto/";
    const pathStart = parsed.pathname.indexOf(basePath);
    return pathStart < 0
      ? ""
      : decodeURIComponent(parsed.pathname.slice(pathStart + basePath.length));
  } catch {
    return "";
  }
}

function normalisasiMedia(item) {
  const url = typeof item === "string" ? item : item?.url;
  if (!url) return null;
  const type = typeof item === "object" && item?.type === "video" ? "video" : "image";
  return {
    url,
    type,
    ratio: mediaRatio(type, typeof item === "object" ? item?.ratio : ""),
    path: typeof item === "object" && item?.path ? item.path : ambilPathStorage(url),
  };
}

function terapkanBanner(element, value) {
  if (!element) return;
  const url = safeHttpUrl(value) || (String(value || "").startsWith("blob:") ? value : "");
  element.style.backgroundImage = url
    ? `linear-gradient(135deg, rgba(24, 60, 49, .72), rgba(24, 60, 49, .58)), url("${url}")`
    : "";
}

function lepaskanPreviewEdit() {
  if (previewFotoObjectUrl) URL.revokeObjectURL(previewFotoObjectUrl);
  if (previewBannerObjectUrl) URL.revokeObjectURL(previewBannerObjectUrl);
  galeriDraftSaatIni.forEach((media) => {
    if (media.previewUrl) URL.revokeObjectURL(media.previewUrl);
  });
  previewFotoObjectUrl = "";
  previewBannerObjectUrl = "";
}

function ambilEmbedYouTube(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const parsed = new URL(url.trim());
    let videoId = "";
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname === "/watch") videoId = parsed.searchParams.get("v");
      else if (parsed.pathname.startsWith("/embed/")) videoId = parsed.pathname.split("/embed/")[1];
      else if (parsed.pathname.startsWith("/shorts/")) videoId = parsed.pathname.split("/shorts/")[1];
    } else if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.slice(1);
    }
    if (videoId) {
      return `https://www.youtube-nocookie.com/embed/${videoId.split("?")[0].split("&")[0]}`;
    }
  } catch {
    return null;
  }
  return null;
}

function safeHttpUrl(val) {
  if (!val || typeof val !== "string") return "";
  try {
    const url = new URL(val.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

// Tombol mata hanya mengubah tipe input lokal, tidak mengirim password ke mana pun.
document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.getAttribute("aria-controls"));
    const tampilkan = input.type === "password";
    input.type = tampilkan ? "text" : "password";
    button.setAttribute("aria-label", `${tampilkan ? "Sembunyikan" : "Lihat"} password`);
    button.setAttribute("aria-pressed", String(tampilkan));
  });
});

function showMessage(message, isError) {
  // Gunakan satu area pesan agar hasil proses mudah dilihat dan diumumkan pembaca layar.
  pesanAuth.textContent = message;
  pesanAuth.classList.toggle("error", Boolean(isError));
}

function setFormMode(mode) {
  // Tab hanya menukar tampilan antara login dan pendaftaran.
  const isLogin = mode === "login";
  const isDaftar = mode === "daftar";
  formLogin.hidden = !isLogin;
  formDaftar.hidden = !isDaftar;
  formResetPassword.hidden = true;
  formTabs.hidden = false;
  tabLogin.classList.toggle("active", isLogin);
  tabDaftar.classList.toggle("active", isDaftar);
  tabLogin.setAttribute("aria-pressed", String(isLogin));
  tabDaftar.setAttribute("aria-pressed", String(isDaftar));
  document.querySelector("#judulHalaman").textContent = isLogin ? "Login Kelompok Kesenian" : "Daftar Kelompok Kesenian";
  document.querySelector("#keteranganForm").textContent = isLogin
    ? "Masuk dengan email, NIK, atau username untuk memantau pengajuan kelompok kesenian Anda."
    : "Buat akun dengan email dan password untuk mengajukan profil kelompok kesenian.";
  showMessage("", false);
}

function tampilkanFormResetPassword() {
  // Mode pemulihan dibuka setelah Supabase mengembalikan sesi dari tautan email.
  sedangResetPassword = true;
  authForms.hidden = false;
  panelAkun.hidden = true;
  formLogin.hidden = true;
  formDaftar.hidden = true;
  formResetPassword.hidden = false;
  formTabs.hidden = true;
  document.querySelector("#judulHalaman").textContent = "Atur ulang password";
  document.querySelector("#keteranganForm").textContent =
    "Buat password baru untuk akun kelompok kesenian Anda.";
  showMessage("", false);
}

async function tampilkanStatus(user) {
  // Setelah login, baca hanya pengajuan milik user yang sedang aktif.
  authForms.hidden = true;
  panelAkun.hidden = false;
  authShell.classList.add("account-mode");
  authCard.classList.add("account-mode");
  document.querySelector("#emailAkun").textContent = user.email || "";
  document.querySelector("#statusPengajuan").textContent = "Memuat...";
  document.querySelector("#detailPengajuan").textContent = "";
  document.querySelector("#profilRingkasan").hidden = true;
  document.querySelector("#formEditProfil").hidden = true;
  document.querySelector("#tombolEditProfil").hidden = true;
  document.querySelector("#catatanDinas").hidden = true;
  document.querySelector("#catatanDinas").textContent = "";
  dataPengajuanAktif = null;
  showMessage("", false);

  const { data, error } = await supabaseClient
    .from("kelompok_kesenian_pengajuan")
    .select("kelompok_kesenian, nik, username, kapanewon, jenis_kesenian, deskripsi, alamat, no_whatsapp, foto_url, banner_url, status, catatan_dinas, jadwal_latihan, tarif_paket, video_url, galeri_foto, link_instagram, link_youtube, link_tiktok, link_gmaps, link_facebook")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Status pengajuan gagal dimuat: ${error.message}`);
  }

  if (!data) {
    document.querySelector("#statusPengajuan").textContent = "Pengajuan belum ditemukan";
    document.querySelector("#detailPengajuan").textContent =
      "Akun ini belum memiliki data kelompok kesenian. Hubungi pengelola SENADA untuk pemeriksaan.";
    return;
  }
  dataPengajuanAktif = data;
  document.querySelector("#emailAkun").textContent = [
    user.email,
    data.username ? `Username: ${data.username}` : "",
    data.nik ? `NIK: ${data.nik}` : "",
  ].filter(Boolean).join(" · ");

  const status = statusLabels[data.status];
  const statusElement = document.querySelector("#statusPengajuan");
  statusElement.textContent = status ? status.title : "Status belum dikenali";
  statusElement.closest(".status-card").dataset.status = data.status || "unknown";
  document.querySelector(".status-card-mark").textContent =
    data.status === "disetujui" ? "✓" :
    data.status === "menunggu_persetujuan" ? "…" : "!";
  document.querySelector("#detailPengajuan").textContent = [
    data.kelompok_kesenian,
    data.kapanewon,
    status ? status.detail : "Hubungi Dinas untuk informasi status.",
  ].filter(Boolean).join(" · ");

  const catatanDinas = document.querySelector("#catatanDinas");
  if (data.catatan_dinas) {
    catatanDinas.hidden = false;
    catatanDinas.textContent = `Catatan Dinas: ${data.catatan_dinas}`;
  } else {
    catatanDinas.hidden = true;
    catatanDinas.textContent = "";
  }

  const daftarGaleri = parseGaleriArray(data.galeri_foto)
    .map(normalisasiMedia)
    .filter(Boolean);

  document.querySelector("#profilNama").textContent = data.kelompok_kesenian || "Nama Kelompok Kesenian";
  document.querySelector("#profilJenis").textContent = data.jenis_kesenian || "Seni Tradisi";
  document.querySelector("#profilKapanewon").textContent = data.kapanewon ? `Kapanewon ${data.kapanewon}` : "-";
  document.querySelector("#profilAlamat").textContent = `📍 ${data.alamat || "Alamat belum dicantumkan"}`;
  document.querySelector("#profilDeskripsi").textContent = data.deskripsi || "Deskripsi belum tersedia.";
  document.querySelector("#profilTarif").textContent =
    data.tarif_paket || "Tarif dan paket pementasan belum dicantumkan.";
  document.querySelector("#profilJadwal").textContent =
    data.jadwal_latihan || "Jadwal latihan / kegiatan belum dicantumkan.";
  document.querySelector("#profilWhatsApp").textContent = data.no_whatsapp ? `+${bersihkanNomorWhatsApp(data.no_whatsapp)}` : "-";
  document.querySelector("#profilNik").textContent = data.nik || "-";
  document.querySelector("#profilUsername").textContent = data.username || "-";
  document.querySelector("#profilGaleri").textContent = `${daftarGaleri.length} media`;

  // Foto Hero
  const fotoProfil = document.querySelector("#fotoProfil");
  const fotoUrl = safeHttpUrl(data.foto_url);
  fotoProfil.onerror = () => {
    fotoProfil.src = "assets/images/budaya-default.jpg";
  };
  fotoProfil.src = fotoUrl || "assets/images/budaya-default.jpg";
  fotoProfil.alt = `Foto ${data.kelompok_kesenian || "kelompok kesenian"}`;
  terapkanBanner(document.querySelector("#profilHeroBanner"), data.banner_url);

  // Tautan Media Sosial & Kontak
  const nomorWA = bersihkanNomorWhatsApp(data.no_whatsapp);
  const sosmedLinks = [
    { id: "#profilWhatsAppLink", url: nomorWA ? `https://wa.me/${nomorWA}` : "" },
    { id: "#profilIGLink", url: safeHttpUrl(data.link_instagram) },
    { id: "#profilYTLink", url: safeHttpUrl(data.link_youtube) },
    { id: "#profilTikTokLink", url: safeHttpUrl(data.link_tiktok) },
    { id: "#profilGMapsLink", url: safeHttpUrl(data.link_gmaps) },
    { id: "#profilFBLink", url: safeHttpUrl(data.link_FB) },
  ];
  let adaSosmed = false;
  sosmedLinks.forEach(({ id, url }) => {
    const el = document.querySelector(id);
    if (!el) return;
    if (url) {
      el.href = url;
      el.hidden = false;
      adaSosmed = true;
    } else {
      el.hidden = true;
      el.removeAttribute("href");
    }
  });
  document.querySelector("#profilSosmedKosong").hidden = adaSosmed;

  // Video Dokumentasi YouTube
  const embedUrl = ambilEmbedYouTube(data.video_url);
  const wrapVideo = document.querySelector("#wrapProfilVideo");
  const iframeVideo = document.querySelector("#profilVideoIframe");
  const videoKosong = document.querySelector("#profilVideoKosong");
  if (embedUrl) {
    iframeVideo.src = embedUrl;
    wrapVideo.hidden = false;
    videoKosong.hidden = true;
  } else {
    iframeVideo.src = "";
    wrapVideo.hidden = true;
    videoKosong.hidden = false;
  }

  // Galeri Foto Dokumentasi
  const galeriGrid = document.querySelector("#profilGaleriGrid");
  const galeriKosong = document.querySelector("#profilGaleriKosong");
  galeriGrid.replaceChildren();
  if (daftarGaleri.length > 0) {
    daftarGaleri.forEach((mediaItem) => {
      const url = safeHttpUrl(mediaItem.url);
      if (!url) return;
      const item = document.createElement("div");
      item.className = "galeri-item";
      item.style.aspectRatio = mediaItem.ratio.replace(":", " / ");
      if (mediaItem.type === "video") {
        const video = document.createElement("video");
        video.src = url;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.setAttribute("aria-label", `Video ${data.kelompok_kesenian || "kesenian"}`);
        item.appendChild(video);
      } else {
        const img = document.createElement("img");
        img.src = url;
        img.alt = `Dokumentasi ${data.kelompok_kesenian || "Kesenian"}`;
        img.loading = "lazy";
        item.appendChild(img);
      }
      galeriGrid.appendChild(item);
    });
    galeriGrid.hidden = false;
    galeriKosong.hidden = true;
  } else {
    galeriGrid.hidden = true;
    galeriKosong.hidden = false;
  }

  document.querySelector("#profilRingkasan").hidden = false;
  const tombolEdit = document.querySelector("#tombolEditProfil");
  tombolEdit.hidden = false;
}

function formatAuthErrorMessage(error) {
  const msg = (error?.message || "").toLowerCase();
  if (msg.includes("username_key") || msg.includes("pengajuan_username")) {
    return "Username ini sudah digunakan. Silakan pilih username lain.";
  }
  if (msg.includes("nik_key") || msg.includes("pengajuan_nik")) {
    return "NIK Kebudayaan ini sudah terdaftar. Gunakan NIK lain atau hubungi Dinas.";
  }
  if (msg.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan gunakan menu Login.";
  }
  if (msg.includes("duplicate key") || msg.includes("database error saving new user")) {
    return "Gagal mendaftarkan akun. NIK Kebudayaan atau Username kemungkinan sudah terdaftar.";
  }
  if (msg.includes("invalid login credentials")) {
    return "Email, NIK, username, atau password salah.";
  }
  return error?.message || "Terjadi kesalahan. Silakan coba lagi.";
}

function bersihkanNomorWhatsApp(val) {
  let nomor = String(val || "").replace(/\D/g, "");
  if (nomor.startsWith("0")) nomor = "62" + nomor.slice(1);
  else if (nomor.startsWith("8")) nomor = "62" + nomor;
  return nomor;
}

async function withBusyButton(button, action) {
  // Cegah klik berulang dan tampilkan error jika permintaan Supabase gagal.
  button.disabled = true;
  try {
    await action();
  } catch (error) {
    showMessage(formatAuthErrorMessage(error), true);
  } finally {
    button.disabled = false;
  }
}

function validasiFotoKelompokKesenian(file) {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Foto harus berformat JPG, PNG, atau WebP.");
  }
  if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    throw new Error("Ukuran foto harus lebih dari 0 dan maksimal 5 MB.");
  }
}

async function validasiMediaKelompokKesenian(file) {
  if (file.type.startsWith("image/")) {
    validasiFotoKelompokKesenian(file);
    return "image";
  }
  if (!["video/mp4", "video/webm"].includes(file.type)) {
    throw new Error("Media harus berupa JPG, PNG, WebP, MP4, atau WebM.");
  }
  if (file.size === 0 || file.size > MAX_VIDEO_SIZE) {
    throw new Error("Video maksimal 20 MB. Kompres video terlebih dahulu jika ukurannya lebih besar.");
  }

  const previewUrl = URL.createObjectURL(file);
  try {
    const duration = await new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => resolve(video.duration);
      video.onerror = () => reject(new Error("Durasi video tidak dapat diperiksa."));
      video.src = previewUrl;
    });
    if (!Number.isFinite(duration) || duration <= 0 || duration > MAX_VIDEO_DURATION_SECONDS) {
      throw new Error("Durasi video maksimal 30 detik.");
    }
  } finally {
    URL.revokeObjectURL(previewUrl);
  }
  return "video";
}

async function unggahFotoKelompokKesenian(file, userId) {
  validasiFotoKelompokKesenian(file);
  const objectPath = `${userId}/profil`;
  const { error } = await supabaseClient.storage
    .from("sanggar-foto")
    .upload(objectPath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: true,
    });
  if (error) {
    throw new Error(`Foto gagal diunggah: ${error.message}`);
  }

  const publicUrl = supabaseClient.storage.from("sanggar-foto").getPublicUrl(objectPath).data.publicUrl;
  return `${publicUrl}?v=${Date.now()}`;
}

async function unggahBannerKelompokKesenian(file, userId) {
  validasiFotoKelompokKesenian(file);
  const objectPath = `${userId}/banner`;
  const { error } = await supabaseClient.storage
    .from("sanggar-foto")
    .upload(objectPath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: true,
    });
  if (error) throw new Error(`Banner gagal diunggah: ${error.message}`);
  const publicUrl = supabaseClient.storage.from("sanggar-foto").getPublicUrl(objectPath).data.publicUrl;
  return `${publicUrl}?v=${Date.now()}`;
}

async function unggahGaleriKelompokKesenian(mediaDraft, userId) {
  const mediaTersimpan = [];
  const uploadedPaths = [];
  try {
    for (const media of mediaDraft) {
      if (!media.file) {
        mediaTersimpan.push({
          url: media.url,
          type: media.type,
          ratio: media.ratio,
          ...(media.path ? { path: media.path } : {}),
        });
        continue;
      }

      const type = await validasiMediaKelompokKesenian(media.file);
      const extension = type === "video"
        ? media.file.type === "video/webm" ? "webm" : "mp4"
        : media.file.type.split("/")[1];
      const objectPath = `${userId}/galeri/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabaseClient.storage
        .from("sanggar-foto")
        .upload(objectPath, media.file, {
          cacheControl: "3600",
          contentType: media.file.type,
          upsert: false,
        });
      if (error) {
        throw new Error(`Media gagal diunggah: ${error.message}`);
      }
      uploadedPaths.push(objectPath);
      const publicUrl = supabaseClient.storage.from("sanggar-foto").getPublicUrl(objectPath).data.publicUrl;
      mediaTersimpan.push({
        url: publicUrl,
        type,
        ratio: media.ratio,
        path: objectPath,
      });
    }
  } catch (error) {
    if (uploadedPaths.length) {
      const { error: cleanupError } = await supabaseClient.storage
        .from("sanggar-foto")
        .remove(uploadedPaths);
      if (cleanupError) {
        console.error("Partially uploaded media could not be removed:", cleanupError.message);
        if (error instanceof Error) {
          throw new Error(`${error.message} Beberapa file yang sempat terunggah perlu dibersihkan.`);
        }
      }
    }
    throw error;
  }
  return { media: mediaTersimpan, uploadedPaths };
}

async function simpanProfilKelompokKesenian(profil) {
  const { error } = await supabaseClient.rpc("kelompok_kesenian_edit_profil", {
    p_kelompok_kesenian: profil.kelompok_kesenian,
    p_kapanewon: profil.kapanewon,
    p_jenis_kesenian: profil.jenis_kesenian || "",
    p_deskripsi: profil.deskripsi || "",
    p_alamat: profil.alamat || "",
    p_nomor_wa: profil.no_whatsapp || "",
    p_foto_url: profil.foto_url || "",
    p_jadwal_latihan: profil.jadwal_latihan || "",
    p_tarif_paket: profil.tarif_paket || "",
    p_video_url: profil.video_url || "",
    p_galeri_foto: Array.isArray(profil.galeri_foto) ? profil.galeri_foto : [],
    p_link_instagram: profil.link_instagram || "",
    p_link_youtube: profil.link_youtube || "",
    p_link_tiktok: profil.link_tiktok || "",
    p_link_gmaps: profil.link_gmaps || "",
    p_link_facebook: profil.link_facebook || "",
    p_banner_url: profil.banner_url || "",
  });
  if (error) {
    throw new Error(`Profil gagal disimpan: ${error.message}`);
  }
}

tabLogin.addEventListener("click", () => setFormMode("login"));
tabDaftar.addEventListener("click", () => setFormMode("daftar"));

lupaPassword.addEventListener("click", () => {
  const identifier = document.querySelector("#identifierLogin").value.trim();
  if (!identifier) {
    showMessage("Masukkan email akun Anda untuk meminta tautan reset password.", true);
    document.querySelector("#identifierLogin").focus();
    return;
  }
  if (!identifier.includes("@")) {
    showMessage("Untuk reset password, masukkan alamat email akun Anda.", true);
    return;
  }

  withBusyButton(lupaPassword, async () => {
    showMessage("Mengirim tautan reset password...", false);
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await supabaseClient.auth.resetPasswordForEmail(identifier, {
      redirectTo,
    });
    if (error) throw error;
    showMessage(
      "Jika email terdaftar, tautan reset password akan dikirim. Periksa inbox dan folder spam.",
      false
    );
  });
});

async function cekAkunTerdaftar(identifier) {
  try {
    const { data, error } = await supabaseClient.rpc("cek_akun_kelompok_kesenian", {
      p_identifier: identifier,
    });
    if (error) return null;
    return Boolean(data);
  } catch {
    return null;
  }
}

formLogin.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = formLogin.querySelector('button[type="submit"]');
  const identifier = document.querySelector("#identifierLogin").value.trim();
  const password = document.querySelector("#passwordLogin").value;

  withBusyButton(button, async () => {
    showMessage("Sedang masuk...", false);
    if (identifier.includes("@")) {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: identifier,
        password,
      });
      if (error) {
        const msg = (error.message || "").toLowerCase();
        if (msg.includes("invalid login credentials")) {
          const terdaftar = await cekAkunTerdaftar(identifier);
          if (terdaftar === false) {
            throw new Error(
              "Akun belum terdaftar. Silakan klik tab 'Daftar akun' untuk mendaftar."
            );
          }
          if (terdaftar === true) {
            throw new Error("Password salah. Periksa kembali password Anda atau gunakan menu 'Lupa password?'.");
          }
        }
        throw error;
      }
      await tampilkanStatus(data.user);
      return;
    }

    const { data, error } = await supabaseClient.functions.invoke("sanggar-login", {
      body: { identifier, password },
    });
    if (error || !data?.access_token || !data?.refresh_token) {
      const terdaftar = await cekAkunTerdaftar(identifier);
      if (terdaftar === false) {
        throw new Error(
          "Akun belum terdaftar. NIK atau username tidak ditemukan. Silakan klik tab 'Daftar akun' untuk mendaftar."
        );
      }
      if (error) throw error;
      throw new Error("Password salah atau sesi login gagal. Periksa NIK/username dan password Anda.");
    }
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.setSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    });
    if (sessionError) throw sessionError;
    if (!sessionData.user) throw new Error("Sesi login tidak valid. Silakan coba lagi.");
    await tampilkanStatus(sessionData.user);
  });
});

formResetPassword.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = formResetPassword.querySelector('button[type="submit"]');
  const password = document.querySelector("#passwordBaru").value;
  const konfirmasiPassword = document.querySelector("#konfirmasiPasswordBaru").value;

  if (password !== konfirmasiPassword) {
    showMessage("Konfirmasi password tidak sama.", true);
    return;
  }

  withBusyButton(button, async () => {
    showMessage("Menyimpan password baru...", false);
    const { data, error } = await supabaseClient.auth.updateUser({ password });
    if (error) throw error;
    if (!data.user) throw new Error("Password berubah, tetapi data akun tidak ditemukan.");
    sedangResetPassword = false;
    await tampilkanStatus(data.user);
    showMessage("Password berhasil diperbarui.", false);
  });
});

formDaftar.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = formDaftar.querySelector('button[type="submit"]');
  const namaKelompokKesenian = document.querySelector("#namaKelompokKesenian").value.trim();
  const nik = document.querySelector("#nikDaftar").value.trim();
  const username = document.querySelector("#usernameDaftar").value.trim().toLowerCase();
  const kapanewon = document.querySelector("#kapanewon").value;
  const email = document.querySelector("#emailDaftar").value.trim();
  const password = document.querySelector("#passwordDaftar").value;
  const konfirmasiPassword = document.querySelector("#konfirmasiPassword").value;
  const fotoFile = document.querySelector("#fotoDaftar").files[0] || null;

  if (nik.length > 50 || !/^\d+(?:\.\d+)+$/.test(nik)) {
    showMessage("Masukkan NIK Kebudayaan berupa angka dan titik dengan format yang valid.", true);
    return;
  }
  if (!/^[a-z][a-z0-9._-]{2,29}$/.test(username)) {
    showMessage("Username harus 3–30 karakter, diawali huruf, dan hanya berisi huruf, angka, titik, garis bawah, atau tanda hubung.", true);
    return;
  }
  if (password !== konfirmasiPassword) {
    showMessage("Konfirmasi password tidak sama.", true);
    return;
  }
  if (fotoFile) {
    try {
      validasiFotoKelompokKesenian(fotoFile);
    } catch (error) {
      showMessage(error.message, true);
      return;
    }
  }

  withBusyButton(button, async () => {
    showMessage("Mendaftarkan akun...", false);
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          kelompok_kesenian: namaKelompokKesenian,
          nik,
          username,
          kapanewon,
          jenis_kesenian: document.querySelector("#jenisKesenian").value.trim(),
          deskripsi: document.querySelector("#deskripsiDaftar").value.trim(),
          alamat: document.querySelector("#alamatDaftar").value.trim(),
          no_whatsapp: bersihkanNomorWhatsApp(document.querySelector("#nomorWADaftar").value),
        },
      },
    });
    if (error) throw error;

    if (data.session && data.user) {
      await tampilkanStatus(data.user);
      if (fotoFile) {
        try {
          if (!dataPengajuanAktif) {
            throw new Error("Data pengajuan belum tersedia untuk menyimpan foto.");
          }
          const fotoUrl = await unggahFotoKelompokKesenian(fotoFile, data.user.id);
          await simpanProfilKelompokKesenian({ ...dataPengajuanAktif, foto_url: fotoUrl });
          await tampilkanStatus(data.user);
        } catch (error) {
          throw new Error(
            `Akun berhasil dibuat, tetapi foto belum tersimpan. Anda dapat mengunggahnya setelah login melalui Edit profil. ${error.message}`
          );
        }
      }
      showMessage(
        fotoFile
          ? "Akun dan foto berhasil dibuat. Pengajuan menunggu persetujuan Dinas."
          : "Akun berhasil dibuat. Pengajuan menunggu persetujuan Dinas.",
        false
      );
    } else {
      setFormMode("login");
      showMessage(
        fotoFile
          ? "Akun dibuat. Verifikasi email, lalu login dan pilih ulang foto melalui Edit profil."
          : "Akun dibuat. Periksa email untuk verifikasi, lalu login untuk memantau pengajuan.",
        false
      );
    }
  });
});

document.querySelector("#tombolKeluar").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  await withBusyButton(button, async () => {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
    panelAkun.hidden = true;
    authForms.hidden = false;
    authShell.classList.remove("account-mode");
    authCard.classList.remove("account-mode");
    sedangResetPassword = false;
    dataPengajuanAktif = null;
    document.querySelector("#profilRingkasan").hidden = true;
    document.querySelector("#formEditProfil").hidden = true;
    formLogin.reset();
    setFormMode("login");
    showMessage("Anda telah keluar.", false);
  });
});

function renderGaleriEditPreview() {
  const previewGrid = document.querySelector("#editGaleriPreviewGrid");
  const hintGaleri = document.querySelector("#statusGaleriFotoSaatIni");
  if (!previewGrid) return;

  previewGrid.replaceChildren();
  galeriDraftSaatIni.forEach((media, idx) => {
    const url = media.previewUrl || safeHttpUrl(media.url);
    if (!url) return;

    const card = document.createElement("div");
    card.className = "media-edit-card";
    const preview = document.createElement("div");
    preview.className = "galeri-item";
    preview.style.aspectRatio = media.ratio.replace(":", " / ");
    const mediaElement = document.createElement(media.type === "video" ? "video" : "img");
    mediaElement.src = url;
    if (media.type === "video") {
      mediaElement.controls = true;
      mediaElement.playsInline = true;
      mediaElement.preload = "metadata";
    } else {
      mediaElement.alt = `Foto galeri ${idx + 1}`;
      mediaElement.loading = "lazy";
    }

    const btnHapus = document.createElement("button");
    btnHapus.type = "button";
    btnHapus.className = "btn-hapus-galeri";
    btnHapus.title = "Hapus media ini dari galeri";
    btnHapus.setAttribute("aria-label", `Hapus media galeri ${idx + 1}`);
    btnHapus.textContent = "×";
    btnHapus.addEventListener("click", () => {
      if (media.previewUrl) URL.revokeObjectURL(media.previewUrl);
      galeriDraftSaatIni.splice(idx, 1);
      renderGaleriEditPreview();
    });

    preview.append(mediaElement, btnHapus);
    const controls = document.createElement("label");
    controls.className = "media-ratio-control";
    controls.textContent = "Rasio";
    const select = document.createElement("select");
    select.setAttribute("aria-label", `Pilih rasio media ${idx + 1}`);
    galleryRatios[media.type].forEach((ratio) => {
      const option = document.createElement("option");
      option.value = ratio;
      option.textContent = ratio;
      select.append(option);
    });
    select.value = media.ratio;
    select.addEventListener("change", () => {
      media.ratio = select.value;
      preview.style.aspectRatio = select.value.replace(":", " / ");
    });
    controls.append(select);
    card.append(preview, controls);
    previewGrid.append(card);
  });

  if (hintGaleri) {
    hintGaleri.textContent =
      `Media: ${galeriDraftSaatIni.length}/${MAX_MEDIA_ITEMS}. ` +
      "Klik × untuk menghapus; pilih rasio untuk mengatur tampilan tiap foto/video.";
  }
}

document.querySelector("#editFoto").addEventListener("change", (event) => {
  const file = event.target.files[0];
  const previewImg = document.querySelector("#editFotoPreview");
  if (file && previewImg) {
    if (previewFotoObjectUrl) URL.revokeObjectURL(previewFotoObjectUrl);
    previewFotoObjectUrl = URL.createObjectURL(file);
    previewImg.src = previewFotoObjectUrl;
  }
});

document.querySelector("#editBanner").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    validasiFotoKelompokKesenian(file);
    if (previewBannerObjectUrl) URL.revokeObjectURL(previewBannerObjectUrl);
    previewBannerObjectUrl = URL.createObjectURL(file);
    terapkanBanner(document.querySelector("#editHeroBanner"), previewBannerObjectUrl);
    showMessage("", false);
  } catch (error) {
    event.target.value = "";
    showMessage(error.message, true);
  }
});

document.querySelector("#editGaleriFoto").addEventListener("change", async (event) => {
  const input = event.target;
  const files = Array.from(input.files || []);
  if (galeriDraftSaatIni.length + files.length > MAX_MEDIA_ITEMS) {
    input.value = "";
    showMessage(`Galeri maksimal ${MAX_MEDIA_ITEMS} foto/video.`, true);
    return;
  }

  const stagedMedia = [];
  try {
    for (const file of files) {
      const type = await validasiMediaKelompokKesenian(file);
      stagedMedia.push({
        file,
        type,
        ratio: type === "video" ? "9:16" : "1:1",
        previewUrl: URL.createObjectURL(file),
      });
    }
    galeriDraftSaatIni.push(...stagedMedia);
    renderGaleriEditPreview();
    showMessage("", false);
  } catch (error) {
    stagedMedia.forEach((media) => URL.revokeObjectURL(media.previewUrl));
    showMessage(error.message, true);
  } finally {
    input.value = "";
  }
});

document.querySelector("#tombolEditProfil").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const form = document.querySelector("#formEditProfil");

    lepaskanPreviewEdit();
    document.querySelector("#editNamaKelompokKesenian").value = dataPengajuanAktif?.kelompok_kesenian || "";
    document.querySelector("#editKapanewon").value = dataPengajuanAktif?.kapanewon || "";
    document.querySelector("#editJenisKesenian").value = dataPengajuanAktif?.jenis_kesenian || "";
    document.querySelector("#editDeskripsi").value = dataPengajuanAktif?.deskripsi || "";
    document.querySelector("#editAlamat").value = dataPengajuanAktif?.alamat || "";
    document.querySelector("#editNomorWA").value = dataPengajuanAktif?.no_whatsapp || "";
    document.querySelector("#editFoto").value = "";
    document.querySelector("#editBanner").value = "";
    document.querySelector("#editFotoSaatIni").hidden = !dataPengajuanAktif?.foto_url;

    const previewImg = document.querySelector("#editFotoPreview");
    previewImg.src = safeHttpUrl(dataPengajuanAktif?.foto_url) || "assets/images/budaya-default.jpg";
    terapkanBanner(document.querySelector("#editHeroBanner"), dataPengajuanAktif?.banner_url);

    document.querySelector("#editJadwalLatihan").value = dataPengajuanAktif?.jadwal_latihan || "";
    document.querySelector("#editTarifPaket").value = dataPengajuanAktif?.tarif_paket || "";
    document.querySelector("#editVideoUrl").value = dataPengajuanAktif?.video_url || "";
    document.querySelector("#editLinkIG").value = dataPengajuanAktif?.link_instagram || "";
    document.querySelector("#editLinkYT").value = dataPengajuanAktif?.link_youtube || "";
    document.querySelector("#editLinkTikTok").value = dataPengajuanAktif?.link_tiktok || "";
    document.querySelector("#editLinkGMaps").value = dataPengajuanAktif?.link_gmaps || "";
    document.querySelector("#editLinkFB").value = dataPengajuanAktif?.link_facebook || "";
    document.querySelector("#editGaleriFoto").value = "";

    galeriDraftSaatIni = parseGaleriArray(dataPengajuanAktif?.galeri_foto)
      .map(normalisasiMedia)
      .filter(Boolean);
    renderGaleriEditPreview();

    button.hidden = true;
    document.querySelector("#profilRingkasan").hidden = true;
    form.hidden = false;
  });

document.querySelector("#tombolBatalEdit").addEventListener("click", () => {
  document.querySelector("#formEditProfil").hidden = true;
  document.querySelector("#profilRingkasan").hidden = false;
  document.querySelector("#tombolEditProfil").hidden = false;
  lepaskanPreviewEdit();
  galeriDraftSaatIni = [];
  document.querySelector("#editFotoPreview").src =
    safeHttpUrl(dataPengajuanAktif?.foto_url) || "assets/images/budaya-default.jpg";
  terapkanBanner(document.querySelector("#editHeroBanner"), "");
  showMessage("", false);
});

document.querySelector("#formEditProfil").addEventListener("submit", (event) => {
  event.preventDefault();
  const button = document.querySelector("#tombolSimpanProfil");
  const nama = document.querySelector("#editNamaKelompokKesenian").value.trim();
  const kapanewon = document.querySelector("#editKapanewon").value;
  const fotoFile = document.querySelector("#editFoto").files[0] || null;
  const bannerFile = document.querySelector("#editBanner").files[0] || null;

  if (!nama || !kapanewon) {
    showMessage("Nama kelompok kesenian dan Kapanewon wajib diisi.", true);
    return;
  }
  if (fotoFile) {
    try {
      validasiFotoKelompokKesenian(fotoFile);
    } catch (error) {
      showMessage(error.message, true);
      return;
    }
  }
  if (bannerFile) {
    try {
      validasiFotoKelompokKesenian(bannerFile);
    } catch (error) {
      showMessage(error.message, true);
      return;
    }
  }
  if (galeriDraftSaatIni.length > MAX_MEDIA_ITEMS) {
    showMessage(`Galeri maksimal ${MAX_MEDIA_ITEMS} foto/video.`, true);
    return;
  }

  withBusyButton(button, async () => {
    if (!dataPengajuanAktif) {
      throw new Error("Data pengajuan kelompok kesenian tidak ditemukan.");
    }

    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData.session) throw new Error("Silakan login kembali untuk menyimpan profil.");
    const userId = sessionData.session.user.id;
    let fotoUrl = dataPengajuanAktif.foto_url || "";
    if (fotoFile) {
      fotoUrl = await unggahFotoKelompokKesenian(fotoFile, userId);
    }
    let bannerUrl = dataPengajuanAktif.banner_url || "";
    if (bannerFile) {
      bannerUrl = await unggahBannerKelompokKesenian(bannerFile, userId);
    }

    const { media: galeriFoto, uploadedPaths } =
      await unggahGaleriKelompokKesenian(galeriDraftSaatIni, userId);
    const galeriLama = parseGaleriArray(dataPengajuanAktif.galeri_foto)
      .map(normalisasiMedia)
      .filter(Boolean);
    const pathGaleriBaru = new Set(galeriFoto.map((media) => media.path).filter(Boolean));
    const pathsToRemove = [...new Set(
      galeriLama
        .map((media) => media.path)
        .filter((path) => path && path.startsWith(`${userId}/`))
    )].filter((path) => !pathGaleriBaru.has(path));

    try {
      await simpanProfilKelompokKesenian({
        kelompok_kesenian: nama,
        kapanewon,
        jenis_kesenian: document.querySelector("#editJenisKesenian").value.trim(),
        deskripsi: document.querySelector("#editDeskripsi").value.trim(),
        alamat: document.querySelector("#editAlamat").value.trim(),
        no_whatsapp: bersihkanNomorWhatsApp(document.querySelector("#editNomorWA").value),
        foto_url: fotoUrl,
        banner_url: bannerUrl,
        jadwal_latihan: document.querySelector("#editJadwalLatihan").value.trim(),
        tarif_paket: document.querySelector("#editTarifPaket").value.trim(),
        video_url: document.querySelector("#editVideoUrl").value.trim(),
        galeri_foto: galeriFoto,
        link_instagram: document.querySelector("#editLinkIG").value.trim(),
        link_youtube: document.querySelector("#editLinkYT").value.trim(),
        link_tiktok: document.querySelector("#editLinkTikTok").value.trim(),
        link_gmaps: document.querySelector("#editLinkGMaps").value.trim(),
        link_facebook: document.querySelector("#editLinkFB").value.trim(),
      });
    } catch (error) {
      let cleanupWarning = "";
      if (uploadedPaths.length) {
        const { error: cleanupError } = await supabaseClient.storage
          .from("sanggar-foto")
          .remove(uploadedPaths);
        if (cleanupError) {
          console.error("New media cleanup failed after profile save error:", cleanupError.message);
          cleanupWarning = " Beberapa file baru perlu dibersihkan.";
        }
      }
      if (cleanupWarning && error instanceof Error) {
        throw new Error(`${error.message}${cleanupWarning}`);
      }
      throw error;
    }

    let cleanupWarning = "";
    if (pathsToRemove.length) {
      const { error: removeError } = await supabaseClient.storage
        .from("sanggar-foto")
        .remove(pathsToRemove);
      if (removeError) {
        console.error("Removed media files could not be deleted from Storage:", removeError.message);
        cleanupWarning = `Profil tersimpan, tetapi ${pathsToRemove.length} file media lama gagal dihapus.`;
      }
    }

    document.querySelector("#formEditProfil").hidden = true;
    document.querySelector("#tombolEditProfil").hidden = false;
    lepaskanPreviewEdit();
    galeriDraftSaatIni = [];
    await tampilkanStatus(sessionData.session.user);
    showMessage(
      cleanupWarning || "Profil dan media berhasil diperbarui.",
      Boolean(cleanupWarning)
    );
  });
});

supabaseClient.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") {
    tampilkanFormResetPassword();
  }
});

supabaseClient.auth.getSession().then(({ data, error }) => {
  if (error) {
    showMessage(`Sesi gagal diperiksa: ${error.message}`, true);
    return;
  }
  if (data.session && !sedangResetPassword) {
    tampilkanStatus(data.session.user).catch((statusError) => {
      showMessage(statusError.message, true);
    });
  }
});

if (sedangResetPassword) {
  tampilkanFormResetPassword();
}
