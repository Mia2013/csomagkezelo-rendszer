import { useEffect, useState } from "react";
import { Alert, Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import Save from "@mui/icons-material/Save";
import Cancel from "@mui/icons-material/Cancel";

import { endpoints, getData, putData } from "../../api/apiCalls";
import { useAuth } from "../../provider/AuthContext";

const AdminReassignForm = ({ item, onSaved, onCancel }) => {
  const { setAlert } = useAuth();
  const [couriers, setCouriers] = useState([]);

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
    try {
      await putData(`${endpoints.adminReassign}/${item.id}`, { courierId: Number(data.courierId) });
      setAlert({ message: `A(z) ${item.trackingNumber} csomag átrendelve.`, severity: "success" });
      onSaved();
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        <Box component="span" sx={{ fontStyle: "italic" }}>{item.trackingNumber}</Box> átrendelése másik futárhoz
      </Typography>
      <Stack spacing={2}>
        {couriers.length === 0 ? (
          <Alert severity="info">Nincs futár a rendszerben.</Alert>
        ) : (
          <TextField select label="Új futár*" name="courierId" defaultValue="" required fullWidth>
            {couriers.map((courier) => (
              <MenuItem key={courier.id} value={courier.id} disabled={courier.fullName === item.courierName}>
                {courier.fullName}
              </MenuItem>
            ))}
          </TextField>
        )}
        <Stack direction="row" spacing={2} sx={{ justifyContent: "flex-end" }}>
          <Button type="submit" variant="contained" startIcon={<Save />} disabled={couriers.length === 0}>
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

export default AdminReassignForm;
