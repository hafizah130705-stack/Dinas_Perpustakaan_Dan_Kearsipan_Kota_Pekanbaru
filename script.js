// Data contoh untuk tugas, bukan koleksi asli
const buku = [
  { id: 1, judul: "Tunjuk Ajar Melayu", penulis: "Tenas Effendy", kategori: "Budaya Melayu" },
  { id: 2, judul: "Laskar Pelangi", penulis: "Andrea Hirata", kategori: "Fiksi" },
  { id: 3, judul: "Bumi Manusia", penulis: "Pramoedya Ananta Toer", kategori: "Fiksi" },
  { id: 4, judul: "Negeri 5 Menara", penulis: "Ahmad Fuadi", kategori: "Fiksi" },
  { id: 5, judul: "Filosofi Teras", penulis: "Henry Manampiring", kategori: "Pengembangan Diri" },
  { id: 6, judul: "Pengantar Ilmu Perpustakaan", penulis: "Sulistyo-Basuki", kategori: "Ilmu Perpustakaan" },
  { id: 7, judul: "Algoritma dan Pemrograman", penulis: "Rinaldi Munir", kategori: "Teknologi Informasi" }
];

const KUNCI = "pinjamDispusip";
const $ = (id) => document.getElementById(id);
let pinjaman = [];
try { pinjaman = JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) {}
let chipAktif = "Semua";

const simpan = () => localStorage.setItem(KUNCI, JSON.stringify(pinjaman));
const aman = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dipinjam = (id) => pinjaman.some((p) => p.idBuku === id && p.status === "Dipinjam");
const cocok = (b, kata, kategori) =>
  (b.judul + " " + b.penulis).toLowerCase().includes(kata.toLowerCase()) &&
  (kategori === "Semua" || b.kategori === kategori);
const kartu = (b) =>
  `<div><h3>${aman(b.judul)}</h3><p>${aman(b.penulis)}<br>${aman(b.kategori)}</p>
   <strong>${dipinjam(b.id) ? "Dipinjam" : "Tersedia"}</strong></div>`;

function tampilKoleksi() {
  const hasil = buku.filter((b) => cocok(b, $("cari").value, $("filterKategori").value));
  $("daftarBuku").innerHTML = hasil.map(kartu).join("") || "<p>Buku tidak ditemukan.</p>";
}

function tampilKatalog() {
  const hasil = buku.filter((b) => cocok(b, $("katalogCari").value, chipAktif));
  $("jumlahHasil").textContent = `${hasil.length} buku ditemukan`;
  $("hasilKatalog").innerHTML = hasil.map(kartu).join("");
}

const tombolKembali = (p) =>
  p.status === "Dipinjam" ? `<button type="button" data-kembali="${p.id}">Kembalikan</button>` : "Selesai";

function tampilCek() {
  const kata = $("cekKata").value.trim().toLowerCase();
  if (!kata) { $("hasilCek").innerHTML = ""; return; }
  const hasil = pinjaman.filter((p) => p.nim.toLowerCase() === kata || p.nama.toLowerCase().includes(kata));
  $("hasilCek").innerHTML = hasil
    .map((p) => `<div>${aman(p.judul)} (${aman(p.tanggal)}) - ${p.status} ${tombolKembali(p)}</div>`)
    .join("") || "<p>Data tidak ditemukan.</p>";
}

function tampilSemua() {
  const jumlah = buku.filter((b) => dipinjam(b.id)).length;
  $("statTotal").textContent = buku.length;
  $("statDipinjam").textContent = jumlah;
  $("statTersedia").textContent = buku.length - jumlah;

  $("pilihBuku").innerHTML = '<option value="">-- Pilih buku --</option>' +
    buku.filter((b) => !dipinjam(b.id)).map((b) => `<option value="${b.id}">${aman(b.judul)}</option>`).join("");

  $("isiPinjam").innerHTML = pinjaman
    .map((p) => `<tr><td>${aman(p.judul)}</td><td>${aman(p.nama)}</td><td>${aman(p.tanggal)}</td>
      <td>${p.status}</td><td>${tombolKembali(p)}</td></tr>`)
    .join("") || '<tr><td colspan="5">Belum ada peminjaman.</td></tr>';

  tampilKoleksi();
  tampilKatalog();
  tampilCek();
}

// Kategori
const kategori = [...new Set(buku.map((b) => b.kategori))];
kategori.forEach((k) => $("filterKategori").add(new Option(k, k)));
["Semua", ...kategori].forEach((k) => {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.textContent = k;
  if (k === "Semua") chip.className = "aktif";
  chip.onclick = () => {
    chipAktif = k;
    [...$("chipKategori").children].forEach((c) => c.classList.toggle("aktif", c === chip));
    tampilKatalog();
  };
  $("chipKategori").appendChild(chip);
});

// Pencarian
$("cari").oninput = tampilKoleksi;
$("filterKategori").onchange = tampilKoleksi;
$("katalogCari").oninput = tampilKatalog;
$("cekTombol").onclick = tampilCek;

// Peminjaman
$("formPinjam").onsubmit = (e) => {
  e.preventDefault();
  const b = buku.find((x) => x.id === Number($("pilihBuku").value));
  const nama = $("nama").value.trim();
  const nim = $("nim").value.trim();
  if (!b || !nama || !nim) { $("pesan").textContent = "Lengkapi semua data."; return; }
  pinjaman.push({ id: Date.now(), idBuku: b.id, judul: b.judul, nama, nim, tanggal: $("tanggal").value, status: "Dipinjam" });
  simpan();
  e.target.reset();
  $("pesan").textContent = `Buku "${b.judul}" berhasil dipinjam.`;
  tampilSemua();
};

$("hapusSemua").onclick = () => {
  if (!confirm("Hapus semua data peminjaman?")) return;
  pinjaman = [];
  simpan();
  $("pesan").textContent = "";
  tampilSemua();
};

// Jendela layanan
const tutup = () => document.querySelectorAll(".modal").forEach((m) => (m.hidden = true));

document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.dataset.buka) $(t.dataset.buka).hidden = false;
  if (t.hasAttribute("data-tutup") || t.classList.contains("modal")) tutup();
  if (t.dataset.kembali) {
    const p = pinjaman.find((x) => x.id === Number(t.dataset.kembali));
    if (p) { p.status = "Dikembalikan"; simpan(); tampilSemua(); }
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") tutup(); });

$("keFormPinjam").onclick = () => { tutup(); $("formPinjam").scrollIntoView(); };
$("keDaftarPinjam").onclick = () => { tutup(); $("isiPinjam").closest("table").scrollIntoView(); };

tampilSemua();