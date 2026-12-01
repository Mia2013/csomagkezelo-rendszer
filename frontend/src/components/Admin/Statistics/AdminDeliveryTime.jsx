import { useEffect, useState } from "react";
import { Divider, Typography } from "@mui/material";

import { endpoints, getData } from "../../../api/apiCalls";
import { useAuth } from "../../../provider/AuthContext";

const AdminDeliveryTime = ({ period, reloadKey }) => {
  const { setAlert } = useAuth();
  const [averageHours, setAverageHours] = useState(0);

  const loadDeliveryTime = () =>
    getData(endpoints.adminAvgDeliveryTime, { intervall: period })
      .then((data) => setAverageHours(data.averageHours))
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadDeliveryTime();
  }, [setAlert, reloadKey, period]);

  return (
    <>
      <Typography variant="h6">Átlagos kiszállítási idő</Typography>
      <Typography variant="h4">{averageHours} óra</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Az előjegyzéstől a kézbesítésig, a kiválasztott időszakban kézbesített csomagok alapján.
      </Typography>
      <Divider sx={{ mb: 4 }} />
    </>
  );
};

export default AdminDeliveryTime;
