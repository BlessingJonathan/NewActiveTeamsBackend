// src/components/AddContributionModal.jsx
import { useState } from "react";
import { Modal, Box, TextField, Button, MenuItem } from "@mui/material";

export default function AddContributionModal({ open, onClose, refresh }) {
  const [form, setForm] = useState({
    name: "",
    type: "",
    amount: "",
    date: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.type || !form.amount || !form.date) {
      alert("Please fill all fields");
      return;
    }
    if (isNaN(form.amount)) {
      alert("Amount must be a number");
      return;
    }
    await fetch("/financial-reports/contributions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    refresh();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{
        background: "#fff", padding: 3, borderRadius: 2, maxWidth: 400,
        margin: "100px auto"
      }}>
        <h3>Add Contribution</h3>
        <TextField
          fullWidth label="Contributor Name" name="name"
          value={form.name} onChange={handleChange} sx={{ mb: 2 }}
        />
        <TextField
          select fullWidth label="Type" name="type"
          value={form.type} onChange={handleChange} sx={{ mb: 2 }}
        >
          <MenuItem value="cash">Cash</MenuItem>
          <MenuItem value="check">Check</MenuItem>
          <MenuItem value="online">Online</MenuItem>
        </TextField>
        <TextField
          fullWidth label="Amount" name="amount" type="number"
          value={form.amount} onChange={handleChange} sx={{ mb: 2 }}
        />
        <TextField
          fullWidth label="Date" name="date" type="date"
          value={form.date} onChange={handleChange} sx={{ mb: 2 }}
          InputLabelProps={{ shrink: true }}
        />
        <Button variant="contained" onClick={handleSubmit} sx={{ mr: 1 }}>Save</Button>
        <Button variant="outlined" onClick={onClose}>Cancel</Button>
      </Box>
    </Modal>
  );
}
