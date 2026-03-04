import { Button, Card, TextInput } from "flowbite-react";
import { HiMiniCheckBadge } from "react-icons/hi2";
import "../app.css";
import { useEffect, useState } from "react";

export default function ScheduleComp({ data, provinsi }) {
  const [todaySchedule, setTodaySchedule] = useState(null);
  const [loadingJadwal, setLoadingJadwal] = useState(true);
  const [activeShalat, setActiveShalat] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedProvinsi, setSelectedProvinsi] = useState("Jawa Barat");
  const [selectedKabKota, setSelectedKabKota] = useState("Kota Bogor");
  const [loadingSearch, setLoadingSearch] = useState(false);

  const [allKabKotaData, setAllKabKotaData] = useState([]);

  function timeToMinutes(timeStr) {
    if (!timeStr) return null;
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function getActiveShalat(schedule) {
    if (!schedule) return null;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const shalatTimes = {
      subuh: timeToMinutes(schedule.subuh),
      dzuhur: timeToMinutes(schedule.dzuhur),
      ashar: timeToMinutes(schedule.ashar),
      maghrib: timeToMinutes(schedule.maghrib),
      isya: timeToMinutes(schedule.isya),
    };

    const shalatOrder = [
      { name: "subuh", time: shalatTimes.subuh },
      { name: "dzuhur", time: shalatTimes.dzuhur },
      { name: "ashar", time: shalatTimes.ashar },
      { name: "maghrib", time: shalatTimes.maghrib },
      { name: "isya", time: shalatTimes.isya },
    ];

    for (let i = 0; i < shalatOrder.length - 1; i++) {
      const current = shalatOrder[i];
      const next = shalatOrder[i + 1];
      if (current.time !== null && next.time !== null) {
        if (currentMinutes >= current.time && currentMinutes < next.time) {
          return current.name;
        }
      }
    }

    if (shalatTimes.isya !== null && shalatTimes.subuh !== null) {
      if (
        currentMinutes >= shalatTimes.isya ||
        currentMinutes < shalatTimes.subuh
      ) {
        return "isya";
      }
    }
    return null;
  }

  useEffect(
    function () {
      async function fetchAllKabKota() {
        if (!provinsi?.data) return;

        setLoadingSearch(true);
        const semuaData = [];

        for (const prov of provinsi.data) {
          try {
            const response = await fetch(
              "https://equran.id/api/v2/shalat/kabkota",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ provinsi: prov }),
              },
            );

            if (response.ok) {
              const res = await response.json();
              if (res.data) {
                res.data.forEach(function (kab) {
                  semuaData.push({
                    provinsi: prov,
                    kabkota: kab,
                    searchKey: `${kab} ${prov}`.toLowerCase(),
                    displayName: `${kab} (${prov})`,
                  });
                });
              }
            }
          } catch (error) {
            console.error(`Error ambil data ${prov}:`, error);
          }
        }

        console.log("Total data kabkota:", semuaData.length);
        setAllKabKotaData(semuaData);
        setLoadingSearch(false);
      }

      fetchAllKabKota();
    },
    [provinsi],
  );

  useEffect(
    function () {
      if (data?.data?.jadwal) {
        const today = new Date().getDate();
        const found = data.data.jadwal.find(function (item) {
          const tanggalSplit = item.tanggal_lengkap?.split("-");
          return tanggalSplit && Number(tanggalSplit[2]) === today;
        });

        setTodaySchedule(found);
        if (found) {
          const active = getActiveShalat(found);
          setActiveShalat(active);
        }
        setLoadingJadwal(false);
      }
    },
    [data],
  );

  // Ubah ke function declaration
  useEffect(
    function () {
      if (!todaySchedule) return;

      function updateActiveShalat() {
        const active = getActiveShalat(todaySchedule);
        setActiveShalat(active);
      }

      const interval = setInterval(updateActiveShalat, 60000);
      return function () {
        clearInterval(interval);
      };
    },
    [todaySchedule],
  );

  function handleInputChange(e) {
    const value = e.target.value;
    setSearchInput(value);

    if (value.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const query = value.toLowerCase();
    const newSuggestions = [];

    if (provinsi?.data) {
      provinsi.data.forEach(function (prov) {
        if (prov.toLowerCase().includes(query)) {
          const kabkotaDariProvIni = allKabKotaData.filter(function (item) {
            return item.provinsi === prov;
          });

          // newSuggestions.push({
          //   type: 'provinsi',
          //   nama: prov,
          //   display: prov,
          //   detail: `Provinsi (${kabkotaDariProvIni.length} kab/kota)`
          // });

          kabkotaDariProvIni.forEach(function (item) {
            newSuggestions.push({
              type: "kabkota_dari_provinsi",
              provinsi: prov,
              kabkota: item.kabkota,
              display: item.displayName,
              detail: `Kab/Kota di ${prov}`,
            });
          });
        }
      });
    }

    allKabKotaData.forEach(function (item) {
      if (item.kabkota.toLowerCase().includes(query)) {
        newSuggestions.push({
          type: "kabkota",
          provinsi: item.provinsi,
          kabkota: item.kabkota,
          display: item.displayName,
          detail: `Kab/Kota di ${item.provinsi}`,
        });
      }
    });

    const unique = Array.from(
      new Map(
        newSuggestions.map(function (item) {
          return [item.display, item];
        }),
      ).values(),
    ).slice(0, 10);

    setSuggestions(unique);
    setShowSuggestions(true);
  }

  function handleSelectSuggestion(suggestion) {
    setShowSuggestions(false);

    setSelectedProvinsi(suggestion.provinsi);
    setSelectedKabKota(suggestion.kabkota);
    setSearchInput(suggestion.display);
  }

  async function handleSearch() {
    if (!selectedProvinsi || !selectedKabKota) {
      alert("Pilih provinsi dan kabupaten/kota dulu!");
      return;
    }

    setLoadingSearch(true);
    try {
      const today = new Date();
      const response = await fetch("https://equran.id/api/v2/shalat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provinsi: selectedProvinsi,
          kabkota: selectedKabKota,
          bulan: today.getMonth() + 1,
          tahun: today.getFullYear(),
        }),
      });

      if (response.ok) {
        const res = await response.json();
        const today = new Date().getDate();
        const found = res.data?.jadwal?.find(function (item) {
          const tanggalSplit = item.tanggal_lengkap?.split("-");
          return tanggalSplit && Number(tanggalSplit[2]) === today;
        });
        setTodaySchedule(found);
        if (found) {
          setActiveShalat(getActiveShalat(found));
        }
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoadingSearch(false);
    }
  }

  function getCardClass(shalatName) {
    return activeShalat === shalatName
      ? "me-3 cardCustomActive"
      : "me-3 cardCustom";
  }

  if (loadingJadwal || !todaySchedule) {
    return (
      <div
        style={{
          backgroundImage:
            "url('https://download.muslimpro.com/images/web/banner-bg.svg')",
          height: "40vh",
          position: "relative",
          top: "-100px",
          padding: "30px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <p className="text-xl">Memuat jadwal shalat...</p>
      </div>
    );
  }

  const today = new Date();
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const formattedDate = today.toLocaleDateString("id-ID", options);
  const hijriDate = "10 Ramadhan 1447";

  return (
    <div
      style={{
        backgroundImage:
          "url('https://download.muslimpro.com/images/web/banner-bg.svg')",
        height: "40vh",
        position: "relative",
        top: "-100px",
        padding: "30px",
      }}
    >
      <div
        className="flex"
        style={{
          justifyContent: "space-between",
          position: "relative",
          top: "-100px",
        }}
      >
        {/* BAGIAN SEARCH */}
        <div className="relative">
          <p>Waktu sholat di</p>
          <div>
            <h3 className="text-2xl font-bold">
              {selectedKabKota
                ? `${selectedKabKota}, ${selectedProvinsi}`
                : selectedProvinsi}
            </h3>

            <div className="relative mt-2">
              <TextInput
                type="text"
                placeholder="🔎 Cari provinsi atau kabupaten/kota..."
                value={searchInput}
                onChange={handleInputChange}
                onFocus={function () {
                  searchInput.length >= 2 && setShowSuggestions(true);
                }}
                onBlur={function () {
                  setTimeout(function () {
                    setShowSuggestions(false);
                  }, 200);
                }}
                style={{ width: "350px", borderRadius: "50px" }}
                disabled={loadingSearch}
              />

              {/* SUGGESTIONS DROPDOWN */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {suggestions.map(function (s, i) {
                    return (
                      <div
                        key={i}
                        className="p-3 hover:bg-gray-100 cursor-pointer border-b"
                        onMouseDown={function () {
                          handleSelectSuggestion(s);
                        }}
                      >
                        <div className="font-semibold">{s.display}</div>
                        <div className="text-xs text-gray-500">{s.detail}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <Button
              color="green"
              style={{
                position: "relative",
                top: "-41px",
                borderRadius: "50px",
                left: "285px",
              }}
              onClick={handleSearch}
              disabled={loadingSearch || !selectedKabKota}
            >
              {loadingSearch ? "..." : "Cari"}
            </Button>
          </div>
        </div>

        {/* KARTU JADWAL */}
        <div className="flex font-bold" style={{ marginTop: "150px" }}>
          {["subuh", "dzuhur", "ashar", "maghrib", "isya"].map(
            function (waktu) {
              return (
                <Card key={waktu} className={getCardClass(waktu)}>
                  {activeShalat === waktu && (
                    <div
                      style={{
                        backgroundColor: "#cceddf",
                        padding: "3px 5px",
                        fontSize: "7px",
                        borderRadius: "20px",
                        marginBottom: "5px",
                      }}
                    >
                      <p>Sedang Berlangsung</p>
                    </div>
                  )}
                  <p>
                    {waktu === "subuh"
                      ? "Subuh 🌌"
                      : waktu === "dzuhur"
                        ? "Dzuhur ☀"
                        : waktu === "ashar"
                          ? "Ashar ⛅"
                          : waktu === "maghrib"
                            ? "Maghrib 🌄"
                            : "Isya 🌙"}
                  </p>
                  <h2 className="text-2xl font-bold">
                    {todaySchedule[waktu] || "-"}
                  </h2>
                </Card>
              );
            },
          )}
        </div>

        {/* INFO TANGGAL */}
        <div style={{ position: "relative", left: "-50px" }}>
          <p>
            {formattedDate} | {hijriDate}
          </p>
          <div
            className="flex items-center bg-gray-300 p-1 rounded-full mt-2"
            style={{ width: "280px", marginLeft: "35px" }}
          >
            <HiMiniCheckBadge color="green" />
            <p>SIHAT / KEMENAG</p>
          </div>
          <div
            className="bg-purple-900 text-white p-1 rounded-full mt-2 ml-32"
            style={{ width: "187px" }}
          >
            <p>
              Imsak {todaySchedule.imsak || "-"} | Iftar{" "}
              {todaySchedule.maghrib || "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
