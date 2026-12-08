import { useEffect, useState } from "react";
import Warehouse from "@mui/icons-material/Warehouse";
import LocalShipping from "@mui/icons-material/LocalShipping";
import MoveToInbox from "@mui/icons-material/MoveToInbox";
import Inventory2 from "@mui/icons-material/Inventory2";

import { endpoints, getData } from "../api/apiCalls";
import { useAuth } from "../provider/AuthContext";
import Dashboard from "../components/Dashboard";
import WarehouseAssignToCourierList from "../components/Warehouse/WarehouseAssignToCourierList";
import WarehouseGetPackagesByStatus from "../components/Warehouse/WarehouseGetPackagesByStatus";

const WarehousePage = () => {
  const { setAlert } = useAuth();
  const [selectedId, setSelectedId] = useState("incoming");
  const [counts, setCounts] = useState({});
  const [reloadKey, setReloadKey] = useState(0);

  const loadCounts = () =>
    getData(endpoints.warehouseCounts)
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
      id: "incoming",
      title: "Beérkező csomagok",
      icon: <MoveToInbox />,
      count: counts.incoming ?? 0,
      render: () => (
        <WarehouseGetPackagesByStatus
          status="InTransitToWarehouse"
          title="Beérkező csomagok"
          onLoaded={loadCounts}
          onChanged={() => setReloadKey((prev) => prev + 1)}
          reloadKey={reloadKey}
        />
      ),
    },
    {
      id: "pickup",
      title: "Felvételre váró csomagok",
      icon: <LocalShipping />,
      count: counts.pickup ?? 0,
      render: () => <WarehouseAssignToCourierList type="pickup" onLoaded={loadCounts} reloadKey={reloadKey} />,
    },
    {
      id: "delivery",
      title: "Kiszállításra váró csomagok",
      icon: <Inventory2 />,
      count: counts.delivery ?? 0,
      render: () => <WarehouseAssignToCourierList type="delivery" onLoaded={loadCounts} reloadKey={reloadKey} />,
    },
  ];

  return (
    <Dashboard
      title="Raktár"
      icon={<Warehouse />}
      cards={options}
      selectedId={selectedId}
      onSelect={selectCard}
    >
      {options.find((option) => option.id === selectedId).render()}
    </Dashboard>
  );
};

export default WarehousePage;
