import { useEffect, useState } from "react";
import AdminPanelSettings from "@mui/icons-material/AdminPanelSettings";
import People from "@mui/icons-material/People";
import Inventory2 from "@mui/icons-material/Inventory2";
import DirectionsCar from "@mui/icons-material/DirectionsCar";
import Payments from "@mui/icons-material/Payments";
import LocalShipping from "@mui/icons-material/LocalShipping";
import BarChart from "@mui/icons-material/BarChart";

import { endpoints, getData } from "../api/apiCalls";
import { useAuth } from "../provider/AuthContext";
import Dashboard from "../components/Dashboard";
import AdminUserList from "../components/Admin/AdminUserList";
import AdminPackageList from "../components/Admin/AdminPackageList";
import AdminCourierTaskList from "../components/Admin/AdminCourierTaskList";
import AdminCarList from "../components/Admin/AdminCarList";
import AdminShippingFeeList from "../components/Admin/AdminShippingFeeList";
import AdminStatistics from "../components/Admin/Statistics/AdminStatistics";

const AdminPage = () => {
  const { setAlert } = useAuth();
  const [selectedId, setSelectedId] = useState("packages");
  const [counts, setCounts] = useState({});
  const [reloadKey, setReloadKey] = useState(0);

  const loadCounts = () =>
    getData(endpoints.adminCounts)
      .then(setCounts)
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadCounts();
  }, [setAlert]);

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
      render: () => <AdminPackageList onLoaded={loadCounts} reloadKey={reloadKey} />,
    },
    {
      id: "courierTasks",
      title: "Futárfeladatok",
      icon: <LocalShipping />,
      count: counts.courierTasks ?? 0,
      render: () => <AdminCourierTaskList onLoaded={loadCounts} reloadKey={reloadKey} />,
    },
    {
      id: "cars",
      title: "Autók",
      icon: <DirectionsCar />,
      count: counts.cars ?? 0,
      render: () => <AdminCarList onLoaded={loadCounts} reloadKey={reloadKey} />,
    },
    {
      id: "shippingFees",
      title: "Szállítási díjak",
      icon: <Payments />,
      count: counts.shippingFees ?? 0,
      render: () => <AdminShippingFeeList onLoaded={loadCounts} reloadKey={reloadKey} />,
    },
    {
      id: "statistics",
      title: "Statisztikák",
      icon: <BarChart />,
      render: () => <AdminStatistics reloadKey={reloadKey} />,
    },
    {
      id: "users",
      title: "Felhasználók",
      icon: <People />,
      count: counts.users ?? 0,
      render: () => <AdminUserList onLoaded={loadCounts} reloadKey={reloadKey} />,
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
      {options.find((option) => option.id === selectedId).render()}
    </Dashboard>
  );
};

export default AdminPage;
