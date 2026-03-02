import { Outlet } from "react-router-dom";
import NavbarComp from "./Component/NavbarComp";
import { useState } from "react";

export default function Template() {
  const [ambilJadwalShalat, setAmbilJadwalShalat] = useState(null);

  return (
    <>
      <NavbarComp />
      <Outlet context={{ ambilJadwalShalat, setAmbilJadwalShalat }} />
    </>
  );
}