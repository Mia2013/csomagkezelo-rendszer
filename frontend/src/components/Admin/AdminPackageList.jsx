import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  Dialog,
  DialogContent,
  IconButton,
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
  Tooltip,
  Typography,
} from "@mui/material";
import Edit from "@mui/icons-material/Edit";
import Delete from "@mui/icons-material/Delete";
import LocalShipping from "@mui/icons-material/LocalShipping";
import Search from "@mui/icons-material/Search";

import { deleteData, endpoints, getData } from "../../api/apiCalls";
import { PACKAGE_STATUS_COLORS, PACKAGE_STATUS_LABELS, formatPrice } from "../../constants/constants";
import { useAuth } from "../../provider/AuthContext";
import AdminPackageForm from "./AdminPackageForm";
import AdminReassignForm from "./AdminReassignForm";
import AssignCourierForm from "../Warehouse/AssignCourierForm";

const ASSIGN_TYPES = { PreBooked: "pickup", AtWarehouse: "delivery" };
const REASSIGNABLE_STATUSES = ["AssignedForPickup", "InTransitToWarehouse", "AssignedForDelivery", "OutForDelivery"];

const AdminPackageList = ({ onLoaded, reloadKey }) => {
  const { setAlert } = useAuth();
  const [packages, setPackages] = useState([]);
  const [editedPackage, setEditedPackage] = useState(null);
  const [courierPackage, setCourierPackage] = useState(null);
  const [tab, setTab] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const text = search.trim().toLowerCase();
  const shownPackages = packages
    .filter((p) => !tab || p.currentStatus === tab)
    .filter((p) =>
      [
        p.trackingNumber,
        p.senderName,
        p.senderAddress,
        p.senderPhoneNumber,
        p.recipientName,
        p.recipientAddress,
        p.recipientPhoneNumber,
        p.recipientEmail,
        p.courierName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(text)
    );

  const loadPackages = () =>
    getData(endpoints.adminPackages)
      .then((data) => {
        setPackages(data);
        onLoaded?.(data.length);
      })
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadPackages();
  }, [setAlert, reloadKey]);

  const deletePackage = async (item) => {
    if (!window.confirm(`Biztosan törlöd a(z) ${item.trackingNumber} csomagot?`)) return;
    try {
      await deleteData(`${endpoints.adminPackages}/${item.id}`);
      setAlert({ message: `A(z) ${item.trackingNumber} csomag törölve.`, severity: "success" });
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
    loadPackages();
  };

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ mb: 4 }}>
        Csomagok
      </Typography>
      <TextField
        placeholder="Keresés követési szám, név, cím, telefon vagy futár alapján"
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
        <Tab label={`Összes (${packages.length})`} value="" />
        {Object.entries(PACKAGE_STATUS_LABELS).map(([value, label]) => (
          <Tab key={value} label={`${label} (${packages.filter((p) => p.currentStatus === value).length})`} value={value} />
        ))}
      </Tabs>
      {shownPackages.length === 0 ? (
        <Alert severity="info">Nincs a szűrésnek megfelelő csomag.</Alert>
      ) : (
        <>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                  <TableCell>Státusz</TableCell>
                  <TableCell>Követési szám</TableCell>
                  <TableCell>Feladó</TableCell>
                  <TableCell>Címzett</TableCell>
                  <TableCell>Méret</TableCell>
                  <TableCell>Díj</TableCell>
                  <TableCell>Futár</TableCell>
                  <TableCell>Művelet</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {shownPackages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Chip
                        size="small"
                        variant="outlined"
                        label={PACKAGE_STATUS_LABELS[item.currentStatus]}
                        color={PACKAGE_STATUS_COLORS[item.currentStatus]}
                      />
                    </TableCell>
                    <TableCell>{item.trackingNumber}</TableCell>
                    <TableCell>
                      {item.senderName}
                      <Typography variant="body2" color="text.secondary">{item.senderAddress}</Typography>
                    </TableCell>
                    <TableCell>
                      {item.recipientName}
                      <Typography variant="body2" color="text.secondary">{item.recipientAddress}</Typography>
                    </TableCell>
                    <TableCell>{item.size}</TableCell>
                    <TableCell>{formatPrice(item.price)}</TableCell>
                    <TableCell>{item.courierName ?? "–"}</TableCell>
                    <TableCell>
                      <Box sx={{ display: "flex", gap: 3 }}>
                        <Tooltip title="Szerkesztés">
                          <IconButton onClick={() => setEditedPackage(item)} aria-label="Csomag szerkesztése" variant="filled">
                            <Edit color="info" />
                          </IconButton>
                        </Tooltip>
                        {ASSIGN_TYPES[item.currentStatus] ? (
                          <Tooltip title={ASSIGN_TYPES[item.currentStatus] === "pickup" ? "Felvétel kiosztása" : "Kiszállítás kiosztása"}>
                            <IconButton onClick={() => setCourierPackage(item)}>
                              <LocalShipping color="secondary" />
                            </IconButton>
                          </Tooltip>
                        ) : (
                          REASSIGNABLE_STATUSES.includes(item.currentStatus) && (
                            <Tooltip title="Átrendelés másik futárhoz">
                              <IconButton onClick={() => setCourierPackage(item)} aria-label="Csomag átrendelése">
                                <LocalShipping color="secondary" />
                              </IconButton>
                            </Tooltip>
                          )
                        )}
                        <Tooltip title="Törlés">
                          <IconButton onClick={() => deletePackage(item)} aria-label="Csomag törlése">
                            <Delete color="error" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={shownPackages.length}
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
      <Dialog open={!!editedPackage} onClose={() => setEditedPackage(null)} maxWidth="md" fullWidth>
        <DialogContent>
          {editedPackage && (
            <AdminPackageForm
              item={editedPackage}
              onSaved={() => {
                setEditedPackage(null);
                loadPackages();
              }}
              onCancel={() => setEditedPackage(null)}
            />
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={!!courierPackage} onClose={() => setCourierPackage(null)} maxWidth="sm" fullWidth>
        <DialogContent>
          {courierPackage &&
            (ASSIGN_TYPES[courierPackage.currentStatus] ? (
              <AssignCourierForm
                item={courierPackage}
                type={ASSIGN_TYPES[courierPackage.currentStatus]}
                onSaved={() => {
                  setCourierPackage(null);
                  loadPackages();
                }}
                onCancel={() => setCourierPackage(null)}
              />
            ) : (
              <AdminReassignForm
                item={courierPackage}
                onSaved={() => {
                  setCourierPackage(null);
                  loadPackages();
                }}
                onCancel={() => setCourierPackage(null)}
              />
            ))}
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default AdminPackageList;
