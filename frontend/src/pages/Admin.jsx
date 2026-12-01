import { useState } from "react";
import { Box } from "@mui/material";
import AdminPanelSettings from "@mui/icons-material/AdminPanelSettings";
import People from "@mui/icons-material/People";
import Inventory2 from "@mui/icons-material/Inventory2";
import DirectionsCar from "@mui/icons-material/DirectionsCar";
import Payments from "@mui/icons-material/Payments";
import LocalShipping from "@mui/icons-material/LocalShipping";
import BarChart from "@mui/icons-material/BarChart";

import Dashboard from "../components/Dashboard";
import AdminUserList from "../components/Admin/AdminUserList";
import AdminPackageList from "../components/Admin/AdminPackageList";
import AdminCourierTaskList from "../components/Admin/AdminCourierTaskList";
import AdminCarList from "../components/Admin/AdminCarList";
import AdminShippingFeeList from "../components/Admin/AdminShippingFeeList";
import AdminStatistics from "../components/Admin/Statistics/AdminStatistics";

const AdminPage = () => {
  const [selectedId, setSelectedId] = useState("packages");
  const [counts, setCounts] = useState({});
  const [reloadKey, setReloadKey] = useState(0);

  const setCount = (id) => (count) => setCounts((prev) => ({ ...prev, [id]: count }));

  const selectCard = (id) => {
    setSelectedId(id);
    setReloadKey((prev) => prev + 1);
  };

  const options = [
    {
      id: "packages",
      title: "Csomagok",
      icon: <Inventory2 />,
      count: counts.packages ?? 0,
      render: () => <AdminPackageList onLoaded={setCount("packages")} reloadKey={reloadKey} />,
    },
    {
      id: "courierTasks",
      title: "Futárfeladatok",
      icon: <LocalShipping />,
      count: counts.courierTasks ?? 0,
      render: () => <AdminCourierTaskList onLoaded={setCount("courierTasks")} reloadKey={reloadKey} />,
    },
    {
      id: "cars",
      title: "Autók",
      icon: <DirectionsCar />,
      count: counts.cars ?? 0,
      render: () => <AdminCarList onLoaded={setCount("cars")} reloadKey={reloadKey} />,
    },
    {
      id: "shippingFees",
      title: "Szállítási díjak",
      icon: <Payments />,
      count: counts.shippingFees ?? 0,
      render: () => <AdminShippingFeeList onLoaded={setCount("shippingFees")} reloadKey={reloadKey} />,
    },
    {
      id: "statistics",
      title: "Statisztikák",
      icon: <BarChart />,
      count: counts.statistics ?? 0,
      render: () => <AdminStatistics onLoaded={setCount("statistics")} reloadKey={reloadKey} />,
    },
    {
      id: "users",
      title: "Felhasználók",
      icon: <People />,
      count: counts.users ?? 0,
      render: () => <AdminUserList onLoaded={setCount("users")} reloadKey={reloadKey} />,
    },
  ];
  
  return (
    <Dashboard
      title="Adminisztráció"
      icon={<AdminPanelSettings />}
      cards={options}
      selectedId={selectedId}
      onSelect={selectCard}
    >
      {options.map((option) => (
        <Box key={option.id} sx={{ display: option.id === selectedId ? "block" : "none" }}>
          {option.render()}
        </Box>
      ))}
    </Dashboard>
  );
};

export default AdminPage;
