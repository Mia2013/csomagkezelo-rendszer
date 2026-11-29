import { useEffect, useState } from "react";
import { Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import Save from "@mui/icons-material/Save";
import Cancel from "@mui/icons-material/Cancel";

import { endpoints, getData, postData, putData } from "../../api/apiCalls";
import { useAuth } from "../../provider/AuthContext";

const AdminCarForm = ({ item, onSaved, onCancel }) => {
  const { setAlert } = useAuth();
  const [couriers, setCouriers] = useState([]);
  const isNew = !item.id;

  const getCouriers = async () => {
    try {
      const data = await getData(endpoints.couriers);
      setCouriers(data);
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  useEffect(() => {
    getCouriers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const car = {
      ...data,
      capacity: Number(data.capacity),
      year: Number(data.year),
      courierId: data.courierId ? Number(data.courierId) : null,
    };
    try {
      if (isNew) {
        await postData(endpoints.adminCars, car);
        setAlert({ message: "Az autó hozzáadva.", severity: "success" });
      } else {
        await putData(`${endpoints.adminCars}/${item.id}`, car);
        setAlert({ message: "Az autó adatai frissítve.", severity: "success" });
      }
      onSaved();
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        {isNew ? "Új autó" : "Autó módosítása"}
      </Typography>
      <Stack spacing={2}>
        <TextField label="Rendszám*" name="licensePlate" defaultValue={item.licensePlate} required fullWidth />
        <Stack direction="row" spacing={2}>
          <TextField label="Gyártó*" name="manufacturer" defaultValue={item.manufacturer} required fullWidth />
          <TextField label="Modell*" name="model" defaultValue={item.model} required fullWidth />
        </Stack>
        <Stack direction="row" spacing={2}>
          <TextField label="Évjárat*" name="year" type="number" defaultValue={item.year} required fullWidth />
          <TextField label="Kapacitás*" name="capacity" type="number" defaultValue={item.capacity} required fullWidth />
        </Stack>
        {couriers.length > 0 && (
          <TextField select label="Futár" name="courierId" defaultValue={item.courierId ?? ""} fullWidth>
            <MenuItem value="">Nincs</MenuItem>
            {couriers.map((courier) => (
              <MenuItem key={courier.id} value={courier.id}>
                {courier.fullName}
              </MenuItem>
            ))}
          </TextField>
        )}
        <Stack direction="row" spacing={2} sx={{ justifyContent: "flex-end" }}>
          <Button type="submit" variant="contained" startIcon={<Save />}>
            Mentés
          </Button>
          <Button color="inherit" variant="contained" startIcon={<Cancel />} onClick={onCancel}>
            Mégse
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export default AdminCarForm;
