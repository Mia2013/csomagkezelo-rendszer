import { Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import Save from "@mui/icons-material/Save";
import Cancel from "@mui/icons-material/Cancel";

import { endpoints, postData, putData } from "../../api/apiCalls";
import { USER_ROLE_LABELS } from "../../constants/constants";
import { useAuth } from "../../provider/AuthContext";

const AdminUserForm = ({ item, onSaved, onCancel }) => {
  const { setAlert } = useAuth();
  const isNew = !item.id;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (isNew) {
        await postData(endpoints.adminUsers, data);
        setAlert({ message: "A felhasználó létrehozva.", severity: "success" });
      } else {
        await putData(`${endpoints.adminUsers}/${item.id}`, data);
        setAlert({ message: "A felhasználó adatai frissítve.", severity: "success" });
      }
      onSaved();
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        {isNew ? "Új felhasználó" : "Felhasználó módosítása"}
      </Typography>
      <Stack spacing={2}>
        <Stack direction="row" spacing={2}>
          <TextField label="Vezetéknév*" name="lastName" defaultValue={item.lastName} required fullWidth />
          <TextField label="Keresztnév*" name="firstName" defaultValue={item.firstName} required fullWidth />
        </Stack>
        <TextField label="E-mail*" name="email" type="email" defaultValue={item.email} required fullWidth />
        <TextField label="Telefonszám" name="phoneNumber" defaultValue={item.phoneNumber} fullWidth />
        <TextField label="Cím*" name="address" defaultValue={item.address} required fullWidth />
        <TextField select label="Szerepkör" name="role" defaultValue={item.role ?? "Customer"} fullWidth>
          {Object.entries(USER_ROLE_LABELS).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label={isNew ? "Jelszó*" : "Új jelszó"}
          name="password"
          type="password"
          required={isNew}
          helperText={isNew ? "" : "Üresen hagyva a jelszó nem változik."}
          fullWidth
        />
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

export default AdminUserForm;
