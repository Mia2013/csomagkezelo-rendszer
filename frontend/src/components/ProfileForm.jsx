import { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Save from "@mui/icons-material/Save";
import Delete from "@mui/icons-material/Delete";
import Edit from "@mui/icons-material/Edit";
import Cancel from "@mui/icons-material/Cancel";
import Warning from "@mui/icons-material/Warning";
import Email from "@mui/icons-material/Email";
import Phone from "@mui/icons-material/Phone";
import Home from "@mui/icons-material/Home";

import { deleteData, endpoints, getData } from "../api/apiCalls";
import { useAuth } from "../provider/AuthContext";
import { ROLES } from "../constants/constants";

const InfoItem = ({ icon, label, value }) => (
  <Stack direction="row" spacing={2} sx={{ alignItems: "center", flex: 1 }}>
    <Avatar sx={{ bgcolor: "#e3f2fd", color: "primary.dark" }}>{icon}</Avatar>
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography sx={{ fontWeight: 600 }}>{value || "–"}</Typography>
    </Box>
  </Stack>
);

const ProfileForm = () => {
  const { user, updateUser, logOut, setAlert } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadProfile = () =>
    getData(`${endpoints.getUserById}/${user.userId}`)
      .then((data) => setProfile(data))
      .catch((error) =>
        setAlert({ message: error.message, severity: "error" }),
      );

  useEffect(() => {
    loadProfile();
  }, [setAlert]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const saved = await updateUser(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    if (saved) {
      loadProfile();
      setEditing(false);
    }
  };

  const deleteAccount = async () => {
    setConfirmDelete(false);
    try {
      await deleteData(`${endpoints.deleteUser}/${user.userId}`);
      logOut();
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  if (!profile) return null;

  if (!editing) {
    return (
      <>
        <Paper sx={{ p: 3 }}>
          <Stack
            direction="row"
            spacing={2}
            sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
          >
            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: "primary.main",
                  fontSize: 26,
                }}
              >
                {profile.lastName?.[0]}
                {profile.firstName?.[0]}
              </Avatar>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {profile.lastName} {profile.firstName}
                </Typography>
                <Typography color="text.secondary">{profile.email}</Typography>
              </Box>
            </Stack>
            {user.role === ROLES.CUSTOMER && (
              <Button
                size="small"
                startIcon={<Delete />}
                onClick={() => setConfirmDelete(true)}
                sx={{ color: "text.secondary" }}
              >
                Fiók törlése
              </Button>
            )}
          </Stack>

          <Divider sx={{ my: 3 }} />

          <Stack spacing={3}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3}>
              <InfoItem icon={<Email />} label="E-mail" value={profile.email} />
              <InfoItem
                icon={<Phone />}
                label="Telefonszám"
                value={profile.phoneNumber}
              />
            </Stack>
            <InfoItem icon={<Home />} label="Cím" value={profile.address} />
          </Stack>

          <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 3 }}>
            <Button
              variant="outlined"
              startIcon={<Edit />}
              onClick={() => setEditing(true)}
            >
              Szerkesztés
            </Button>
          </Stack>
        </Paper>

        <Dialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle
            sx={{
              bgcolor: "error.main",
              color: "error.contrastText",
              mb: 2,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Warning />
            Fiók törlése
          </DialogTitle>
          <DialogContent>
            <DialogContentText sx={{my: 3}}>
              Biztosan törlöd a fiókodat? Ezután nem tudsz bejelentkezni, és a
              művelet nem vonható vissza.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              color="error"
              variant="contained"
              startIcon={<Delete />}
              onClick={deleteAccount}
              sx={{mr: 1}}
            >
              Végleges törlés
            </Button>
            <Button
              color="inherit"
              variant="contained"
              startIcon={<Cancel />}
              onClick={() => setConfirmDelete(false)}
              autoFocus
            >
              Mégse
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  }

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Adatok szerkesztése
      </Typography>
      <Stack spacing={2}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Vezetéknév*"
            name="lastName"
            defaultValue={profile.lastName}
            required
            fullWidth
          />
          <TextField
            label="Keresztnév*"
            name="firstName"
            defaultValue={profile.firstName}
            required
            fullWidth
          />
        </Stack>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="E-mail*"
            name="email"
            type="email"
            defaultValue={profile.email}
            required
            fullWidth
          />
          <TextField
            label="Telefonszám"
            name="phoneNumber"
            defaultValue={profile.phoneNumber}
            fullWidth
          />
        </Stack>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Cím*"
            name="address"
            defaultValue={profile.address}
            required
            fullWidth
          />
          <TextField
            label="Új jelszó"
            name="password"
            type="password"
            helperText="Üresen hagyva a jelszó nem változik."
            fullWidth
          />
        </Stack>
        <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
          <Button type="submit" variant="contained" startIcon={<Save />}>
            Mentés
          </Button>
          <Button
            color="inherit"
            variant="contained"
            startIcon={<Cancel />}
            onClick={() => setEditing(false)}
          >
            Mégse
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default ProfileForm;
