"use strict";

const SUPABASE_URL = "https://anjwlwnysttwyqbewyfj.supabase.co";
const SUPABASE_KEY = "sb_publishable_kRgEjIGEumAFpCvZf9oO4A_3YiETSkQ";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Referensi elemen yang diisi atau dikendalikan oleh logika dashboard.
const halamanLogin = document.querySelector("#halamanLogin");
const dashboardAdmin = document.querySelector("#dashboardAdmin");
const formLoginAdmin = document.querySelector("#formLoginAdmin");
const pesanLoginAdmin = document.querySelector("#pesanLoginAdmin");
const tombolKeluarAdmin = document.querySelector("#tombolKeluarAdmin");
const menuNavigasi = document.querySelector("#menuNavigasi");
const kartuRingkasan = document.querySelector("#kartuRingkasan");
const kontenRuangKerja = document.querySelector("#kontenRuangKerja");
const formResetPasswordAdmin = document.querySelector("#formResetPasswordAdmin");
const lupaPasswordAdmin = document.querySelector("#lupaPasswordAdmin");

document.querySelector("#togglePasswordAdmin").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const input = document.querySelector("#passwordAdmin");
  const visible = input.type === "password";
  input.type = visible ? "text" : "password";
  button.setAttribute("aria-label", visible ? "Sembunyikan password" : "Lihat password");
  button.setAttribute("aria-pressed", String(visible));
});

document.querySelectorAll(".toggle-password-admin").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.getAttribute("aria-controls"));
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    button.textContent = visible ? "Sembunyikan" : "Lihat";
    button.setAttribute("aria-pressed", String(visible));
  });
});

// Label status internal dari database yang ditampilkan kepada admin.
const statusLabels = {
  menunggu_persetujuan: "Menunggu",
  disetujui: "Disetujui",
  perlu_perbaikan: "Perlu perbaikan",
  ditolak: "Ditolak",
};

const daftarKapanewon = [
  "Godean",
  "Moyudan",
  "Minggir",
  "Seyegan",
  "Gamping",
  "Mlati",
  "Depok",
  "Berbah",
  "Prambanan",
  "Kalasan",
  "Ngemplak",
  "Ngaglik",
  "Sleman",
  "Tempel",
  "Turi",
  "Pakem",
  "Cangkringan",
];

const menu = [
  { label: "Ringkasan", icon: "▦", view: "ringkasan" },
  { label: "Pengajuan", icon: "◷", view: "pengajuan" },
  { label: "Akun Kelompok", icon: "♙", view: "akunKelompok" },
  { label: "Data Kelompok Kesenian", icon: "⌂", view: "kelompokKesenian" },
];

const kolomEksporKelompok = [
  { key: "kelompok_kesenian", label: "Nama kelompok kesenian" },
  { key: "kapanewon", label: "Kapanewon" },
  { key: "jenis_kesenian", label: "Jenis kesenian" },
  { key: "deskripsi", label: "Deskripsi" },
  { key: "alamat", label: "Alamat" },
  { key: "no_whatsapp", label: "Nomor HP / WhatsApp" },
  { key: "link_facebook", label: "Link Facebook", type: "url" },
  { key: "jadwal_latihan", label: "Jadwal latihan" },
  { key: "tarif_paket", label: "Tarif paket" },
  { key: "foto_url", label: "URL foto" },
  { key: "banner_url", label: "URL banner" },
  { key: "video_url", label: "URL video" },
  { key: "galeri_foto", label: "Galeri foto" },
  { key: "link_instagram", label: "Instagram" },
  { key: "link_youtube", label: "YouTube" },
  { key: "link_tiktok", label: "TikTok" },
  { key: "link_gmaps", label: "Google Maps" },
];

// Data cache halaman saat ini; diperbarui setiap dashboard memuat ulang dari Supabase.
let activeView = "ringkasan";
let pengajuan = [];
let kelompokKesenianPublik = [];
let formulirAkunKelompok = null;
let refreshTimer = null;
let sedangResetPasswordAdmin = window.location.hash.includes("type=recovery");

function renderMenu() {
  // Buat ulang navigasi supaya status aktif dan badge jumlah pengajuan selalu update.
  menuNavigasi.replaceChildren();
  menu.forEach((item) => {
    const button = document.createElement("button");
    button.className = `nav-item${item.view === activeView ? " active" : ""}`;
    button.type = "button";
    button.setAttribute("aria-current", item.view === activeView ? "page" : "false");

    const icon = document.createElement("span");
    icon.className = "nav-icon";
    icon.textContent = item.icon;
    const label = document.createElement("span");
    label.textContent = item.label;
    button.append(icon, label);
    if (item.view === "pengajuan") {
      const pendingCount = pengajuan.filter(
        (submission) => submission.status === "menunggu_persetujuan"
      ).length;
      if (pendingCount > 0) {
        const badge = document.createElement("span");
        badge.className = "nav-badge";
        badge.textContent = String(pendingCount);
        badge.setAttribute("aria-label", `${pendingCount} pengajuan menunggu`);
        button.append(badge);
      }
    }
    button.addEventListener("click", () => {
      activeView = item.view;
      document.querySelector("#judulHalaman").textContent = item.label;
      document.querySelector("#judulKonten").textContent =
        item.view === "pengajuan" ? "Pengajuan pendaftaran" : item.label;
      renderMenu();
      renderActiveView();
    });
    menuNavigasi.append(button);
  });
}

function renderMetrics() {
  // Ringkas jumlah pengajuan berdasarkan status dan data yang sudah dipublikasikan.
  const pending = pengajuan.filter((item) => item.status === "menunggu_persetujuan").length;
  const approved = pengajuan.filter((item) => item.status === "disetujui").length;
  const metrics = [
    { label: "Pengajuan menunggu", icon: "◷", value: pending },
    { label: "Pengajuan disetujui", icon: "✓", value: approved },
    { label: "Kelompok kesenian dipublikasikan", icon: "⌂", value: kelompokKesenianPublik.length },
  ];

  kartuRingkasan.replaceChildren();
  metrics.forEach((metric) => {
    const card = document.createElement("article");
    card.className = "stat-card";
    const top = document.createElement("div");
    top.className = "stat-top";
    const label = document.createElement("span");
    label.textContent = metric.label;
    const icon = document.createElement("span");
    icon.className = "stat-icon";
    icon.textContent = metric.icon;
    top.append(label, icon);
    const value = document.createElement("p");
    value.className = "stat-value";
    value.textContent = String(metric.value);
    card.append(top, value);
    kartuRingkasan.append(card);
  });
}

function escapeHtml(value) {
  // Ubah teks database menjadi teks biasa sebelum dirangkai ke HTML.
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
}

function safePhotoUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function statusClass(status) {
  // Pemetaan status ke kelas CSS untuk membedakan badge secara visual.
  if (status === "disetujui") return "approved";
  if (status === "ditolak" || status === "perlu_perbaikan") return "rejected";
  if (status === "menunggu_persetujuan") return "waiting";
  return "";
}

function renderPengajuan() {
  // Tampilkan seluruh pengajuan beserta tombol tindakan untuk item yang masih menunggu.
  const list = document.createElement("div");
  list.className = "submission-list";

  if (!pengajuan.length) {
    list.innerHTML = '<div class="empty-state"><h3>Belum ada pengajuan</h3><p>Pengajuan kelompok kesenian akan muncul setelah pendaftaran.</p></div>';
    return list;
  }

  pengajuan.forEach((item) => {
    const card = document.createElement("article");
    card.className = "submission-card";
    const canApprove = item.status === "menunggu_persetujuan";
    const fotoUrl = safePhotoUrl(item.foto_url);
    card.innerHTML = `
      <div class="submission-name">
        <strong>${escapeHtml(item.kelompok_kesenian || "Nama belum tersedia")}</strong>
        <span>${escapeHtml(item.email || item.id || "-")}</span>
      </div>
      <div class="submission-detail">
        <strong>${escapeHtml(item.kapanewon || "-")}</strong>
        <span>Kapanewon</span>
      </div>
      <div class="submission-detail">
        <span class="status-badge ${statusClass(item.status)}">${escapeHtml(statusLabels[item.status] || "Status belum dikenali")}</span>
      </div>
      <div class="submission-profile">
        <div><strong>NIK Kebudayaan</strong><span>${escapeHtml(item.nik || "-")}</span></div>
        <div><strong>Username</strong><span>${escapeHtml(item.username || "-")}</span></div>
        <div><strong>Jenis kesenian</strong><span>${escapeHtml(item.jenis_kesenian || "-")}</span></div>
        <div><strong>Nomor HP / WhatsApp</strong><span>${escapeHtml(item.no_whatsapp || "-")}</span></div>
        <div><strong>Alamat</strong><span>${escapeHtml(item.alamat || "-")}</span></div>
        <div><strong>Deskripsi</strong><span>${escapeHtml(item.deskripsi || "-")}</span></div>
        <div>
          <strong>Foto kelompok kesenian</strong>
          ${fotoUrl
            ? `<img class="submission-photo" src="${escapeHtml(fotoUrl)}" alt="Foto ${escapeHtml(item.kelompok_kesenian || "kelompok kesenian")}" loading="lazy">`
            : "<span>Belum ada foto</span>"}
        </div>
      </div>
      ${canApprove ? `
        <div class="submission-actions">
          <button class="approval-button approve" type="button" data-action="approve" data-id="${escapeHtml(item.id)}">Setujui</button>
          <button class="approval-button revise" type="button" data-action="revise" data-id="${escapeHtml(item.id)}">Perlu perbaikan</button>
          <button class="approval-button reject" type="button" data-action="reject" data-id="${escapeHtml(item.id)}">Tolak</button>
        </div>` : '<div></div>'}
    `;
    list.append(card);
  });

  list.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      const id = button.dataset.id;
      await ubahStatusPengajuan(id, button.dataset.action, button);
    });
  });
  return list;
}

async function ubahStatusPengajuan(id, action, button) {
  // Pemrosesan dilakukan server melalui RPC yang memvalidasi peran admin dan status.
  const item = pengajuan.find((entry) => entry.id === id);
  if (!item) return;

  button.disabled = true;
  try {
    let catatan = "";
    if (action === "approve") {
      const namaKelompok = item.kelompok_kesenian || "kelompok kesenian ini";
      const konfirmasi = window.confirm(
        `Apakah Anda yakin ingin menyetujui pengajuan "${namaKelompok}" dan mempublikasikannya ke peta publik?`
      );
      if (!konfirmasi) return;
    } else {
      catatan = window.prompt(
        action === "revise"
          ? "Tuliskan bagian yang perlu diperbaiki:"
          : "Tuliskan catatan penolakan:",
        ""
      );
      if (catatan === null) return;
      catatan = catatan.trim();
      if (!catatan) throw new Error("Catatan Dinas wajib diisi.");
    }
    const { error } = await supabaseClient.rpc("admin_dinas_proses_pengajuan", {
      p_pengajuan_id: id,
      p_status: action === "approve"
        ? "disetujui"
        : action === "revise" ? "perlu_perbaikan" : "ditolak",
      p_catatan: catatan,
    });
    if (error) throw new Error(`Pengajuan gagal diproses: ${error.message}`);
    await muatDashboard();
  } catch (error) {
    alert(error.message || "Pengajuan gagal diproses.");
  } finally {
    button.disabled = false;
  }
}

function renderKelompokKesenian() {
  // Data di bagian ini hanya berisi kelompok kesenian yang sudah dipublikasikan.
  const container = document.createElement("div");
  const toolbar = document.createElement("div");
  toolbar.className = "export-toolbar";
  const description = document.createElement("p");
  description.textContent = "Pilih kelompok dan kolom yang ingin disertakan dalam file ekspor.";

  const exportMenu = document.createElement("details");
  exportMenu.className = "export-menu";
  const exportSummary = document.createElement("summary");
  exportSummary.textContent = "Ekspor data";
  const exportOptions = document.createElement("div");
  exportOptions.className = "export-menu-options";
  [
    { format: "pdf", label: "Ekspor PDF" },
    { format: "excel", label: "Ekspor Excel" },
  ].forEach(({ format, label }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.disabled = !kelompokKesenianPublik.length;
    button.addEventListener("click", () => {
      exportMenu.open = false;
      tampilkanDialogEksporKelompok(format);
    });
    exportOptions.append(button);
  });
  exportMenu.append(exportSummary, exportOptions);
  toolbar.append(description, exportMenu);
  container.append(toolbar);

  const list = document.createElement("div");
  list.className = "submission-list";
  if (!kelompokKesenianPublik.length) {
    list.innerHTML = '<div class="empty-state"><h3>Belum ada kelompok kesenian publik</h3><p>Kelompok kesenian yang disetujui akan muncul di sini.</p></div>';
    container.append(list);
    return container;
  }
  kelompokKesenianPublik.forEach((item) => {
    const card = document.createElement("article");
    card.className = "submission-card";
    card.innerHTML = `
      <div class="submission-name"><strong>${escapeHtml(item.kelompok_kesenian || "Nama kelompok kesenian")}</strong><span>Dipublikasikan</span></div>
      <div class="submission-detail"><strong>${escapeHtml(item.kapanewon || "-")}</strong><span>Kapanewon</span></div>
      <div class="submission-detail"><strong>${escapeHtml(item.jenis_kesenian || "-")}</strong><span>Jenis kesenian</span></div>
      <div></div>
    `;
    list.append(card);
  });
  container.append(list, buatDialogEksporKelompok());
  return container;
}

function buatDialogEksporKelompok() {
  const dialog = document.createElement("dialog");
  dialog.className = "export-dialog";
  dialog.setAttribute("aria-labelledby", "judulDialogEkspor");
  dialog.innerHTML = `
    <form class="export-form">
      <h2 id="judulDialogEkspor">Pilih data ekspor</h2>
      <p class="export-dialog-description">Pilih kelompok dan kolom yang ingin dimasukkan ke file ekspor.</p>
      <section class="export-choice-section" aria-labelledby="labelKolomEkspor">
        <h3 id="labelKolomEkspor">Kolom</h3>
        <label class="export-select-all">
          <input type="checkbox" name="select-all-fields" checked>
          <span>Pilih semua kolom</span>
        </label>
        <div class="export-fields"></div>
      </section>
      <section class="export-choice-section" aria-labelledby="labelKelompokEkspor">
        <h3 id="labelKelompokEkspor">Kelompok kesenian</h3>
        <label class="export-select-all">
          <input type="checkbox" name="select-all-records" checked>
          <span>Pilih semua kelompok</span>
        </label>
        <div class="export-records"></div>
      </section>
      <p class="export-error" role="alert" aria-live="polite"></p>
      <div class="export-dialog-actions">
        <button class="account-cancel-button" type="button" data-export-cancel>Batal</button>
        <button class="admin-primary-button" type="submit">Unduh file</button>
      </div>
    </form>
  `;
  const form = dialog.querySelector(".export-form");
  const fields = dialog.querySelector(".export-fields");
  const records = dialog.querySelector(".export-records");
  const selectAllFields = form.elements.namedItem("select-all-fields");
  const selectAllRecords = form.elements.namedItem("select-all-records");
  kolomEksporKelompok.forEach((column) => {
    const label = document.createElement("label");
    label.className = "export-field";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "export-field";
    checkbox.value = column.key;
    checkbox.checked = true;
    const text = document.createElement("span");
    text.textContent = column.label;
    label.append(checkbox, text);
    fields.append(label);
  });
  kelompokKesenianPublik.forEach((item, index) => {
    const label = document.createElement("label");
    label.className = "export-field";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "export-record";
    checkbox.value = String(item.id ?? index);
    checkbox.checked = true;
    const text = document.createElement("span");
    text.textContent = `${item.kelompok_kesenian || "Nama kelompok kesenian"} - ${item.kapanewon || "-"}`;
    label.append(checkbox, text);
    records.append(label);
  });

  selectAllFields.addEventListener("change", () => {
    fields.querySelectorAll('input[name="export-field"]').forEach((checkbox) => {
      checkbox.checked = selectAllFields.checked;
    });
  });
  fields.addEventListener("change", () => {
    const checkboxes = [...fields.querySelectorAll('input[name="export-field"]')];
    selectAllFields.checked = checkboxes.every((checkbox) => checkbox.checked);
    selectAllFields.indeterminate =
      checkboxes.some((checkbox) => checkbox.checked) && !selectAllFields.checked;
  });
  selectAllRecords.addEventListener("change", () => {
    records.querySelectorAll('input[name="export-record"]').forEach((checkbox) => {
      checkbox.checked = selectAllRecords.checked;
    });
  });
  records.addEventListener("change", () => {
    const checkboxes = [...records.querySelectorAll('input[name="export-record"]')];
    selectAllRecords.checked = checkboxes.every((checkbox) => checkbox.checked);
    selectAllRecords.indeterminate =
      checkboxes.some((checkbox) => checkbox.checked) && !selectAllRecords.checked;
  });
  dialog.querySelector("[data-export-cancel]").addEventListener("click", () => dialog.close());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const selectedKeys = [...fields.querySelectorAll('input[name="export-field"]:checked')]
      .map((checkbox) => checkbox.value);
    const selectedRecordIds = new Set(
      [...records.querySelectorAll('input[name="export-record"]:checked')]
        .map((checkbox) => checkbox.value)
    );
    const selectedRecords = kelompokKesenianPublik.filter((item, index) =>
      selectedRecordIds.has(String(item.id ?? index))
    );
    const error = dialog.querySelector(".export-error");
    if (!selectedKeys.length) {
      error.textContent = "Pilih minimal satu kolom untuk diekspor.";
      return;
    }
    if (!selectedRecords.length) {
      error.textContent = "Pilih minimal satu kelompok untuk diekspor.";
      return;
    }

    try {
      const format = dialog.dataset.format;
      if (format === "pdf") {
        eksporKelompokKePdf(selectedKeys, selectedRecords);
      } else {
        eksporKelompokKeExcel(selectedKeys, selectedRecords);
      }
      dialog.close();
    } catch (exportError) {
      error.textContent = `Ekspor gagal: ${exportError.message || "Terjadi kesalahan."}`;
    }
  });
  return dialog;
}

function tampilkanDialogEksporKelompok(format) {
  const dialog = kontenRuangKerja.querySelector(".export-dialog");
  if (!dialog) throw new Error("Dialog ekspor kelompok kesenian tidak tersedia.");
  dialog.dataset.format = format;
  dialog.querySelector(".export-error").textContent = "";
  dialog.showModal();
}

function nilaiEksporKelompok(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (Array.isArray(value)) {
    return value.map((item) => typeof item === "string" ? item : JSON.stringify(item)).join(", ");
  }
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function kolomTerpilihEkspor(selectedKeys) {
  return kolomEksporKelompok.filter((column) => selectedKeys.includes(column.key));
}

function namaFileEkspor(format) {
  const tanggal = new Date().toISOString().slice(0, 10);
  return `data-kelompok-budaya-kabupaten-sleman-${tanggal}.${format}`;
}

function eksporKelompokKeExcel(selectedKeys, selectedRecords) {
  if (!window.XLSX) throw new Error("Pustaka Excel gagal dimuat. Muat ulang halaman dan coba lagi.");
  const columns = kolomTerpilihEkspor(selectedKeys);
  const now = new Date();
  const rows = [
    ["Data Kelompok Budaya Kabupaten Sleman"],
    [`Diekspor pada ${now.toLocaleString("id-ID")}`],
    [],
    columns.map((column) => column.label),
    ...selectedRecords.map((item) =>
      columns.map((column) => nilaiEksporKelompok(item[column.key]))
    ),
  ];
  const worksheet = window.XLSX.utils.aoa_to_sheet(rows);
  worksheet["!cols"] = columns.map((column) => ({
    wch: Math.min(40, Math.max(16, column.label.length + 2)),
  }));
  const workbook = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(workbook, worksheet, "Kelompok Kesenian");
  window.XLSX.writeFile(workbook, namaFileEkspor("xlsx"));
}

function eksporKelompokKePdf(selectedKeys, selectedRecords) {
  const JsPdf = window.jspdf?.jsPDF;
  if (!JsPdf) throw new Error("Pustaka PDF gagal dimuat. Muat ulang halaman dan coba lagi.");
  const columns = kolomTerpilihEkspor(selectedKeys);
  const documentPdf = new JsPdf({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = documentPdf.internal.pageSize.getWidth();
  documentPdf.setFontSize(16);
  documentPdf.text("Data Kelompok Budaya Kabupaten Sleman", pageWidth / 2, 14, { align: "center" });
  documentPdf.setFontSize(9);
  documentPdf.text(`Diekspor pada ${new Date().toLocaleString("id-ID")}`, pageWidth / 2, 20, { align: "center" });

  selectedRecords.forEach((item, index) => {
    if (index > 0) documentPdf.addPage();
    const title = nilaiEksporKelompok(item.kelompok_kesenian);
    const startY = index === 0 ? 27 : 14;
    documentPdf.autoTable({
      startY,
      head: [[`Kelompok ${index + 1}: ${title}`, "Data"]],
      body: columns.map((column) => [
        column.label,
        nilaiEksporKelompok(item[column.key]),
      ]),
      margin: { left: 14, right: 14 },
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 2, overflow: "linebreak" },
      headStyles: { fillColor: [36, 76, 58] },
      columnStyles: { 0: { cellWidth: 48, fontStyle: "bold" } },
    });
  });
  documentPdf.save(namaFileEkspor("pdf"));
}

function renderFormAkunKelompok(item = null) {
  const form = document.createElement("form");
  form.className = "account-form";
  form.id = "formAkunKelompok";
  const isEditing = Boolean(item);
  const fields = [
      { key: "email", label: "Email akun", type: "email", required: true, autocomplete: "email" },
      { key: "password", label: isEditing ? "Password baru (opsional)" : "Password awal", type: "password", required: !isEditing, autocomplete: "new-password", minlength: 8 },
      { key: "kelompok_kesenian", label: "Nama kelompok kesenian", required: true },
      { key: "nik", label: "NIK Kebudayaan", required: true, inputmode: "numeric", maxlength: 50, hint: "Isi angka dan titik, contoh: 12.34.56 (maksimal 50 karakter)." },
      { key: "username", label: "Username", required: true },
      { key: "kapanewon", label: "Kapanewon", required: true, select: true },
      { key: "jenis_kesenian", label: "Jenis kesenian" },
      { key: "no_whatsapp", label: "Nomor HP / WhatsApp", type: "tel", inputmode: "numeric", maxlength: 15, pattern: "62[0-9]{8,13}", hint: "Gunakan format 62xxxxxxxxxx." },
      { key: "link_facebook", label: "Link Facebook", type: "url" },
      { key: "link_instagram", label: "Link Instagram", type: "url" },
      { key: "link_youtube", label: "Link YouTube", type: "url" },
      { key: "link_tiktok", label: "Link TikTok", type: "url" },
      { key: "link_gmaps", label: "Link Google Maps", type: "url" },
      { key: "alamat", label: "Alamat" },
      { key: "deskripsi", label: "Deskripsi", multiline: true },
];

  const heading = document.createElement("h3");
  heading.textContent = isEditing ? "Edit akun kelompok" : "Buat akun kelompok kesenian";
  form.append(heading);

  const grid = document.createElement("div");
  grid.className = "account-form-grid";
  fields.forEach((field) => {
    const wrapper = document.createElement("div");
    wrapper.className = field.multiline ? "account-form-field account-form-wide" : "account-form-field";
    const label = document.createElement("label");
    const inputId = `akun-${field.key}`;
    label.htmlFor = inputId;
    label.textContent = field.label;
    const input = document.createElement(
      field.multiline ? "textarea" : field.select ? "select" : "input"
    );
    input.id = inputId;
    input.name = field.key;
    input.required = Boolean(field.required);
    if (field.select) {
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Pilih kapanewon";
      placeholder.disabled = true;
      placeholder.selected = !item?.[field.key];
      input.append(placeholder);
      daftarKapanewon.forEach((kapanewon) => {
        const option = document.createElement("option");
        option.value = kapanewon;
        option.textContent = kapanewon;
        input.append(option);
      });
    } else if (!field.multiline) {
      input.type = field.type || "text";
      if (field.autocomplete) input.autocomplete = field.autocomplete;
      if (field.minlength) input.minLength = field.minlength;
      if (field.maxlength) input.maxLength = field.maxlength;
      if (field.inputmode) input.inputMode = field.inputmode;
      if (field.pattern) input.pattern = field.pattern;
    } else {
      input.rows = 3;
    }
    if (item && field.key !== "password") {
      input.value = field.key === "no_whatsapp"
        ? formatNomorWhatsApp(item[field.key])
        : item[field.key] || "";
    }

    wrapper.append(label);
    if (field.type === "password") {
      const passwordField = document.createElement("div");
      passwordField.className = "account-password-field";
      const toggle = document.createElement("button");
      toggle.className = "account-password-toggle";
      toggle.type = "button";
      toggle.setAttribute("aria-label", "Lihat password");
      toggle.setAttribute("aria-controls", inputId);
      toggle.setAttribute("aria-pressed", "false");
      toggle.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"></path>
          <circle cx="12" cy="12" r="3"></circle>
          <path class="eye-slash" d="m3 3 18 18"></path>
        </svg>`;
      toggle.addEventListener("click", () => {
        const visible = input.type === "password";
        input.type = visible ? "text" : "password";
        toggle.setAttribute("aria-label", visible ? "Sembunyikan password" : "Lihat password");
        toggle.setAttribute("aria-pressed", String(visible));
      });
      passwordField.append(input, toggle);
      wrapper.append(passwordField);
    } else {
      wrapper.append(input);
      if (field.key === "no_whatsapp") {
        input.addEventListener("input", () => {
          input.value = formatNomorWhatsApp(input.value);
        });
      }
    }
    if (field.hint) {
      const hint = document.createElement("small");
      hint.className = "account-field-hint";
      hint.id = `${inputId}-hint`;
      hint.textContent = field.hint;
      input.setAttribute("aria-describedby", hint.id);
      wrapper.append(hint);
    }
    grid.append(wrapper);
  });
  form.append(grid);

  const note = document.createElement("p");
  note.className = "account-form-note";
  note.textContent = isEditing
    ? "Kosongkan password jika tidak ingin mengubahnya. Perubahan data profil juga diterapkan pada data kelompok yang dipublikasikan."
    : "Akun dibuat aktif dan dapat langsung digunakan untuk login. Pengajuan profil akan tetap menunggu persetujuan Dinas.";
  form.append(note);

  const message = document.createElement("p");
  message.className = "account-form-message";
  message.setAttribute("role", "alert");
  form.append(message);

  const actions = document.createElement("div");
  actions.className = "account-form-actions";
  const save = document.createElement("button");
  save.className = "admin-primary-button";
  save.type = "submit";
  save.textContent = isEditing ? "Simpan perubahan" : "Buat akun";
  const cancel = document.createElement("button");
  cancel.className = "account-cancel-button";
  cancel.type = "button";
  cancel.textContent = "Batal";
  cancel.addEventListener("click", () => {
    formulirAkunKelompok = null;
    renderActiveView();
  });
  actions.append(save, cancel);
  form.append(actions);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void simpanAkunKelompok(event, item?.id || null);
  });
  return form;
}

function formatNomorWhatsApp(value) {
  let number = String(value || "").replace(/\D/g, "");
  if (number.startsWith("0")) number = `62${number.slice(1)}`;
  else if (number.startsWith("8")) number = `62${number}`;
  return number;
}

function renderAkunKelompok() {
  const container = document.createElement("div");
  const toolbar = document.createElement("div");
  toolbar.className = "account-toolbar";
  const description = document.createElement("p");
  description.textContent = "Kelola kredensial dan profil akun kelompok kesenian.";
  const createButton = document.createElement("button");
  createButton.className = "admin-primary-button account-create-button";
  createButton.type = "button";
  createButton.textContent = "Buat akun";
  createButton.addEventListener("click", () => {
    formulirAkunKelompok = { id: null };
    renderActiveView();
    document.querySelector("#akun-email")?.focus();
  });
  toolbar.append(description, createButton);
  container.append(toolbar);

  if (formulirAkunKelompok) {
    const selected = formulirAkunKelompok.id
      ? pengajuan.find((item) => item.id === formulirAkunKelompok.id)
      : null;
    if (selected) {
      container.append(renderFormAkunKelompok(selected));
    } else if (!formulirAkunKelompok.id) {
      container.append(renderFormAkunKelompok());
    }
  }

  const list = document.createElement("div");
  list.className = "submission-list account-list";
  if (!pengajuan.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = "<h3>Belum ada akun kelompok</h3><p>Buat akun baru untuk mulai mengelola kelompok kesenian.</p>";
    list.append(empty);
  } else {
    pengajuan.forEach((item) => {
      const card = document.createElement("article");
      card.className = "account-card";
      const summary = document.createElement("div");
      summary.className = "account-summary";
      summary.innerHTML = `
        <div class="submission-name"><strong>${escapeHtml(item.kelompok_kesenian || "Nama belum tersedia")}</strong><span>${escapeHtml(item.email || "-")}</span></div>
        <div class="submission-detail"><strong>${escapeHtml(item.username || "-")}</strong><span>Username</span></div>
        <div class="submission-detail"><strong>${escapeHtml(item.kapanewon || "-")}</strong><span>Kapanewon</span></div>
        <span class="status-badge ${statusClass(item.status)}">${escapeHtml(statusLabels[item.status] || "Status belum dikenali")}</span>
      `;
      const actions = document.createElement("div");
      actions.className = "account-actions";
      const details = document.createElement("details");
      details.className = "account-detail";
      const summaryDetails = document.createElement("summary");
      summaryDetails.textContent = "Lihat detail";
      const profile = document.createElement("div");
      profile.className = "submission-profile account-profile";
      profile.innerHTML = `
        <div><strong>NIK Kebudayaan</strong><span>${escapeHtml(item.nik || "-")}</span></div>
        <div><strong>Jenis kesenian</strong><span>${escapeHtml(item.jenis_kesenian || "-")}</span></div>
        <div><strong>Nomor HP / WhatsApp</strong><span>${escapeHtml(item.no_whatsapp || "-")}</span></div>
        <div><strong>Alamat</strong><span>${escapeHtml(item.alamat || "-")}</span></div>
        <div class="account-profile-wide"><strong>Deskripsi</strong><span>${escapeHtml(item.deskripsi || "-")}</span></div>
        <div><strong>Status akun</strong><span>${escapeHtml(statusLabels[item.status] || "Status belum dikenali")}</span></div>
      `;
      details.append(summaryDetails, profile);
      const edit = document.createElement("button");
      edit.className = "account-action-button";
      edit.type = "button";
      edit.textContent = "Edit";
      edit.addEventListener("click", () => {
        formulirAkunKelompok = { id: item.id };
        renderActiveView();
        document.querySelector("#akun-email")?.focus();
      });
      const remove = document.createElement("button");
      remove.className = "account-action-button account-delete-button";
      remove.type = "button";
      remove.textContent = "Hapus";
      remove.addEventListener("click", () => hapusAkunKelompok(item, remove));
      actions.append(details, edit, remove);
      card.append(summary, actions);
      list.append(card);
    });
  }
  container.append(list);
  return container;
}

async function simpanAkunKelompok(event, id) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const message = form.querySelector(".account-form-message");
  const formData = new FormData(form);
  const account = Object.fromEntries(formData.entries());
  account.no_whatsapp = formatNomorWhatsApp(account.no_whatsapp);
  button.disabled = true;
  message.textContent = id ? "Menyimpan perubahan..." : "Membuat akun...";
  try {
    const { error } = await supabaseClient.functions.invoke("admin-kelompok-akun", {
      body: { action: id ? "update" : "create", id, account },
    });
    if (error) {
      const details = await error.context?.json?.().catch(() => null);
      throw new Error(details?.error || error.message);
    }
    await muatDashboard();
    formulirAkunKelompok = null;
    renderActiveView();
  } catch (error) {
    message.textContent = error.message || "Akun gagal disimpan.";
  } finally {
    button.disabled = false;
  }
}

async function hapusAkunKelompok(item, button) {
  const nama = item.kelompok_kesenian || item.email || "akun ini";
  if (!window.confirm(`Hapus akun "${nama}" beserta profil kelompoknya? Tindakan ini tidak dapat dibatalkan.`)) return;
  button.disabled = true;
  try {
    const { error } = await supabaseClient.functions.invoke("admin-kelompok-akun", {
      body: { action: "delete", id: item.id },
    });
    if (error) {
      const details = await error.context?.json?.().catch(() => null);
      throw new Error(details?.error || error.message);
    }
    await muatDashboard();
  } catch (error) {
    alert(error.message || "Akun gagal dihapus.");
  } finally {
    button.disabled = false;
  }
}

function renderRingkasan() {
  // Ringkasan hanya menampilkan antrean yang masih membutuhkan tindakan admin.
  const waiting = pengajuan.filter((item) => item.status === "menunggu_persetujuan");
  const content = document.createElement("div");
  if (!waiting.length) {
    content.innerHTML = '<div class="empty-state"><span class="empty-icon" aria-hidden="true">✓</span><h3>Tidak ada pengajuan menunggu</h3><p>Semua pengajuan yang masuk sudah diproses.</p></div>';
  } else {
    content.append(renderPengajuanForItems(waiting));
  }
  return content;
}

function renderPengajuanForItems(items) {
  // Pakai renderer pengajuan yang sama untuk daftar ringkasan yang sudah difilter.
  const original = pengajuan;
  pengajuan = items;
  const list = renderPengajuan();
  pengajuan = original;
  return list;
}

function renderActiveView() {
  // Ganti isi area kerja sesuai menu aktif tanpa memuat ulang halaman.
  kontenRuangKerja.replaceChildren();
  document.querySelector("#labelRuangLingkup").textContent =
    activeView === "akunKelompok" ? "Manajemen akun kelompok" :
    activeView === "kelompokKesenian" ? "Kelompok kesenian dipublikasikan" :
    activeView === "pengajuan" ? "Seluruh pengajuan" : "Pengajuan menunggu";

  if (activeView === "pengajuan") {
    kontenRuangKerja.append(renderPengajuan());
  } else if (activeView === "akunKelompok") {
    kontenRuangKerja.append(renderAkunKelompok());
  } else if (activeView === "kelompokKesenian") {
    kontenRuangKerja.append(renderKelompokKesenian());
  } else {
    kontenRuangKerja.append(renderRingkasan());
  }
}

async function muatDashboard(showLoading = false) {
  // Muat pengajuan dan data publik bersamaan agar dashboard menampilkan snapshot terbaru.
  if (showLoading) {
    kontenRuangKerja.innerHTML = '<div class="loading-state">Memuat data pengajuan...</div>';
  }
  const [pengajuanResult, kelompokKesenianResult] = await Promise.all([
    supabaseClient
      .from("kelompok_kesenian_pengajuan")
      .select("*")
      .order("dibuat_pada", { ascending: false }),
    supabaseClient.rpc("admin_dinas_daftar_kelompok_kesenian"),
  ]);

  if (pengajuanResult.error) {
    throw new Error(`Gagal memuat akun/pengajuan: ${pengajuanResult.error.message}`);
  }
  if (kelompokKesenianResult.error) {
    throw new Error(kelompokKesenianResult.error.message);
  }

  pengajuan = pengajuanResult.data || [];
  kelompokKesenianPublik = kelompokKesenianResult.data || [];
  renderMetrics();
  renderMenu();
  renderActiveView();
}

function mulaiPembaruanOtomatis() {
  // Polling menjaga data tetap baru saat admin membiarkan dashboard terbuka.
  clearInterval(refreshTimer);
  refreshTimer = setInterval(() => {
    if (!dashboardAdmin.hidden && document.visibilityState === "visible" && !formulirAkunKelompok) {
      muatDashboard().catch((error) => {
        kontenRuangKerja.innerHTML =
          `<div class="error-state">${escapeHtml(error.message)}</div>`;
      });
    }
  }, 20000);
}

formLoginAdmin.addEventListener("submit", (event) => {
  event.preventDefault();
  const button = formLoginAdmin.querySelector('button[type="submit"]');
  const email = document.querySelector("#emailAdmin").value.trim();
  const password = document.querySelector("#passwordAdmin").value;
  button.disabled = true;
  pesanLoginAdmin.textContent = "Memeriksa akun...";

  supabaseClient.auth.signInWithPassword({ email, password })
    .then(async ({ data, error }) => {
      if (error) throw error;
      await bukaDashboard(data.user);
    })
    .catch((error) => {
      pesanLoginAdmin.textContent = error.message || "Login gagal.";
    })
    .finally(() => {
      button.disabled = false;
    });
});

tombolKeluarAdmin.addEventListener("click", async () => {
  tombolKeluarAdmin.disabled = true;
  const { error } = await supabaseClient.auth.signOut();
  tombolKeluarAdmin.disabled = false;
  if (error) {
    alert(error.message);
    return;
  }
  clearInterval(refreshTimer);
  dashboardAdmin.hidden = true;
  halamanLogin.hidden = false;
  formLoginAdmin.reset();
  pesanLoginAdmin.textContent = "Anda telah keluar.";
});

lupaPasswordAdmin.addEventListener("click", () => {
  const email = document.querySelector("#emailAdmin").value.trim();
  if (!email) {
    pesanLoginAdmin.textContent = "Masukkan email akun Admin terlebih dahulu.";
    document.querySelector("#emailAdmin").focus();
    return;
  }

  lupaPasswordAdmin.disabled = true;
  supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}${window.location.pathname}`,
  }).then(({ error }) => {
    if (error) throw error;
    pesanLoginAdmin.textContent =
      "Jika email terdaftar, tautan reset password dikirim. Periksa inbox dan folder spam.";
  }).catch((error) => {
    pesanLoginAdmin.textContent = error.message || "Gagal mengirim tautan reset password.";
  }).finally(() => {
    lupaPasswordAdmin.disabled = false;
  });
});

supabaseClient.auth.onAuthStateChange((event) => {
  if (event === "PASSWORD_RECOVERY") {
    sedangResetPasswordAdmin = true;
    halamanLogin.hidden = false;
    dashboardAdmin.hidden = true;
    formLoginAdmin.hidden = true;
    lupaPasswordAdmin.hidden = true;
    formResetPasswordAdmin.hidden = false;
  }
});

formResetPasswordAdmin.addEventListener("submit", (event) => {
  event.preventDefault();
  const password = document.querySelector("#passwordBaruAdmin").value;
  const confirmation = document.querySelector("#konfirmasiPasswordBaruAdmin").value;
  if (password !== confirmation) {
    pesanLoginAdmin.textContent = "Konfirmasi password tidak sama.";
    return;
  }

  const button = formResetPasswordAdmin.querySelector('button[type="submit"]');
  button.disabled = true;
  supabaseClient.auth.updateUser({ password }).then(({ data, error }) => {
    if (error) throw error;
    if (!data.user) throw new Error("Password berubah, tetapi data akun tidak ditemukan.");
    pesanLoginAdmin.textContent = "Password berhasil diperbarui. Silakan login kembali.";
    formResetPasswordAdmin.hidden = true;
    formLoginAdmin.hidden = false;
    formLoginAdmin.reset();
  }).catch((error) => {
    pesanLoginAdmin.textContent = error.message || "Gagal memperbarui password.";
  }).finally(() => {
    button.disabled = false;
  });
});

async function bukaDashboard(user) {
  // Login berhasil saja belum cukup; peran khusus harus ada di app_metadata.
  if (user.app_metadata?.role !== "admin_dinas") {
    await supabaseClient.auth.signOut();
    dashboardAdmin.hidden = true;
    halamanLogin.hidden = false;
    pesanLoginAdmin.textContent = "Akun ini tidak memiliki peran Admin Dinas.";
    return;
  }

  document.querySelector("#emailAdminAktif").textContent = user.email || "";
  halamanLogin.hidden = true;
  dashboardAdmin.hidden = false;
  activeView = "ringkasan";
  document.querySelector("#judulHalaman").textContent = "Ringkasan";
  document.querySelector("#judulKonten").textContent = "Pengajuan menunggu";
  renderMenu();
  try {
    await muatDashboard(true);
    mulaiPembaruanOtomatis();
  } catch (error) {
    kontenRuangKerja.innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
  }
}

supabaseClient.auth.getSession().then(({ data, error }) => {
  if (error) {
    pesanLoginAdmin.textContent = error.message;
    return;
  }
  if (data.session && !sedangResetPasswordAdmin) {
    bukaDashboard(data.session.user).catch((error) => {
      pesanLoginAdmin.textContent = error.message;
    });
  }
});

if (sedangResetPasswordAdmin) {
  halamanLogin.hidden = false;
  dashboardAdmin.hidden = true;
  formLoginAdmin.hidden = true;
  lupaPasswordAdmin.hidden = true;
  formResetPasswordAdmin.hidden = false;
}
