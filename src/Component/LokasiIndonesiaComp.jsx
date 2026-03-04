import { useEffect, useState } from "react";
import { HiOutlineLocationMarker, HiOutlineSearch } from "react-icons/hi";
import { Link } from "react-router-dom";

export default function LokasiIndonesiaComp({ semuaLokasi }) {
  const [lokasi, setLokasi] = useState([]);
  const [filteredLokasi, setFilteredLokasi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Set lokasi dari props
  useEffect(() => {
    if (semuaLokasi && semuaLokasi.length > 0) {
      setLokasi(semuaLokasi);
      setFilteredLokasi(semuaLokasi);
      setLoading(false);
    }
  }, [semuaLokasi]);

  // Handle search
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredLokasi(lokasi);
    } else {
      const filtered = lokasi.filter((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredLokasi(filtered);
    }
    setCurrentPage(1);
  }, [searchTerm, lokasi]);

  // Pagination
  const totalPages = Math.ceil(filteredLokasi.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredLokasi.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: document.getElementById('grid-lokasi').offsetTop - 20, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div id="grid-lokasi" className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-green-500 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Memuat data lokasi...</p>
          </div>
        </div>
      </div>
    );
  }

  // Fungsi untuk membuat slug
  const createSlug = (text) => {
    return text.toLowerCase().replace(/\s+/g, '-');
  };

  return (
    <div id="grid-lokasi" className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Semua lokasi Waktu Sholat di Indonesia
          </h1>
          <p className="text-gray-600">
            Klik lokasi untuk melihat jadwal sholat lengkap hai hengkara laurenchia darmawan hahahh aduh et et to ha
          </p>
          <p className="text-sm text-green-600 mt-2">
            Total {lokasi.length} kabupaten/kota
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md mx-auto mb-8">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <HiOutlineSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            placeholder="Cari kabupaten/kota..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Info jumlah dan halaman */}
        <div className="flex justify-between items-center mb-4 text-sm text-gray-500">
          <span>
            Menampilkan {filteredLokasi.length > 0 ? startIndex + 1 : 0}-
            {Math.min(endIndex, filteredLokasi.length)} dari {filteredLokasi.length} lokasi
          </span>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="text-green-600 hover:text-green-700"
            >
              Reset filter
            </button>
          )}
        </div>

        {/* Grid Lokasi dengan Link */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
          {currentItems.map((item, index) => {
            const provinsiSlug = createSlug(item.provinsi);
            const kabkotaSlug = createSlug(item.name);
            
            return (
              <Link
                key={`${item.provinsi}-${item.name}-${index}`}
                to={`/lokasi/${provinsiSlug}/${kabkotaSlug}`}
                state={{ provinsi: item.provinsi, kabkota: item.name }}
                className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 cursor-pointer group hover:border-green-200 hover:bg-green-50 no-underline"
              >
                <div className="flex items-start space-x-3">
                  <HiOutlineLocationMarker className="h-5 w-5 text-green-500 mt-0.5 group-hover:text-green-600 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium text-gray-900 group-hover:text-green-600 truncate">
                      {item.name}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      {item.provinsi}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {item.country}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredLokasi.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">Tidak ada lokasi yang ditemukan</p>
            <button
              onClick={() => setSearchTerm("")}
              className="mt-4 text-green-600 hover:text-green-700"
            >
              Tampilkan semua lokasi
            </button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center space-x-2 mt-8">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg ${
                currentPage === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-green-50 hover:text-green-600 border hover:border-green-200"
              }`}
            >
              ← Prev
            </button>
            
            <div className="flex space-x-1">
              {[...Array(totalPages)].map((_, i) => {
                const page = i + 1;
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 2 && page <= currentPage + 2)
                ) {
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`w-10 h-10 rounded-lg ${
                        currentPage === page
                          ? "bg-green-500 text-white font-medium"
                          : "bg-white text-gray-700 hover:bg-green-50 hover:text-green-600 border hover:border-green-200"
                      }`}
                    >
                      {page}
                    </button>
                  );
                } else if (
                  page === currentPage - 3 ||
                  page === currentPage + 3
                ) {
                  return <span key={page} className="px-2 text-gray-400">...</span>;
                }
                return null;
              })}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg ${
                currentPage === totalPages
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-green-50 hover:text-green-600 border hover:border-green-200"
              }`}
            >
              Next →
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-gray-400 mt-8">
          Data bersumber dari Kementerian Agama RI
        </div>
      </div>
    </div>
  );
}