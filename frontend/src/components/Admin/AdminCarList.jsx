import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import Edit from "@mui/icons-material/Edit";
import Delete from "@mui/icons-material/Delete";

import { deleteData, endpoints, getData } from "../../api/apiCalls";
import { useAuth } from "../../provider/AuthContext";
import AdminCarForm from "./AdminCarForm";

const AdminCarList = ({ onLoaded, reloadKey }) => {
  const { setAlert } = useAuth();
  const [cars, setCars] = useState([]);
  const [editedCar, setEditedCar] = useState(null);

  const loadCars = () =>
    getData(endpoints.adminCars)
      .then((data) => {
        setCars(data);
        onLoaded?.(data.length);
      })
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadCars();
  }, [setAlert, reloadKey]);

  const deleteCar = async (item) => {
    if (!window.confirm(`Biztosan törlöd a(z) ${item.licensePlate} autót?`)) return;
    try {
      await deleteData(`${endpoints.adminCars}/${item.id}`);
      setAlert({ message: `A(z) ${item.licensePlate} autó törölve.`, severity: "success" });
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
    loadCars();
  };

  return (
    <Paper sx={{ p: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Autók
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setEditedCar({})}>
          Új autó
        </Button>
      </Box>
      {cars.length === 0 ? (
        <Alert severity="info">Nincs autó a rendszerben.</Alert>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                <TableCell>Rendszám</TableCell>
                <TableCell>Gyártó</TableCell>
                <TableCell>Modell</TableCell>
                <TableCell>Évjárat</TableCell>
                <TableCell>Kapacitás</TableCell>
                <TableCell>Futár</TableCell>
                <TableCell>Művelet</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cars.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.licensePlate}</TableCell>
                  <TableCell>{item.manufacturer}</TableCell>
                  <TableCell>{item.model}</TableCell>
                  <TableCell>{item.year}</TableCell>
                  <TableCell>{item.capacity}</TableCell>
                  <TableCell>{item.courierName ?? "–"}</TableCell>
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button
                        variant="contained"
                        size="small"
                        color="info"
                        startIcon={<Edit />}
                        onClick={() => setEditedCar(item)}
                      >
                        Szerkesztés
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        color="error"
                        startIcon={<Delete />}
                        onClick={() => deleteCar(item)}
                      >
                        Törlés
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Dialog open={!!editedCar} onClose={() => setEditedCar(null)} maxWidth="sm" fullWidth>
        <DialogContent>
          {editedCar && (
            <AdminCarForm
              item={editedCar}
              onSaved={() => {
                setEditedCar(null);
                loadCars();
              }}
              onCancel={() => setEditedCar(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default AdminCarList;
