import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";

import { endpoints, getData } from "../../api/apiCalls";
import { useAuth } from "../../provider/AuthContext";
import { TASK_RESULTS } from "../../constants/constants";
import TaskTypeLabel from "../TaskTypeLabel";
import PeriodPicker from "../PeriodPicker";
import dayjs from "../../utils/dayjs";
import { getNextPeriodStart, getPeriodStart } from "../../utils/period";

const CourierHistory = ({ onLoaded, reloadKey }) => {
  const { user, setAlert } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [period, setPeriod] = useState("weekly");
  const [periodStart, setPeriodStart] = useState(getPeriodStart(dayjs(), "weekly"));
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadHistory = async () => {
    try {
      const data = await getData(`${endpoints.history}/${user.userId}`, { intervall: "all" });
      setTasks(data.tasks);
      const weekStart = getPeriodStart(dayjs(), "weekly");
      onLoaded?.(data.tasks.filter((task) => !dayjs(task.assignmentTime).isBefore(weekStart)).length);
    } catch (error) {
      setAlert({ message: error.message, severity: "error" });
    }
  };

  useEffect(() => {
    loadHistory();
  }, [setAlert, reloadKey]);

  const changePeriod = (newPeriod, newStart) => {
    setPeriod(newPeriod);
    setPeriodStart(newStart);
    setPage(0);
  };

  const nextPeriodStart = getNextPeriodStart(periodStart, period, 1);

  const periodTasks = tasks.filter((task) => {
    const time = dayjs(task.assignmentTime);
    return !time.isBefore(periodStart) && time.isBefore(nextPeriodStart);
  });

  const workDays = periodTasks.map((task) => dayjs(task.assignmentTime).format("YYYY-MM-DD"));
  const failedCount = periodTasks.filter((task) => task.taskStatus === "Failed").length;

  const getResult = (task) => TASK_RESULTS[task.taskType + task.taskStatus] ?? { label: "Ismeretlen", color: "default" };

  return (
    <Paper sx={{ p: 4 }}>
      <PeriodPicker period={period} start={periodStart} onChange={changePeriod} />

      <Box sx={{ display: "flex", gap: 1, mb: 3 }}>
        <Chip label={`Lezárt feladat: ${periodTasks.length}`} color="primary" />
        {failedCount > 0 && <Chip label={`Sikertelen: ${failedCount}`} color="error" variant="outlined" />}
      </Box>

      {periodTasks.length === 0 ? (
        <Alert severity="info">Ebben az időszakban nincs lezárt feladatod.</Alert>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#e3f2fd" }}>
                <TableCell>Feladat</TableCell>
                <TableCell>Eredmény</TableCell>
                <TableCell>Követési szám</TableCell>
                <TableCell>Dátum</TableCell>
                <TableCell>Feladó címe</TableCell>
                <TableCell>Címzett címe</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {periodTasks.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((task) => (
                <TableRow key={task.taskId}>
                  <TableCell>
                    <TaskTypeLabel type={task.taskType} />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={getResult(task).label} color={getResult(task).color} />
                  </TableCell>
                  <TableCell>{task.trackingNumber}</TableCell>
                  <TableCell>{dayjs(task.assignmentTime).format("YYYY. MM. DD. HH:mm")}</TableCell>
                  <TableCell>{task.senderAddress}</TableCell>
                  <TableCell>{task.recipientAddress}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={periodTasks.length}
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
        </TableContainer>
      )}
    </Paper>
  );
};

export default CourierHistory;
