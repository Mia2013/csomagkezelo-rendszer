import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { LineChart } from "@mui/x-charts";

import { endpoints, getData } from "../../../api/apiCalls";
import { useAuth } from "../../../provider/AuthContext";
import dayjs from "../../../utils/dayjs";

const AdminWarehouseStats = ({ reloadKey }) => {
  const { setAlert } = useAuth();
  const [date, setDate] = useState(dayjs().format("YYYY-MM-DD"));
  const [warehouseStats, setWarehouseStats] = useState([]);

  const loadWarehouseStats = () =>
    getData(endpoints.adminWarehouseStat, { date })
      .then((data) => setWarehouseStats(data))
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadWarehouseStats();
  }, [setAlert, reloadKey, date]);

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Raktár kihasználtsága
        </Typography>
        <TextField type="date" size="small" value={date} onChange={(e) => setDate(e.target.value)} />
      </Box>
      {warehouseStats.length === 0 ? (
        <Alert severity="info" sx={{ mb: 4 }}>
          Erre a napra nincs raktári adat.
        </Alert>
      ) : (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                    <TableCell>Óra</TableCell>
                    <TableCell>Csomagszám</TableCell>
                    <TableCell>Kapacitás</TableCell>
                    <TableCell>Kihasználtság</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {warehouseStats.map((item) => (
                    <TableRow key={item.hour}>
                      <TableCell>{item.hour}</TableCell>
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
              xAxis={[{ scaleType: "point", data: warehouseStats.map((item) => item.hour) }]}
              yAxis={[{ min: 0, max: 100 }]}
              series={[{ data: warehouseStats.map((item) => item.percentage), label: "Kihasználtság (%)" }]}
            />
          </Grid>
        </Grid>
      )}
    </>
  );
};

export default AdminWarehouseStats;
