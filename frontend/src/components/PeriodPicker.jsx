import { Box, IconButton, Tab, Tabs, TextField, Typography } from "@mui/material";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";

import dayjs from "../utils/dayjs";
import { getNextPeriodStart, getPeriodLabel, getPeriodStart } from "../utils/period";

const PeriodPicker = ({ period, start, onChange }) => {
  const isCurrentPeriod = !start.isBefore(getPeriodStart(dayjs(), period));

  const changeTab = (newPeriod) => {
    const date = isCurrentPeriod ? dayjs() : start;
    onChange(newPeriod, getPeriodStart(date, newPeriod));
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 3 }}>
      <Tabs value={period} onChange={(e, value) => changeTab(value)}>
        <Tab label="Napi" value="daily" />
        <Tab label="Heti" value="weekly" />
        <Tab label="Havi" value="monthly" />
        <Tab label="Éves" value="yearly" />
      </Tabs>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, ml: "auto" }}>
        <IconButton onClick={() => onChange(period, getNextPeriodStart(start, period, -1))} aria-label="Előző">
          <ChevronLeft />
        </IconButton>
        <Typography sx={{ minWidth: 190, textAlign: "center", fontWeight: 500 }}>
          {getPeriodLabel(start, period)}
        </Typography>
        <IconButton
          disabled={isCurrentPeriod}
          onClick={() => onChange(period, getNextPeriodStart(start, period, 1))}
          aria-label="Következő"
        >
          <ChevronRight />
        </IconButton>
        {period === "daily" && (
          <TextField
            type="date"
            size="small"
            value={start.format("YYYY-MM-DD")}
            onChange={(e) => e.target.value && onChange(period, getPeriodStart(e.target.value, period))}
            slotProps={{ htmlInput: { max: dayjs().format("YYYY-MM-DD") } }}
          />
        )}
      </Box>
    </Box>
  );
};

export default PeriodPicker;
