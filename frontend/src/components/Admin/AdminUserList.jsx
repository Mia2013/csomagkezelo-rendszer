import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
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
  Typography,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import Edit from "@mui/icons-material/Edit";
import Delete from "@mui/icons-material/Delete";

import { deleteData, endpoints, getData } from "../../api/apiCalls";
import { USER_ROLE_LABELS } from "../../constants/constants";
import { useAuth } from "../../provider/AuthContext";
import AdminUserForm from "./AdminUserForm";

const AdminUserList = ({ onLoaded, reloadKey }) => {
  const { setAlert } = useAuth();
  const [users, setUsers] = useState([]);
  const [editedUser, setEditedUser] = useState(null);
  const [tab, setTab] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const shownUsers = tab ? users.filter((u) => u.role === tab) : users;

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
          <Tab key={value} label={`${label} (${users.filter((u) => u.role === value).length})`} value={value} />
        ))}
      </Tabs>
      {shownUsers.length === 0 ? (
        <Alert severity="info">Nincs ilyen szerepkörű felhasználó.</Alert>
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
                      <Chip size="small" variant="outlined" label={USER_ROLE_LABELS[item.role]} />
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
