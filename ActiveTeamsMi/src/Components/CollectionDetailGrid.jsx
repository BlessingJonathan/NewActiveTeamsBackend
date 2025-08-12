// src/components/CollectionDetailGrid.jsx
import React from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import { Button } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

export default function CollectionDetailGrid({
  contributions,
  onDelete,
  isAdmin,
}) {
  const columns = [
    { field: "id", headerName: "ID", width: 120 },
    { field: "type", headerName: "Type", width: 150 },
    {
      field: "amount",
      headerName: "Amount",
      type: "number",
      width: 120,
      valueFormatter: ({ value }) =>
        value?.toLocaleString(undefined, { style: "currency", currency: "USD" }),
    },
    {
      field: "date",
      headerName: "Date",
      width: 140,
      valueGetter: ({ value }) => new Date(value),
      valueFormatter: ({ value }) =>
        value?.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }),
    },
    ...(isAdmin
      ? [
          {
            field: "actions",
            headerName: "Actions",
            width: 120,
            sortable: false,
            renderCell: (params) => (
              <Button
                color="error"
                size="small"
                startIcon={<DeleteIcon />}
                onClick={() => onDelete(params.row.id)}
              >
                Delete
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <div style={{ height: 500, width: "100%" }}>
      <DataGrid
        rows={contributions}
        columns={columns}
        components={{ Toolbar: GridToolbar }}
        disableSelectionOnClick
        pageSize={10}
        rowsPerPageOptions={[10, 25, 50]}
      />
    </div>
  );
}
// This component renders a data grid for displaying contributions in a collection.
// It includes columns for ID, type, amount, date, and actions (if the user is an admin).
// The amount is formatted as currency and the date is formatted for readability.