import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import HeroSectionComp from "./Component/HeroSectionComp.jsx";
import ScheduleComp from "./Component/ScheduleComp.jsx";
import LokasiIndonesiaComp from "./Component/LokasiIndonesiaComp.jsx";

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [provinsi, setProvinsi] = useState(null);
  const [semuaLokasi, setSemuaLokasi] = useState([]);
  const [loadingLokasi, setLoadingLokasi] = useState(true);
  
  const { setAmbilJadwalShalat } = useOutletContext();

  async function ambilJadwalShalat(provinsiParam, kabkotaParam, bulanParam, tahunParam) {
    try {
      setLoading(true);
      const today = new Date();
      const bulan = bulanParam || today.getMonth() + 1;
      const tahun = tahunParam || today.getFullYear();

      const response = await fetch("https://equran.id/api/v2/shalat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          provinsi: provinsiParam || "Jawa Barat",
          kabkota: kabkotaParam || "Kota Bogor",
          bulan: bulan,
          tahun: tahun,
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil data");
      }

      const res = await response.json();
      setData(res);
      return res;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function ambilKabKota(provinsi) {
    try {
      const response = await fetch("https://equran.id/api/v2/shalat/kabkota", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          provinsi: provinsi,
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil data");
      }

      const res = await response.json();
      return res.data || [];
    } catch (err) {
      console.error(`Error ambil kabkota untuk ${provinsi}:`, err);
      return [];
    }
  }

  async function ambilProvinsi() {
    try {
      const response = await fetch("https://equran.id/api/v2/shalat/provinsi");

      if (!response.ok) {
        throw new Error("Gagal mengambil data");
      }

      const res = await response.json();
      setProvinsi(res);
      return res.data || [];
    } catch (err) {
      setError(err.message);
      return [];
    }
  }

  // OPTIMASI: Ambil semua lokasi dengan Promise.all (PARALLEL)
  async function ambilSemuaLokasi() {
    try {
      setLoadingLokasi(true);
      const dataProvinsi = await ambilProvinsi();
      if (!dataProvinsi.length) return;

      // Jalankan semua fetch secara bersamaan (parallel)
      const promises = dataProvinsi.map(prov => ambilKabKota(prov));
      const results = await Promise.all(promises); // Tunggu semua selesai bersamaan
      
      const semuaData = [];
      
      // Gabungkan hasilnya
      dataProvinsi.forEach((prov, index) => {
        const kabkotaList = results[index];
        kabkotaList.forEach(kab => {
          semuaData.push({
            name: kab,
            provinsi: prov,
            country: "Indonesia",
            slug: `${prov.toLowerCase().replace(/\s+/g, '-')}-${kab.toLowerCase().replace(/\s+/g, '-')}`
          });
        });
      });
      
      // Urutkan berdasarkan nama
      semuaData.sort((a, b) => a.name.localeCompare(b.name));
      setSemuaLokasi(semuaData);
      console.log(`Berhasil memuat ${semuaData.length} lokasi dari ${dataProvinsi.length} provinsi`);
    } catch (error) {
      console.error("Error ambil semua lokasi:", error);
    } finally {
      setLoadingLokasi(false);
    }
  }

  // Set fungsi ke context untuk digunakan di child routes
  useEffect(() => {
    if (setAmbilJadwalShalat) {
      setAmbilJadwalShalat(() => ambilJadwalShalat);
    }
  }, [setAmbilJadwalShalat]);

  useEffect(() => {
    const initData = async () => {
      await ambilJadwalShalat("Jawa Barat", "Kota Bogor");
      await ambilSemuaLokasi();
    };
    
    initData();
  }, []);

  if (loading && !data)
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-green-500 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Memuat jadwal sholat...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-xl text-red-600">Error: {error}</p>
      </div>
    );

  return (
    <>
      <HeroSectionComp />
      <ScheduleComp
        data={data}
        onSearch={ambilJadwalShalat}
        provinsi={provinsi}
        ambilKabKota={ambilKabKota}
      />
      <LokasiIndonesiaComp 
        semuaLokasi={semuaLokasi}
        loadingLokasi={loadingLokasi}
      />
    </>
  );
}

export default App;