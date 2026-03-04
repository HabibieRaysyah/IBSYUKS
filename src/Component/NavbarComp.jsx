import {
  Navbar,
  NavbarBrand,
  NavbarCollapse,
  NavbarLink,
  NavbarToggle,
} from "flowbite-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../style/navbar.css";
import { useEffect, useState } from "react";

export default function NavbarComp() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Cek apakah di halaman home
  const isHomePage = location.pathname === "/";

  // Effect untuk handle scroll - HANYA JALAN DI HOME PAGE
  useEffect(() => {
    // Reset scrolled state kalau bukan di homepage
    if (!isHomePage) {
      setScrolled(false);
      return;
    }

    const handleScroll = () => {
      const isScrolled = window.scrollY > 50;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener("scroll", handleScroll);

    // Cleanup event listener
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [scrolled, isHomePage]); // Tambah isHomePage ke dependency

  // Tutup mobile menu ketika window di-resize ke desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [mobileMenuOpen]);

  // Navigasi ke home lalu scroll ke section
  const handleNavigation = (sectionId) => {
    if (isHomePage) {
      // Kalau di home langsung scroll
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      // Kalau di halaman lain, pindah ke home dulu
      navigate("/", { state: { scrollTo: sectionId } });
    }
    setMobileMenuOpen(false);
  };

  // Effect untuk handle scroll setelah navigasi dari halaman lain
  useEffect(() => {
    if (isHomePage && location.state?.scrollTo) {
      setTimeout(() => {
        const element = document.getElementById(location.state.scrollTo);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
      // Clear state setelah digunakan
      navigate("/", { replace: true, state: {} });
    }
  }, [location, isHomePage, navigate]);

  return (
    <nav
      className={`navbar ${isHomePage && scrolled ? "scrolled" : ""} ${!isHomePage ? "non-home" : ""}`}
    >
      <div className="nav-container">
        <Link to="/" className="logo" onClick={() => setMobileMenuOpen(false)}>
          IBSYUKS
        </Link>

        <div
          className={`menu-btn ${mobileMenuOpen ? "active" : ""}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>

        <ul className={`nav-links ${mobileMenuOpen ? "active" : ""}`}>
          {isHomePage ? (
            <>
              <li>
                <Link
                  to="/"
                  className={isHomePage ? "active" : ""}
                  onClick={(e) => {
                    if (isHomePage) {
                      e.preventDefault();
                      handleNavigation("home");
                    }
                  }}
                >
                  Search Waktu sholat
                </Link>
              </li>
              <li>
                <Link
                  to="/semua-wilayah"
                  className={
                    location.pathname === "/semua-wilayah" ? "active" : ""
                  }
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Semua Wilayah
                </Link>
              </li>
            </>
          ) : (
            <li>
              <Link
                to="/"
                className={isHomePage ? "active" : ""}
              >
                Kembali
              </Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}
