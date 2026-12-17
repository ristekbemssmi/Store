import type { ProvinceOption, ShippingOption } from "@/types";

export const INDONESIAN_PROVINCES: ProvinceOption[] = [
  { name: "DKI Jakarta", zone: 1, cities: ["Jakarta Pusat", "Jakarta Selatan", "Jakarta Barat", "Jakarta Timur", "Jakarta Utara"] },
  { name: "Jawa Barat", zone: 1, cities: ["Depok", "Bekasi", "Bogor", "Bandung", "Cimahi", "Karawang", "Cirebon"] },
  { name: "Banten", zone: 1, cities: ["Tangerang", "Tangerang Selatan", "Serang", "Cilegon"] },
  { name: "Jawa Tengah", zone: 2, cities: ["Semarang", "Surakarta (Solo)", "Magelang", "Purwokerto", "Tegal"] },
  { name: "DI Yogyakarta", zone: 2, cities: ["Yogyakarta", "Sleman", "Bantul"] },
  { name: "Jawa Timur", zone: 2, cities: ["Surabaya", "Malang", "Sidoarjo", "Kediri", "Jember"] },
  { name: "Sumatera Utara", zone: 3, cities: ["Medan", "Binjai", "Deli Serdang", "Pematangsiantar"] },
  { name: "Sumatera Barat", zone: 3, cities: ["Padang", "Bukittinggi"] },
  { name: "Sumatera Selatan", zone: 3, cities: ["Palembang", "Prabumulih"] },
  { name: "Lampung", zone: 2, cities: ["Bandar Lampung", "Metro"] },
  { name: "Riau & Kepulauan Riau", zone: 3, cities: ["Pekanbaru", "Batam", "Tanjungpinang"] },
  { name: "Bali", zone: 3, cities: ["Denpasar", "Badung", "Gianyar"] },
  { name: "Kalimantan Timur", zone: 4, cities: ["Balikpapan", "Samarinda"] },
  { name: "Kalimantan Selatan", zone: 4, cities: ["Banjarmasin", "Banjarbaru"] },
  { name: "Sulawesi Selatan", zone: 4, cities: ["Makassar", "Gowa"] },
  { name: "Papua & Maluku", zone: 5, cities: ["Jayapura", "Ambon", "Sorong"] },
];

export const COURIER_SERVICES = [
  { code: "PICKUP", service: "Ambil di Sekretariat BEM SSMI", etd: "Siap 1-2 jam kerja", basePerKg: 0, multiplier: 0.0, desc: "Gratis pengambilan langsung di Sekretariat BEM SSMI" },
  { code: "JNE", service: "REG (Reguler)", etd: "2-4 hari", basePerKg: 10000, multiplier: 1.0, desc: "Pengiriman reguler ekonomis & andal" },
  { code: "JNE", service: "YES (Yakin Esok Sampai)", etd: "1 hari", basePerKg: 19000, multiplier: 1.35, desc: "Pengiriman kilat prioritas esok hari" },
  { code: "JNT", service: "EZ (Reguler)", etd: "2-3 hari", basePerKg: 11000, multiplier: 1.05, desc: "Lacak real-time setiap hari termasuk akhir pekan" },
  { code: "SICEPAT", service: "REG", etd: "1-3 hari", basePerKg: 10500, multiplier: 1.0, desc: "Cepat sampai dengan tarif bersahabat" },
  { code: "SICEPAT", service: "BEST", etd: "1 hari", basePerKg: 18000, multiplier: 1.3, desc: "Besok Sampai Tujuan" },
  { code: "ANTERAJA", service: "Reguler", etd: "2-4 hari", basePerKg: 9500, multiplier: 0.95, desc: "Tarif hemat untuk paket mahasiswa & UMKM" },
  { code: "GOSEND", service: "Instant (Jabodetabek)", etd: "2-4 jam", basePerKg: 24000, multiplier: 1.15, desc: "Kurir instan langsung ke alamat (Khusus Zona 1)" },
];

export function getProvinceZone(provinceName: string): number {
  const match = INDONESIAN_PROVINCES.find(
    (p) => p.name.toLowerCase() === (provinceName || "").trim().toLowerCase(),
  );
  return match ? match.zone : 2;
}

export function calculateShippingOptions(
  provinceName: string,
  totalWeightGrams: number,
  subtotal = 0,
): ShippingOption[] {
  const zone = getProvinceZone(provinceName);
  const weightKg = Math.max(1, Math.ceil(Math.max(totalWeightGrams, 100) / 1000));
  const zoneFactorMap: Record<number, number> = { 1: 1.0, 2: 1.4, 3: 2.1, 4: 2.9, 5: 4.2 };
  const zoneFactor = zoneFactorMap[zone] ?? 1.5;

  const options: ShippingOption[] = [];
  for (const svc of COURIER_SERVICES) {
    if (svc.code === "GOSEND" && zone !== 1) continue;

    let cost = 0;
    if (svc.code !== "PICKUP") {
      const rawCost = svc.basePerKg * zoneFactor * svc.multiplier * weightKg;
      cost = Math.round(rawCost / 500) * 500;
      if (subtotal >= 350000 && zone <= 2 && ["REG (Reguler)", "Reguler", "REG"].includes(svc.service)) {
        cost = Math.max(0, cost - 15000);
      }
    }

    options.push({
      id: `${svc.code}::${svc.service}`,
      code: svc.code,
      service: svc.service,
      etd: svc.code === "PICKUP" ? svc.etd : "Belum Tersedia",
      cost,
      weight_kg: weightKg,
      desc:
        svc.code === "PICKUP"
          ? svc.desc
          : "Pengiriman ekspedisi kurir saat ini belum tersedia",
      available: svc.code === "PICKUP",
    });
  }
  return options;
}

export function findShippingRate(
  provinceName: string,
  totalWeightGrams: number,
  courierCode: string,
  courierService: string,
  subtotal = 0,
): ShippingOption | null {
  const options = calculateShippingOptions(provinceName, totalWeightGrams, subtotal);
  return (
    options.find(
      (opt) =>
        opt.code.toUpperCase() === courierCode.toUpperCase() &&
        opt.service.toLowerCase() === courierService.toLowerCase(),
    ) || null
  );
}
