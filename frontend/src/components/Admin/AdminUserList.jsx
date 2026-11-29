import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import Edit from "@mui/icons-material/Edit";
import Delete from "@mui/icons-material/Delete";
import DirectionsCar from "@mui/icons-material/DirectionsCar";
import Person from "@mui/icons-material/Person";
import Home from "@mui/icons-material/Home";
import ManageAccounts from "@mui/icons-material/ManageAccounts";
import Search from "@mui/icons-material/Search";

import { deleteData, endpoints, getData } from "../../api/apiCalls";
import { USER_ROLE_LABELS } from "../../constants/constants";
import { useAuth } from "../../provider/AuthContext";
import AdminUserForm from "./AdminUserForm";

const ROLE_ICONS = {
  Customer: <Person color="success" fontSize="small" />,
  Courier: <DirectionsCar color="primary" fontSize="small" />,
  WarehouseOperator: <Home color="warning" fontSize="small" />,
  Admin: <ManageAccounts color="error" fontSize="small" />,
};

const AdminUserList = ({ onLoaded, reloadKey }) => {
  const { setAlert } = useAuth();
  const [users, setUsers] = useState([]);
  const [editedUser, setEditedUser] = useState(null);
  const [tab, setTab] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const text = search.trim().toLowerCase();
  const shownUsers = users
    .filter((u) => !tab || u.role === tab)
    .filter((u) =>
      `${u.lastName} ${u.firstName} ${u.email} ${u.phoneNumber ?? ""}`.toLowerCase().includes(text)
    );

  const loadUsers = () =>
    getData(endpoints.adminUsers)
      .then((data) => {
        setUsers(data);
        onLoaded?.(data.length);
      })
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadUsers();
  }, [setAlert, reloadKey]);

  const deleteUser = async (item) => {
    if (!window.confirm(`Biztosan törlöd ${item.lastName} ${item.firstName} felhasználót?`)) return;
    try {
      await deleteData(`${endpoints.adminUsers}/${item.id}`);
      setAlert({ message: "A felhasználó törölve.", severity: "success" });
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
    loadUsers();
  };

  return (
    <Paper sx={{ p: 4 }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>
          Felhasználók
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setEditedUser({})}>
          Új felhasználó
        </Button>
      </Box>
      <TextField
        placeholder="Keresés név, e-mail vagy telefonszám alapján"
        size="small"
        fullWidth
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(0);
        }}
        sx={{ mb: 2 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          },
        }}
      />
      <Tabs
        value={tab}
        onChange={(e, value) => {
          setTab(value);
          setPage(0);
        }}
        variant="scrollable"
        sx={{ mb: 2 }}
      >
        <Tab label={`Összes (${users.length})`} value="" />
        {Object.entries(USER_ROLE_LABELS).map(([value, label]) => (
          <Tab
            key={value}
            icon={ROLE_ICONS[value]}
            iconPosition="start"
            sx={{ minHeight: 48 }}
            label={`${label} (${users.filter((u) => u.role === value).length})`}
            value={value}
          />
        ))}
      </Tabs>
      {shownUsers.length === 0 ? (
        <Alert severity="info">Nincs a szűrésnek megfelelő felhasználó.</Alert>
      ) : (
        <>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                  <TableCell>Név</TableCell>
                  <TableCell>E-mail</TableCell>
                  <TableCell>Telefon</TableCell>
                  <TableCell>Cím</TableCell>
                  <TableCell>Szerepkör</TableCell>
                  <TableCell>Művelet</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {shownUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.lastName} {item.firstName}</TableCell>
                    <TableCell>{item.email}</TableCell>
                    <TableCell>{item.phoneNumber ?? "–"}</TableCell>
                    <TableCell>{item.address}</TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {ROLE_ICONS[item.role]}
                        {USER_ROLE_LABELS[item.role]}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 1 }}>
                        <Button
                          variant="contained"
                          size="small"
                          color="info"
                          startIcon={<Edit />}
                          onClick={() => setEditedUser(item)}
                        >
                          Szerkesztés
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          color="error"
                          startIcon={<Delete />}
                          onClick={() => deleteUser(item)}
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
          <TablePagination
            component="div"
            count={shownUsers.length}
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[10, 25, 50]}
            labelRowsPerPage="Sorok száma:"
            onPageChange={(e, value) => setPage(value)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
          />
        </>
      )}
      <Dialog open={!!editedUser} onClose={() => setEditedUser(null)} maxWidth="sm" fullWidth>
        <DialogContent>
          {editedUser && (
            <AdminUserForm
              item={editedUser}
              onSaved={() => {
                setEditedUser(null);
                loadUsers();
              }}
              onCancel={() => setEditedUser(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default AdminUserList;
