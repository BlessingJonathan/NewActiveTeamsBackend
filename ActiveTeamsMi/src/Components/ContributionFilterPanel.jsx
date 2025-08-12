// src/components/ContributionFilterPanel.jsx
import React from "react";
import {
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Button,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

const ContributionFilterPanel = ({
  filters,
  onChange,
  onReset,
  onQuickSelect,
}) => {
  const accountTypes = ["Tithe", "Seed Offering", "Building Pledges", "Offerings"];
  const leaders = ["Ps Gavin", "Ps Vicky"];
  const quickOptions = [
    { label: "This Month", range: [dayjs().startOf("month"), dayjs()] },
    { label: "Last Week", range: [dayjs().subtract(7, "day"), dayjs()] },
  ];

  return (
    <Box display="flex" flexWrap="wrap" gap={2} alignItems="center" mb={2}>
      {/* Quick Filters */}
      {quickOptions.map((opt) => (
        <Button
          key={opt.label}
          variant="outlined"
          onClick={() => onQuickSelect(opt.range)}
        >
          {opt.label}
        </Button>
      ))}

      {/* Date Range */}
      <DatePicker
        label="Start Date"
        value={filters.startDate}
        onChange={(date) => onChange("startDate", date)}
      />
      <DatePicker
        label="End Date"
        value={filters.endDate}
        onChange={(date) => onChange("endDate", date)}
      />

      {/* Leader Dropdown */}
      <FormControl sx={{ minWidth: 140 }}>
        <InputLabel>Leader</InputLabel>
        <Select
          value={filters.leader || ""}
          label="Leader"
          onChange={(e) => onChange("leader", e.target.value)}
        >
          <MenuItem value="">All</MenuItem>
          {leaders.map((leader) => (
            <MenuItem key={leader} value={leader}>
              {leader}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Account Type Dropdown */}
      <FormControl sx={{ minWidth: 180 }}>
        <InputLabel>Account Type</InputLabel>
        <Select
          value={filters.accountType || ""}
          label="Account Type"
          onChange={(e) => onChange("accountType", e.target.value)}
        >
          <MenuItem value="">All</MenuItem>
          {accountTypes.map((type) => (
            <MenuItem key={type} value={type}>
              {type}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Search */}
      <TextField
        label="Search Contributor"
        value={filters.search || ""}
        onChange={(e) => onChange("search", e.target.value)}
      />

      <Button color="secondary" onClick={onReset}>
        Reset
      </Button>
    </Box>
  );
};

export default ContributionFilterPanel;
