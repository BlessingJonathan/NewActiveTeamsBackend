import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Grid,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Snackbar,
  Alert
} from "@mui/material";
import { useParams } from "react-router-dom";
import * as XLSX from "xlsx";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import DeleteIcon from '@mui/icons-material/Delete';
import dayjs from "dayjs";
import CollectionDetailGrid from "../Components/CollectionDetailGrid";

const CollectionDetailPage = () => {
  const { batchId } = useParams();
const [batch, setBatch] = useState(null);
  const [userRole, setUserRole] = useState("user"); // could be "admin", "user", etc.
  const isAdmin = userRole === "admin";

  const [searchQuery, setSearchQuery] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openUndo, setOpenUndo] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [lastDeleted, setLastDeleted] = useState(null);
  const [editIndex, setEditIndex] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    date: dayjs(),
    amount: "",
    method: "",
    account: "",
    description: "",
  });

  const [contributions, setContributions] = useState([
    {
      id: 1,
      name: "John Doe",
      date: "2025-08-03",
      amount: 500,
      method: "Cash",
      account: "Tithe",
      description: "August tithe",
    },
    {
      id: 2,
      name: "Jane Smith",
      date: "2025-08-03",
      amount: 300,
      method: "Card",
      account: "Offering",
      description: "Sunday offering",
    },
  ]);

  useEffect(() => {
    // simulate auth fetch
    const roleFromAuth = "admin"; // replace with actual logic from context or API
    setUserRole(roleFromAuth);
  }, []);


  const handleDeleteConfirmed = async () => {
    // Call backend DELETE/PATCH to remove contribution from batch
    await fetch(`http://localhost:5000/financial-reports/batches/${batchId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remove: [deleteTarget] }),
    });

    setBatch((prev) => ({
      ...prev,
      contributions: prev.contributions.filter((c) => c.id !== deleteTarget),
    }));

    setDeleteTarget(null);
  };

  if (!batch) return <p>Loading...</p>;
  const filteredContributions = contributions.filter((c) => {
    return (
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.account.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const totalAllocated = filteredContributions.reduce((sum, item) => sum + Number(item.amount), 0);

  const handleExport = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredContributions);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Collections");
    XLSX.writeFile(workbook, `batch_${batchId}_collections.xlsx`);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name === "amount" && value !== "" && !/^\d+(\.\d{0,2})?$/.test(value)) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    const entry = {
      ...formData,
      date: formData.date.format("YYYY-MM-DD"),
      id: editIndex !== null ? contributions[editIndex].id : contributions.length + 1,
    };
    if (editIndex !== null) {
      const updated = [...contributions];
      updated[editIndex] = entry;
      setContributions(updated);
    } else {
      setContributions((prev) => [...prev, entry]);
    }
    handleCloseModal();
  };

  const handleEdit = (index) => {
    const selected = contributions[index];
    setFormData({ ...selected, date: dayjs(selected.date) });
    setEditIndex(index);
    setOpenModal(true);
  };

  const confirmDelete = (id) => {
    setDeleteTarget(id);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = () => {
    const target = contributions.find((c) => c.id === deleteTarget);
    setLastDeleted(target);
    setContributions((prev) => prev.filter((c) => c.id !== deleteTarget));
    setOpenConfirm(false);
    setDeleteTarget(null);
    setOpenUndo(true);
  };

  const handleUndo = () => {
    if (lastDeleted) {
      setContributions((prev) => [...prev, lastDeleted]);
    }
    setOpenUndo(false);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setEditIndex(null);
    setFormData({ name: "", date: dayjs(), amount: "", method: "", account: "", description: "" });
  };

  const columns = [
    { field: "name", headerName: "Person Name", width: 150 },
    { field: "date", headerName: "Date", width: 120 },
    { field: "amount", headerName: "Amount", width: 100 },
    { field: "method", headerName: "Payment Method", width: 130 },
    { field: "account", headerName: "Account", width: 130 },
    { field: "description", headerName: "Description", width: 200 },
    {
      field: "actions",
      headerName: "Actions",
      width: 180,
      renderCell: (params) => (
        isAdmin && (
          <>
            <Button size="small" variant="outlined" onClick={() => handleEdit(params.row.id - 1)}>Edit</Button>
            <IconButton color="error" onClick={() => confirmDelete(params.row.id)}><DeleteIcon /></IconButton>
          </>
        )
      ),
    },
  ];

  return (
    <Box p={2}>
      <Typography variant="h5" gutterBottom>
        Contributions for Batch ID: {batchId}
      </Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="Search Query"
              variant="outlined"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button variant="contained" fullWidth onClick={handleExport}>
              Export to Excel
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            {isAdmin && (
              <Button variant="outlined" color="primary" fullWidth onClick={() => setOpenModal(true)}>
                Add New Collection
              </Button>
            )}
          </Grid>
          <Grid item xs={12} md={3} display="flex" alignItems="center">
            <Typography variant="body1">Total Allocated: R{totalAllocated.toFixed(2)}</Typography>
          </Grid>
        </Grid>
      </Paper>

       <CollectionDetailGrid
        contributions={batch.contributions}
        onDelete={handleDelete}
        isAdmin={isAdmin}
      />
      <DeleteConfirmationModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirmed}
        itemName={`Contribution ${deleteTarget}`}
      />
      <Dialog open={openModal} onClose={handleCloseModal}>
        <DialogTitle>{editIndex !== null ? "Edit Collection" : "Add Collection"}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField fullWidth label="Person Name" name="name" value={formData.name} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={12}>
              <DatePicker label="Date" value={formData.date} onChange={(newDate) => setFormData((prev) => ({ ...prev, date: newDate }))} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Amount" name="amount" value={formData.amount} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Payment Method" name="method" value={formData.method} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Account" name="account" value={formData.account} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Description" name="description" value={formData.description} onChange={handleFormChange} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={formData.name === "" || formData.amount === "" || isNaN(Number(formData.amount))}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
        <DialogTitle sx={{ fontWeight: "bold", color: "error.main" }}>Confirm Delete</DialogTitle>
        <DialogContent>Are you sure you want to delete this collection entry?</DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirm(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={openUndo} autoHideDuration={5000} onClose={() => setOpenUndo(false)}>
        <Alert onClose={() => setOpenUndo(false)} severity="info" sx={{ width: '100%' }}
          action={<Button size="small" onClick={handleUndo}>UNDO</Button>}>
          Collection deleted
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CollectionDetailPage;
