import { useMemo } from "react";
import {
  AppBar,
  Avatar,
  Container,
  Box,
  Button,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { Link, useLocation } from "react-router";
import PersonIcon from "@mui/icons-material/Person";

import { useAuth } from "../provider/AuthContext";
import LogoutBtn from "./LogoutBtn";
import { allPages } from "../pages/pages";
import { ROLES } from "../constants/constants";

const Navigation = () => {
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const homePage = allPages.filter((q) => q.path === "/")[0];
  const canOpenProfile = user?.role === ROLES.CUSTOMER;

  const navPages = useMemo(() => {
    const currentRole = user?.role || ROLES.GUEST;
    return allPages.filter(
      (page) => page.showInNavbar && page.roles.includes(currentRole),
    );
  }, [user]);

  return (
    <AppBar
      position="sticky"
      elevation={2}
      sx={{
        backgroundColor: "rgba(245, 245, 245, 0.8)",
        backdropFilter: "blur(10px)",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar
          variant="dense"
          disableGutters
          sx={{
            justifyContent: "space-between",
            flexWrap: "wrap",
            py: 0.5,
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Button
              component={Link}
              to={homePage?.path || "/"}
              sx={{
                my: 0.5,
                color: "primary.main",
                fontWeight: 800,
              }}
            >
              Pannon Post
            </Button>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {isAuthenticated && (
              <Tooltip title={canOpenProfile ? "Profil" : ""}>
                <Box
                  component={canOpenProfile ? Link : "div"}
                  to={canOpenProfile ? "/profil" : undefined}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    textDecoration: "none",
                    cursor: canOpenProfile ? "pointer" : "default",
                  }}
                >
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      bgcolor: "primary.main",
                      fontSize: 16,
                    }}
                  >
                    <PersonIcon fontSize="small" />
                  </Avatar>
                  <Typography
                    variant="body2"
                    sx={{ color: "text.primary", fontWeight: 600 }}
                  >
                    {user?.firstName}
                  </Typography>
                </Box>
              </Tooltip>
            )}
            <LogoutBtn />
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {navPages.map((page) => (
              <Button
                key={page.name}
                component={Link}
                to={page.path}
                sx={{
                  my: 0.5,
                  color:
                    location.pathname === page.path
                      ? "primary.main"
                      : "text.primary",
                  fontWeight: location.pathname === page.path ? 800 : 500,
                }}
              >
                {page.name}
              </Button>
            ))}{" "}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navigation;
