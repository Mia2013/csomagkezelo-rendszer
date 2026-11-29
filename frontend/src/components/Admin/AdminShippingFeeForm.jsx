import { Box, Button, Stack, TextField, Typography } from "@mui/material";
import Save from "@mui/icons-material/Save";
import Cancel from "@mui/icons-material/Cancel";

import { endpoints, putData } from "../../api/apiCalls";
import { useAuth } from "../../provider/AuthContext";

const AdminShippingFeeForm = ({ item, onSaved, onCancel }) => {
  const { setAlert } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await putData(`${endpoints.adminShippingFees}/${item.id}`, {
        maxSize: data.maxSize,
        registeredPrice: Number(data.registeredPrice),
        unregisteredPrice: Number(data.unregisteredPrice),
        capacityUnit: Number(data.capacityUnit),
      });
      setAlert({ message: `A(z) ${item.type} méret díja frissítve.`, severity: "success" });
      onSaved();
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        {item.type} méret díjának módosítása
      </Typography>
      <Stack spacing={2}>
        <TextField label="Max. méret" name="maxSize" defaultValue={item.maxSize} fullWidth />
        <Stack direction="row" spacing={2}>
          <TextField label="Regisztrált ár*" name="registeredPrice" type="number" defaultValue={item.registeredPrice} required fullWidth />
          <TextField label="Nem regisztrált ár*" name="unregisteredPrice" type="number" defaultValue={item.unregisteredPrice} required fullWidth />
        </Stack>
        <TextField label="Kapacitásegység*" name="capacityUnit" type="number" defaultValue={item.capacityUnit} required fullWidth />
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

export default AdminShippingFeeForm;
