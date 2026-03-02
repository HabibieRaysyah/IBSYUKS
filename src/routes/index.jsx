import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import Template from "../template";
import LokasiDetailPage from "../Page/LokasiDetailPage";

export const route = createBrowserRouter([
  {
    path: "/",
    element: <Template />,
    children: [
      {
        path: "/",
        element: <App />,
      },
      {
        path: "/lokasi/:provinsi/:kabkota",
        element: <LokasiDetailPage />,
      },
    ],
  },
]);
