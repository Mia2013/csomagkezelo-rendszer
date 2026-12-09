import { useEffect, useState } from "react";
import {
  Alert,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { LineChart } from "@mui/x-charts";

import { endpoints, getData } from "../../../api/apiCalls";
import { useAuth } from "../../../provider/AuthContext";
import { getPeriodQuery } from "../../../utils/period";

const TIME_COLUMN = { daily: "Óra", weekly: "Nap", monthly: "Nap", yearly: "Hónap" };

const AdminWarehouseStats = ({ period, start, reloadKey }) => {
  const { setAlert } = useAuth();
  const [warehouseStats, setWarehouseStats] = useState([]);

  const loadWarehouseStats = () =>
    getData(endpoints.adminWarehouseStat, { ...getPeriodQuery(start, period), period })
      .then((data) => setWarehouseStats(data))
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadWarehouseStats();
  }, [setAlert, reloadKey, period, start]);

  return (
    <>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Raktár kihasználtsága
      </Typography>
      {warehouseStats.length === 0 ? (
        <Alert severity="info" sx={{ mb: 4 }}>
          Ebben az időszakban nincs raktári adat.
        </Alert>
      ) : (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                    <TableCell>{TIME_COLUMN[period]}</TableCell>
                    <TableCell>Legtöbb csomag</TableCell>
                    <TableCell>Kapacitás</TableCell>
                    <TableCell>Kihasználtság</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {warehouseStats.map((item) => (
                    <TableRow key={item.label}>
                      <TableCell>{item.label}</TableCell>
                      <TableCell>{item.packageCount}</TableCell>
                      <TableCell>{item.capacity}</TableCell>
                      <TableCell>{item.percentage}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <LineChart
              height={300}
              xAxis={[{ scaleType: "point", data: warehouseStats.map((item) => item.label) }]}
              yAxis={[{ min: 0, max: 100 }]}
              series={[{ data: warehouseStats.map((item) => item.percentage), label: "Kihasználtság (%)", showMark: true }]}
            />
          </Grid>
        </Grid>
      )}
    </>
  );
};

export default AdminWarehouseStats;
