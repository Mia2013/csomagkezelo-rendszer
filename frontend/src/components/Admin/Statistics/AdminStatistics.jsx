import { useState } from "react";
import { Paper, Typography } from "@mui/material";

import AdminDeliveryTime from "./AdminDeliveryTime";
import AdminCourierStats from "./AdminCourierStats";
import AdminWarehouseStats from "./AdminWarehouseStats";
import AdminCarsStats from "./AdminCarsStats";
import PeriodPicker from "../../PeriodPicker";
import dayjs from "../../../utils/dayjs";
import { getPeriodStart } from "../../../utils/period";

const AdminStatistics = ({ reloadKey }) => {
  const [period, setPeriod] = useState("weekly");
  const [start, setStart] = useState(getPeriodStart(dayjs(), "weekly"));

  const changePeriod = (newPeriod, newStart) => {
    setPeriod(newPeriod);
    setStart(newStart);
  };

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Statisztikák
      </Typography>
      <PeriodPicker period={period} start={start} onChange={changePeriod} />

      <AdminDeliveryTime period={period} start={start} reloadKey={reloadKey} />
      <AdminCourierStats period={period} start={start} reloadKey={reloadKey} />
      <AdminWarehouseStats period={period} start={start} reloadKey={reloadKey} />
      <AdminCarsStats reloadKey={reloadKey} />
    </Paper>
  );
};

export default AdminStatistics;
