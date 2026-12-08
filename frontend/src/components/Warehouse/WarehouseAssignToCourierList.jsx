import { useEffect, useState } from "react";
import {
  Alert,
  Button,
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
  Typography,
} from "@mui/material";
import LocalShipping from "@mui/icons-material/LocalShipping";

import { endpoints, getData } from "../../api/apiCalls";
import { useAuth } from "../../provider/AuthContext";
import AssignCourierForm from "./AssignCourierForm";
import dayjs from "../../utils/dayjs";

const WarehouseAssignToCourierList = ({ type, onLoaded, reloadKey }) => {
  const { setAlert } = useAuth();
  const [packages, setPackages] = useState([]);
  const [editedPackage, setEditedPackage] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const isPickup = type === "pickup";
  const shownPage = Math.min(page, Math.max(0, Math.ceil(packages.length / rowsPerPage) - 1));

  const loadPackages = () =>
    (isPickup
      ? getData(endpoints.unassignedPrebooked)
      : getData(endpoints.warehousePackages, { status: "AtWarehouse" }))
      .then((data) => {
        setPackages(data);
        onLoaded?.(data.length);
      })
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadPackages();
  }, [type, setAlert, reloadKey]);

  return (
    <Paper sx={{ p: 2 }}>
      {packages.length === 0 ? (
        <Alert severity="info">
          {isPickup ? "Nincs felvételre váró csomag." : "Nincs kiszállításra váró csomag."}
        </Alert>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                <TableCell>Követési szám</TableCell>
                <TableCell>{isPickup ? "Feladó" : "Címzett"}</TableCell>
                <TableCell>{isPickup ? "Feladó címe" : "Címzett címe"}</TableCell>
                <TableCell>Méret</TableCell>
                {isPickup && <TableCell>Felvétel</TableCell>}
                <TableCell>Művelet</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {packages.slice(shownPage * rowsPerPage, shownPage * rowsPerPage + rowsPerPage).map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.trackingNumber}</TableCell>
                  <TableCell>{isPickup ? item.senderName : item.recipientName}</TableCell>
                  <TableCell>{isPickup ? item.senderAddress : item.recipientAddress}</TableCell>
                  <TableCell>{item.size}</TableCell>
                  {isPickup && (
                    <TableCell>
                      {dayjs(item.pickupDate).format("YYYY. MM. DD.")} {item.pickupSlot}
                    </TableCell>
                  )}
                  <TableCell>
                    <Button
                      variant="contained"
                      size="small"
                      color="info"
                      startIcon={<LocalShipping />}
                      onClick={() => setEditedPackage(item)}
                    >
                      Futárnak kiosztás
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={packages.length}
            page={shownPage}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[10, 25, 50]}
            labelRowsPerPage="Sorok száma:"
            onPageChange={(e, value) => setPage(value)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
          />
        </TableContainer>
      )}
      <Dialog open={!!editedPackage} onClose={() => setEditedPackage(null)} maxWidth="sm" fullWidth>
        <DialogContent>
          {editedPackage && (
            <AssignCourierForm
              item={editedPackage}
              type={type}
              onSaved={() => {
                setEditedPackage(null);
                loadPackages();
              }}
              onCancel={() => setEditedPackage(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default WarehouseAssignToCourierList;
