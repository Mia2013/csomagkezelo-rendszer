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
  TableRow,
  Typography,
} from "@mui/material";
import Edit from "@mui/icons-material/Edit";

import { endpoints, getData } from "../../api/apiCalls";
import { useAuth } from "../../provider/AuthContext";
import AdminShippingFeeForm from "./AdminShippingFeeForm";

const AdminShippingFeeList = ({ onLoaded, reloadKey }) => {
  const { setAlert } = useAuth();
  const [shippingFees, setShippingFees] = useState([]);
  const [editedFee, setEditedFee] = useState(null);

  const loadShippingFees = () =>
    getData(endpoints.adminShippingFees)
      .then((data) => {
        setShippingFees(data);
        onLoaded?.(data.length);
      })
      .catch((error) => setAlert({ message: error.message, severity: "error" }));

  useEffect(() => {
    loadShippingFees();
  }, [setAlert, reloadKey]);

  return (
    <Paper sx={{ p: 4 }}>
      <Typography variant="h5" sx={{ mb: 4 }}>
        Szállítási díjak
      </Typography>
      {shippingFees.length === 0 ? (
        <Alert severity="info">Nincs szállítási díj megadva.</Alert>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                <TableCell>Méret</TableCell>
                <TableCell>Max. méret</TableCell>
                <TableCell>Regisztrált ár</TableCell>
                <TableCell>Nem regisztrált ár</TableCell>
                <TableCell>Kapacitásegység</TableCell>
                <TableCell>Művelet</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {shippingFees.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.type}</TableCell>
                  <TableCell>{item.maxSize}</TableCell>
                  <TableCell>{item.registeredPrice} Ft</TableCell>
                  <TableCell>{item.unregisteredPrice} Ft</TableCell>
                  <TableCell>{item.capacityUnit}</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      size="small"
                      color="info"
                      startIcon={<Edit />}
                      onClick={() => setEditedFee(item)}
                    >
                      Szerkesztés
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Dialog open={!!editedFee} onClose={() => setEditedFee(null)} maxWidth="sm" fullWidth>
        <DialogContent>
          {editedFee && (
            <AdminShippingFeeForm
              item={editedFee}
              onSaved={() => {
                setEditedFee(null);
                loadShippingFees();
              }}
              onCancel={() => setEditedFee(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Paper>
  );
};

export default AdminShippingFeeList;
