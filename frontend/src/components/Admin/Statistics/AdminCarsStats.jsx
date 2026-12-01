import { useEffect, useState } from "react";
import {
  Alert,
  Chip,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { PieChart, rainbowSurgePaletteLight as chartColors } from "@mui/x-charts";

import { endpoints, getData } from "../../../api/apiCalls";
import { useAuth } from "../../../provider/AuthContext";

const AdminCarsStats = ({ reloadKey }) => {
  const { setAlert } = useAuth();
  const [carsStats, setCarsStats] = useState({});

  const loadCarsStats = () =>
    getData(endpoints.adminCarsStat)
      .then((data) => setCarsStats(data))
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadCarsStats();
  }, [setAlert, reloadKey]);

  const cars = [
    ...(carsStats.activeCars ?? []).map((car) => ({ ...car, isActive: true })),
    ...(carsStats.inactiveCars ?? []).map((car) => ({ ...car, isActive: false })),
  ];

  return (
    <>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Flotta
      </Typography>
      {cars.length === 0 ? (
        <Alert severity="info">Nincs autó a rendszerben.</Alert>
      ) : (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                    <TableCell>Rendszám</TableCell>
                    <TableCell>Gyártó</TableCell>
                    <TableCell>Modell</TableCell>
                    <TableCell>Kapacitás</TableCell>
                    <TableCell>Állapot</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cars.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.licensePlate}</TableCell>
                      <TableCell>{item.manufacturer}</TableCell>
                      <TableCell>{item.model}</TableCell>
                      <TableCell>{item.capacity}</TableCell>
                      <TableCell>
                        {item.isActive ? (
                          <Chip size="small" label="Aktív" sx={{ bgcolor: chartColors[0], color: "white" }} />
                        ) : (
                          <Chip size="small" label="Szabad" sx={{ bgcolor: chartColors[1] }} />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <PieChart
              height={250}
              series={[
                {
                  data: [
                    { id: 0, value: carsStats.activeCount ?? 0, label: `Aktív (${carsStats.activeCount ?? 0})` },
                    { id: 1, value: carsStats.inactiveCount ?? 0, label: `Szabad (${carsStats.inactiveCount ?? 0})` },
                  ],
                },
              ]}
            />
          </Grid>
        </Grid>
      )}
    </>
  );
};

export default AdminCarsStats;
