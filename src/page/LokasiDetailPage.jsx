import { useEffect, useState } from "react";
import {
  useParams,
  useLocation,
  Link,
  useOutletContext,
} from "react-router-dom";
import { HiArrowLeft, HiCalendar } from "react-icons/hi";

export default function LokasiDetailPage() {
  const { provinsi, kabkota } = useParams();
  const location = useLocation();
  const [jadwal, setJadwal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bulanSaatIni, setBulanSaatIni] = useState(new Date().getMonth() + 1);
  const [tahunSaatIni, setTahunSaatIni] = useState(new Date().getFullYear());


  // Ambil fungsi dari context
  const { ambilJadwalShalat } = useOutletContext();

  // Dapatkan nama asli dari state atau dari params
  const provinsiAsli =
    location.state?.provinsi ||
    provinsi
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  const kabkotaAsli =
    location.state?.kabkota ||
    kabkota
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  // Ambil data jadwal
  useEffect(() => {
    const fetchJadwal = async () => {
      if (!ambilJadwalShalat) return;

      setLoading(true);
      const data = await ambilJadwalShalat(
        provinsiAsli,
        kabkotaAsli,
        bulanSaatIni,
        tahunSaatIni,
      );
      if (data) {
        setJadwal(data);
      }
      setLoading(false);
    };

    fetchJadwal();
  }, [
    provinsiAsli,
    kabkotaAsli,
    bulanSaatIni,
    tahunSaatIni,
    ambilJadwalShalat,
  ]);

  // Ganti bulan
  const handlePrevMonth = () => {
    if (bulanSaatIni === 1) {
      setBulanSaatIni(12);
      setTahunSaatIni(tahunSaatIni - 1);
    } else {
      setBulanSaatIni(bulanSaatIni - 1);
    }
  };

  const handleNextMonth = () => {
    if (bulanSaatIni === 12) {
      setBulanSaatIni(1);
      setTahunSaatIni(tahunSaatIni + 1);
    } else {
      setBulanSaatIni(bulanSaatIni + 1);
    }
  };

  // Nama bulan dalam Bahasa Indonesia
  const namaBulan = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-green-500 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Memuat jadwal sholat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Tombol Kembali */}
        <Link
          to="/"
          className="inline-flex items-center text-green-600 hover:text-green-700 mb-6"
        >
          <HiArrowLeft className="mr-2" /> Kembali ke Daftar Lokasi
        </Link>

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Jadwal Sholat {kabkotaAsli}
          </h1>
          <p className="text-gray-600">Provinsi {provinsiAsli} - Indonesia</p>
        </div>

        {/* Navigasi Bulan */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrevMonth}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              ← Bulan Sebelumnya
            </button>

            <div className="flex items-center space-x-2">
              <HiCalendar className="text-green-500" />
              <span className="text-xl font-semibold">
                {namaBulan[bulanSaatIni - 1]} {tahunSaatIni}
              </span>
            </div>

            <button
              onClick={handleNextMonth}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Bulan Berikutnya →
            </button>
          </div>
        </div>

        {/* Tabel Jadwal Sholat */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-green-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Imsak
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Subuh
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Terbit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Dhuha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Dzuhur
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Ashar
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Maghrib
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-green-700 uppercase tracking-wider">
                    Isya
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {jadwal?.data?.jadwal?.map((item, index) => {
                  const tanggal = item.tanggal_lengkap;
                  if (!tanggal) return null;

                  const parts = tanggal.split("-");
                  const day = parseInt(parts[2]);
                  const month = parseInt(parts[1]);
                  const year = parseInt(parts[0]);

                  const isToday =
                    day === new Date().getDate() &&
                    month === new Date().getMonth() + 1 &&
                    year === new Date().getFullYear();

                  return (
                    <tr
                      key={index}
                      className={`${isToday ? "bg-green-50 font-semibold" : "hover:bg-gray-50"} transition-colors`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {tanggal}
                        {isToday && (
                          <span className="ml-2 text-xs bg-green-500 text-white px-2 py-1 rounded-full">
                            Hari Ini
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.imsak || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.subuh || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.terbit || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.dhuha || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.dzuhur || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.ashar || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.maghrib || "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {item.isya || "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 mt-8">
          Data bersumber dari Kementerian Agama RI
        </div>
      </div>
    </div>
  );
}
