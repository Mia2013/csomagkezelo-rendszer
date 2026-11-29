import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  Dialog,
  DialogContent,
  IconButton,
  InputAdornment,
  MenuItem,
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
import Search from "@mui/icons-material/Search";
import SwapHoriz from "@mui/icons-material/SwapHoriz";

import { endpoints, getData } from "../../api/apiCalls";
import { COURIER_TASK_STATUS } from "../../constants/constants";
import { useAuth } from "../../provider/AuthContext";
import dayjs from "../../utils/dayjs";
import TaskTypeLabel from "../TaskTypeLabel";
import AdminReassignForm from "./AdminReassignForm";

const AdminCourierTaskList = ({ onLoaded, reloadKey }) => {
  const { setAlert } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [couriers, setCouriers] = useState([]);
  const [courierId, setCourierId] = useState("");
  const [reassignedTask, setReassignedTask] = useState(null);
  const [tab, setTab] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const isSelectedCourier = (t) => !courierId || t.courierId === courierId;

  const text = search.trim().toLowerCase();
  const matchesSearch = (t) =>
    [t.trackingNumber, t.senderName, t.senderAddress, t.recipientName, t.recipientAddress]
      .join(" ")
      .toLowerCase()
      .includes(text);

  const courierTasks = tasks.filter(isSelectedCourier);
  const shownTasks = courierTasks
    .filter((t) => !tab || t.status === tab)
    .filter(matchesSearch);

  const loadTasks = () =>
    Promise.all([getData(endpoints.adminActiveCourierTasks), getData(endpoints.couriers)])
      .then(([taskData, courierData]) => {
        setTasks(taskData);
        setCouriers(courierData);
        onLoaded?.(taskData.length);
      })
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadTasks();
  }, [setAlert, reloadKey]);

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ mb: 4 }}>
        Futárfeladatok
      </Typography>
      <Box sx={{ display: "flex", gap: 2, mb: 2, flexWrap: "wrap" }}>
        <TextField
          select
          label="Futár"
          size="small"
          value={courierId}
          onChange={(e) => {
            setCourierId(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 240 }}
        >
          <MenuItem value="">Összes futár ({tasks.length})</MenuItem>
          {couriers.map((courier) => (
            <MenuItem key={courier.id} value={courier.id}>
              {courier.fullName} ({tasks.filter((t) => t.courierId === courier.id).length})
            </MenuItem>
          ))}
        </TextField>
        <TextField
          placeholder="Keresés követési szám, név vagy cím alapján"
          size="small"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          sx={{ flexGrow: 1, minWidth: 240 }}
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
        <Tab label={`Összes (${courierTasks.length})`} value="" />
        {Object.entries(COURIER_TASK_STATUS).map(([value, status]) => (
          <Tab
            key={value}
            label={`${status.label} (${courierTasks.filter((t) => t.status === value).length})`}
            value={value}
          />
        ))}
      </Tabs>
      {shownTasks.length === 0 ? (
        <Alert severity="info">Nincs a szűrésnek megfelelő futárfeladat.</Alert>
      ) : (
        <>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                  <TableCell>Futár</TableCell>
                  <TableCell>Típus</TableCell>
                  <TableCell>Státusz</TableCell>
                  <TableCell>Követési szám</TableCell>
                  <TableCell>Név</TableCell>
                  <TableCell>Cím</TableCell>
                  <TableCell>Időpont</TableCell>
                  <TableCell>Művelet</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {shownTasks.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => {
                  const isPickup = item.taskType === "Pickup";
                  return (
                    <TableRow key={item.id}>
                      <TableCell>{item.courierName}</TableCell>
                      <TableCell>
                        <TaskTypeLabel type={item.taskType} />
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          variant="outlined"
                          label={COURIER_TASK_STATUS[item.status]?.label}
                          color={COURIER_TASK_STATUS[item.status]?.color}
                        />
                      </TableCell>
                      <TableCell>{item.trackingNumber}</TableCell>
                      <TableCell>{isPickup ? item.senderName : item.recipientName}</TableCell>
                      <TableCell>{isPickup ? item.senderAddress : item.recipientAddress}</TableCell>
                      <TableCell>
                        {dayjs(item.pickupDate).format("YYYY. MM. DD.")}
                        <Typography variant="body2" color="text.secondary">
                          {item.pickupSlot ?? "–"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {item.status !== "Failed" && (
                          <Tooltip title="Átrendelés másik futárhoz">
                            <IconButton onClick={() => setReassignedTask(item)} aria-label="Feladat átrendelése">
                              <SwapHoriz color="secondary" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={shownTasks.length}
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
      <Dialog open={!!reassignedTask} onClose={() => setReassignedTask(null)} maxWidth="sm" fullWidth>
        <DialogContent>
          {reassignedTask && (
            <AdminReassignForm
              item={{ id: reassignedTask.packageId, trackingNumber: reassignedTask.trackingNumber }}
              onSaved={() => {
                setReassignedTask(null);
                loadTasks();
              }}
              onCancel={() => setReassignedTask(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default AdminCourierTaskList;
