export type ProgramCategory = "komunitas" | "private";

export interface PackageBenefit {
  text: string;
  included: boolean;
}

export interface ProgramPackage {
  id: "komunitas-basic" | "komunitas-premium" | "private-home";
  category: ProgramCategory;
  tabLabel: string;
  title: string;
  badge?: string;
  locationBadge: string;
  registrationFee: string;
  registrationNote: string;
  sessionPrice: string;
  sessionUnit: string;
  description: string;
  benefits: PackageBenefit[];
}

// whatsapp cs number
export const JRA_WHATSAPP_NUMBER = "+6282295983438";

export const PROGRAM_PACKAGES: ProgramPackage[] = [
  {
    id: "komunitas-basic",
    category: "komunitas",
    tabLabel: "Komunitas — Basic",
    title: "Kelas Komunitas Cafe (Basic)",
    locationBadge: "Offline Meetup di Cafe Partner",
    registrationFee: "Rp 100.000",
    registrationNote: "Registrasi Akun + Starter Kit (Kaos & ID Card Member)",
    sessionPrice: "Rp 50.000",
    sessionUnit: "/ pertemuan",
    description:
      "Belajar robotika seru bersama tim setiap hari Minggu di cafe. Peserta belajar berkelompok menggunakan 1 kit robot bersama di lokasi.",
    benefits: [
      { text: "Starter Kit Member: Kaos JRA + ID Card (Saat Registrasi)", included: true },
      { text: "Free 1 Minuman di Cafe setiap pertemuan", included: true },
      { text: "Fasilitas 1 Kit Robot untuk 1 Kelompok (Dipakai di Cafe)", included: true },
      { text: "Bimbingan Praktik Merakit & Coding Bersama Mentor", included: true },
      { text: "Akses Akun Member untuk Absensi Scan QR di Cafe", included: true },
      { text: "1 Orang 1 Robot & Robot Bisa Dibawa Pulang", included: false },
    ],
  },
  {
    id: "komunitas-premium",
    category: "komunitas",
    tabLabel: "Komunitas — Premium (Rp 500.000)",
    title: "Kelas Komunitas Cafe (Premium)",
    badge: "Paling Favorit",
    locationBadge: "Offline Meetup di Cafe Partner",
    registrationFee: "Rp 100.000",
    registrationNote: "Registrasi Akun + Starter Kit (Kaos & ID Card Member)",
    sessionPrice: "Rp 500.000",
    sessionUnit: "/ pertemuan",
    description:
      "Paket Rp 500.000/pertemuan dengan fasilitas 1 orang 1 robot! Setiap peserta mendapatkan kit robot personal yang diberikan langsung dan bisa dibawa pulang.",
    benefits: [
      { text: "Starter Kit Member: Kaos JRA + ID Card (Saat Registrasi)", included: true },
      { text: "Free 1 Minuman di Cafe setiap pertemuan", included: true },
      { text: "1 Orang 1 Kit Robot Personal (Diberikan & Bisa Dibawa Pulang)", included: true },
      { text: "Sesi Praktik Merakit, Coding & Simulasi Misi Mandiri", included: true },
      { text: "Akses Akun Member untuk Absensi Scan QR di Cafe", included: true },
      { text: "Mentor Datang Privat ke Rumah Siswa", included: false },
    ],
  },
  {
    id: "private-home",
    category: "private",
    tabLabel: "Private Course (Ke Rumah)",
    title: "Private Course 1-on-1 (Ke Rumah)",
    badge: "Jadwal Fleksibel",
    locationBadge: "Mentor Datang ke Rumah Siswa",
    registrationFee: "Rp 100.000",
    registrationNote: "Registrasi Akun + Starter Kit (Kaos & ID Card Member)",
    sessionPrice: "Rp 250.000",
    sessionUnit: "/ sesi",
    description:
      "Pendampingan intensif satu siswa satu mentor langsung di rumah Anda. Waktu belajar fleksibel menyesuaikan jadwal kegiatan siswa.",
    benefits: [
      { text: "Starter Kit Member: Kaos JRA + ID Card (Saat Registrasi)", included: true },
      { text: "Mentor Profesional Datang Langsung ke Rumah", included: true },
      { text: "Modul & Kit Pembelajaran Dibawa oleh Mentor saat Sesi", included: true },
      { text: "Jadwal Belajar Fleksibel (Weekday / Weekend)", included: true },
      { text: "Laporan Perkembangan Belajar Personal Setiap Sesi", included: true },
      { text: "Free Minuman Cafe Partner", included: false },
    ],
  },
];

// comparison matrix rows
export const FEATURE_MATRIX = [
  {
    feature: "Registrasi Akun & Kaos + ID Card",
    komunitasBasic: "Rp 100.000 (1x di awal)",
    komunitasPremium: "Rp 100.000 (1x di awal)",
    privateHome: "Rp 100.000 (1x di awal)",
  },
  {
    feature: "Biaya Per Pertemuan",
    komunitasBasic: "Rp 50.000 / pertemuan",
    komunitasPremium: "Rp 500.000 / pertemuan",
    privateHome: "Rp 250.000 / sesi",
  },
  {
    feature: "Rasio Pemakaian Kit Robot",
    komunitasBasic: "1 Robot / 1 Kelompok",
    komunitasPremium: "1 Orang 1 Robot",
    privateHome: "1 Siswa 1 Kit (Dipinjamkan)",
  },
  {
    feature: "Kepemilikan Robot",
    komunitasBasic: "Dipakai di cafe saja",
    komunitasPremium: "Diberikan & dibawa pulang",
    privateHome: "Dibawa mentor setelah sesi",
  },
  {
    feature: "Free 1 Minuman Cafe",
    komunitasBasic: true,
    komunitasPremium: true,
    privateHome: false,
  },
  {
    feature: "Lokasi Belajar",
    komunitasBasic: "Cafe Partner (Hari Minggu)",
    komunitasPremium: "Cafe Partner (Hari Minggu)",
    privateHome: "Rumah Siswa (Jadwal Fleksibel)",
  },
];