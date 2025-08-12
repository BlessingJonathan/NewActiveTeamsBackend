// src/components/BatchSummaryGrid.jsx
import React from "react";
import {
  Box,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

const BatchSummaryGrid = ({
  data = [],
  onView,
  onEdit,
  onDelete,
  onAdd,
}) => {
  const columns = [
    { field: "designation", headerName: "Designation", width: 130 },
    { field: "period", headerName: "Period ID", width: 120 },
    { field: "batchId", headerName: "Batch ID", width: 150 },
    { field: "serviceDate", headerName: "Date", width: 120 },
    { field: "totalAmount", headerName: "Batch Total", width: 130 },
    { field: "allocated", headerName: "Allocated Total", width: 140 },
    { field: "unallocated", headerName: "Unallocated Total", width: 140 },
    {
      field: "createdBy",
      headerName: "Created By",
      width: 130,
      valueGetter: (params) => params.row.createdBy.name,
    },
    {
      field: "processed",
      headerName: "Processed",
      width: 120,
      renderCell: (params) => (
        <RadioGroup row value={params.value}>
          <FormControlLabel value={true} control={<Radio color="success" />} label="Yes" />
          <FormControlLabel value={false} control={<Radio color="error" />} label="No" />
        </RadioGroup>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 300,
      renderCell: (params) => (
        <>
          <Button size="small" onClick={() => onView(params.row)}>View</Button>
          <Button size="small" onClick={() => onEdit(params.row)}>Edit</Button>
          <Button size="small" color="error" onClick={() => onDelete(params.row)}>Delete</Button>
          <Button size="small" variant="contained" onClick={() => onAdd(params.row.batchId)}>Add</Button>
        </>
      ),
    },
  ];

  return (
    <Box>
      <DataGrid
        autoHeight
        rows={data.map((row, idx) => ({ id: idx, ...row }))}
        columns={columns}
        pageSize={10}
        rowsPerPageOptions={[10, 20]}
      />
    </Box>
  );
};

export default BatchSummaryGrid;
