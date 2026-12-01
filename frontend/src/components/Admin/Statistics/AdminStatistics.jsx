import { useState } from "react";
import { Paper, Tab, Tabs, Typography } from "@mui/material";

import AdminDeliveryTime from "./AdminDeliveryTime";
import AdminCourierStats from "./AdminCourierStats";
import AdminWarehouseStats from "./AdminWarehouseStats";
import AdminCarsStats from "./AdminCarsStats";

const AdminStatistics = ({ onLoaded, reloadKey }) => {
  const [period, setPeriod] = useState("weekly");

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ mb: 4 }}>
        Statisztikák
      </Typography>

      <Tabs value={period} onChange={(e, value) => setPeriod(value)} sx={{ mb: 2 }}>
        <Tab label="Napi" value="daily" />
        <Tab label="Heti" value="weekly" />
        <Tab label="Havi" value="monthly" />
        <Tab label="Összes" value="all" />
      </Tabs>

      <AdminDeliveryTime period={period} reloadKey={reloadKey} />
      <AdminCourierStats period={period} onLoaded={onLoaded} reloadKey={reloadKey} />
      <AdminWarehouseStats reloadKey={reloadKey} />
      <AdminCarsStats reloadKey={reloadKey} />
    </Paper>
  );
};

export default AdminStatistics;
