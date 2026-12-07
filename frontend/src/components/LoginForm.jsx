import { useRef, useState } from "react";
import {
  Box,
  Button,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link } from "react-router";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Visibility from "@mui/icons-material/Visibility";
import LoginIcon from "@mui/icons-material/Login";
import Person from "@mui/icons-material/Person";

import { useAuth } from "../provider/AuthContext";
import ValidationCaption from "./ValidationCaption";

const LoginForm = () => {
  const { logIn } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const usernameRef = useRef();
  const passwordRef = useRef();

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const validateForm = (data) => {
    const errors = {};

    if (!data.username.trim())
      errors.username = "Felhasználónév megadása kötelező!";
    if (!data.password.trim()) errors.password = "Jelszó megadása kötelező!";

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = {
      username: usernameRef.current.value,
      password: passwordRef.current.value,
    };

    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});
    await logIn(formData.username, formData.password);
  };

  return (
    <Paper sx={{ p: 2.5, height: "100%" }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "center" }}>
        <Person color="primary" />
        <Typography variant="h6" component="h2">
          Belépés
        </Typography>
      </Stack>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}
        >
          <TextField
            fullWidth
            label="Felhasználónév*"
            type="text"
            autoComplete="username"
            inputRef={usernameRef}
            error={!!validationErrors.username}
            helperText={validationErrors.username}
          />

          <FormControl
            variant="outlined"
            fullWidth
            error={!!validationErrors.password}
          >
          <InputLabel htmlFor="login-password">Jelszó*</InputLabel>
            <OutlinedInput
              id="login-password"
              inputRef={passwordRef}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              label="Jelszó*"
              endAdornment={
                <InputAdornment position="end">
                  <IconButton onClick={handleClickShowPassword} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              }
            />
            {validationErrors.password && (
              <ValidationCaption message={validationErrors.password} />
            )}
          </FormControl>

          <Button
            type="submit"
            variant="contained"
            startIcon={<LoginIcon />}
          sx={{ py: 1, mt: 1 }}
          >
            Belépés
          </Button>

          <Typography variant="body2" align="center">
          Még nincs fiókod?{" "}
            <Link to="/register">Regisztrálj!</Link>
          </Typography>
        </Box>
      </Paper>
  );
};

export default LoginForm;
