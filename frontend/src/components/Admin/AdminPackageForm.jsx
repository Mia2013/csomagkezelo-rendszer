import { Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import Save from "@mui/icons-material/Save";
import Cancel from "@mui/icons-material/Cancel";

import { endpoints, putData } from "../../api/apiCalls";
import { PACKAGE_STATUS_LABELS } from "../../constants/constants";
import { useAuth } from "../../provider/AuthContext";
import dayjs from "../../utils/dayjs";

const AdminPackageForm = ({ item, onSaved, onCancel }) => {
  const { setAlert } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await putData(`${endpoints.adminPackages}/${item.id}`, {
        ...data,
        value: Number(data.value),
        weight: Number(data.weight),
        senderId: item.senderId,
        recipientId: item.recipientId,
        courierId: item.courierId,
      });
      setAlert({ message: `A(z) ${item.trackingNumber} csomag adatai frissítve.`, severity: "success" });
      onSaved();
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontStyle: "italic", display: "inline" }}>{item.trackingNumber}</Typography> csomag módosítása
      </Typography>
      <Stack spacing={2}>
        <Stack direction="row" spacing={2}>
          <TextField label="Feladó neve*" name="senderName" defaultValue={item.senderName} required fullWidth />
          <TextField label="Feladó telefonszáma" name="senderPhoneNumber" defaultValue={item.senderPhoneNumber} fullWidth />
        </Stack>
        <TextField label="Feladó címe*" name="senderAddress" defaultValue={item.senderAddress} required fullWidth />
        <Stack direction="row" spacing={2}>
          <TextField label="Címzett neve*" name="recipientName" defaultValue={item.recipientName} required fullWidth />
          <TextField label="Címzett telefonszáma" name="recipientPhoneNumber" defaultValue={item.recipientPhoneNumber} fullWidth />
        </Stack>
        <Stack direction="row" spacing={2}>
          <TextField label="Címzett címe*" name="recipientAddress" defaultValue={item.recipientAddress} required fullWidth />
          <TextField label="Címzett e-mail" name="recipientEmail" type="email" defaultValue={item.recipientEmail} fullWidth />
        </Stack>
        <Stack direction="row" spacing={2}>
          <TextField select label="Méret" name="size" defaultValue={item.size} fullWidth>
            <MenuItem value="S">S</MenuItem>
            <MenuItem value="M">M</MenuItem>
            <MenuItem value="L">L</MenuItem>
          </TextField>
          <TextField label="Súly*" name="weight" type="number" defaultValue={item.weight} required fullWidth />
          <TextField label="Érték*" name="value" type="number" defaultValue={item.value} required fullWidth />
        </Stack>
        <Stack direction="row" spacing={2}>
          <TextField
            label="Felvétel napja*"
            name="pickupDate"
            type="date"
            defaultValue={dayjs(item.pickupDate).format("YYYY-MM-DD")}
            required
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField select label="Idősáv" name="pickupSlot" defaultValue={item.pickupSlot} fullWidth>
            <MenuItem value="09:00-12:00">09:00-12:00</MenuItem>
            <MenuItem value="12:00-16:00">12:00-16:00</MenuItem>
          </TextField>
        </Stack>
        <TextField select label="Státusz" name="currentStatus" defaultValue={item.currentStatus} fullWidth>
          {Object.entries(PACKAGE_STATUS_LABELS).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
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

export default AdminPackageForm;
