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
import Circle from "@mui/icons-material/Circle";
import { BarChart, rainbowSurgePaletteLight as chartColors } from "@mui/x-charts";

import { endpoints, getData } from "../../../api/apiCalls";
import { useAuth } from "../../../provider/AuthContext";
import { getPeriodQuery } from "../../../utils/period";

const AdminCourierStats = ({ period, start, reloadKey }) => {
  const { setAlert } = useAuth();
  const [courierStats, setCourierStats] = useState([]);

  const loadCourierStats = () =>
    getData(endpoints.adminCourierStats, getPeriodQuery(start, period))
      .then((data) => setCourierStats(data))
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadCourierStats();
  }, [setAlert, reloadKey, period, start]);

  return (
    <>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Futárok teljesítménye
      </Typography>
      {courierStats.length === 0 ? (
        <Alert severity="info" sx={{ mb: 4 }}>
          Ebben az időszakban nincs futárfeladat.
        </Alert>
      ) : (
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                    <TableCell>Futár</TableCell>
                    <TableCell>Összes feladat</TableCell>
                    <TableCell>
                      <Circle sx={{ fontSize: 12, color: chartColors[0], mr: 0.5, verticalAlign: "middle" }} />
                      Kiszállítva
                    </TableCell>
                    <TableCell>
                      <Circle sx={{ fontSize: 12, color: chartColors[1], mr: 0.5, verticalAlign: "middle" }} />
                      Felvéve
                    </TableCell>
                    <TableCell>
                      <Circle sx={{ fontSize: 12, color: chartColors[2], mr: 0.5, verticalAlign: "middle" }} />
                      Sikertelen
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {courierStats.map((item) => (
                    <TableRow key={item.courierId}>
                      <TableCell>{item.courierName}</TableCell>
                      <TableCell>{item.totalTasks}</TableCell>
                      <TableCell>{item.completedDeliveries}</TableCell>
                      <TableCell>{item.completedPickups}</TableCell>
                      <TableCell>{item.failedTasks}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <BarChart
              height={300}
              xAxis={[{ scaleType: "band", data: courierStats.map((item) => item.courierName) }]}
              series={[
                { data: courierStats.map((item) => item.completedDeliveries), label: "Kiszállítva" },
                { data: courierStats.map((item) => item.completedPickups), label: "Felvéve" },
                { data: courierStats.map((item) => item.failedTasks), label: "Sikertelen" },
              ]}
            />
          </Grid>
        </Grid>
      )}
    </>
  );
};

export default AdminCourierStats;
