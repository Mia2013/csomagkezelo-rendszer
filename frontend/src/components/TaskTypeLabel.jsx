import { Box } from "@mui/material";
import Unarchive from "@mui/icons-material/Unarchive";
import LocalShipping from "@mui/icons-material/LocalShipping";

import { TASK_TYPES } from "../constants/constants";

const TASK_ICONS = {
  Pickup: <Unarchive color="primary" fontSize="small" />,
  Delivery: <LocalShipping color="secondary" fontSize="small" />,
};

const TaskTypeLabel = ({ type }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
    {TASK_ICONS[type]}
    {TASK_TYPES[type]?.label ?? "–"}
  </Box>
);

export default TaskTypeLabel;
