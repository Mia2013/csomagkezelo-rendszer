import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Chip,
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
import MoveToInbox from "@mui/icons-material/MoveToInbox";

import { endpoints, getData, putData } from "../../api/apiCalls";
import { PACKAGE_STATUS_COLORS, PACKAGE_STATUS_LABELS } from "../../constants/constants";
import { useAuth } from "../../provider/AuthContext";

const WarehouseGetPackagesByStatus = ({ status,  onLoaded, onChanged, reloadKey }) => {
  const { setAlert } = useAuth();
  const [packages, setPackages] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const canReceive = status === "InTransitToWarehouse";
  const shownPage = Math.min(page, Math.max(0, Math.ceil(packages.length / rowsPerPage) - 1));

  const loadPackages = () =>
    getData(endpoints.warehousePackages, { status })
      .then((data) => {
        setPackages(data);
        onLoaded?.(data.length);
      })
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadPackages();
  }, [status, setAlert, reloadKey]);

  const receivePackage = async (item) => {
    try {
      await putData(`${endpoints.receivetowarehouse}/${item.id}`);
      setAlert({ message: `A(z) ${item.trackingNumber} csomag bevételezve.`, severity: "success" });
      onChanged?.();
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      {packages.length === 0 ? (
        <Alert severity="info">Nincs {PACKAGE_STATUS_LABELS[status].toLowerCase()} csomag.</Alert>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                <TableCell>Státusz</TableCell>
                <TableCell>Követési szám</TableCell>
                <TableCell>Futár</TableCell>
                <TableCell>Feladó címe</TableCell>
                <TableCell>Címzett címe</TableCell>
                <TableCell>Méret</TableCell>
                {canReceive && <TableCell>Művelet</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {packages.slice(shownPage * rowsPerPage, shownPage * rowsPerPage + rowsPerPage).map((item) => (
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
                  <TableCell>{item.courierName ?? "–"}</TableCell>
                  <TableCell>{item.senderAddress}</TableCell>
                  <TableCell>{item.recipientAddress}</TableCell>
                  <TableCell>{item.size}</TableCell>
                  {canReceive && (
                    <TableCell>
                      <Button
                        variant="contained"
                        size="small"
                        color="secondary"
                        startIcon={<MoveToInbox />}
                        onClick={() => receivePackage(item)}
                      >
                        Bevételezés
                      </Button>
                    </TableCell>
                  )}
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
    </Paper>
  );
};

export default WarehouseGetPackagesByStatus;
