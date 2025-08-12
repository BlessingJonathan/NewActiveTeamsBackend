// src/components/AddEditBatchModal.jsx
import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  Button,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";

const AddEditBatchModal = ({ open, onClose, batch = null, onSave }) => {
  const [form, setForm] = useState({
    designation: "",
    period: "",
    serviceDate: dayjs(),
    totalAmount: "",
    allocated: "",
    unallocated: "",
    createdBy: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (batch) {
      setForm({
        designation: batch.designation || "",
        period: batch.period || "",
        serviceDate: dayjs(batch.serviceDate),
        totalAmount: batch.totalAmount || "",
        allocated: batch.allocated || "",
        unallocated: batch.unallocated || "",
        createdBy: batch.createdBy?.name || "",
      });
    } else {
      setForm({
        designation: "",
        period: "",
        serviceDate: dayjs(),
        totalAmount: "",
        allocated: "",
        unallocated: "",
        createdBy: "",
      });
    }
    setErrors({});
  }, [batch, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.designation) newErrors.designation = "Required";
    if (!form.period) newErrors.period = "Required";
    if (!form.createdBy) newErrors.createdBy = "Required";
    if (isNaN(form.totalAmount)) newErrors.totalAmount = "Must be a number";
    if (isNaN(form.allocated)) newErrors.allocated = "Must be a number";
    if (isNaN(form.unallocated)) newErrors.unallocated = "Must be a number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const payload = {
      ...form,
      serviceDate: form.serviceDate.format("YYYY-MM-DD"),
      totalAmount: parseFloat(form.totalAmount),
      allocated: parseFloat(form.allocated),
      unallocated: parseFloat(form.unallocated),
      createdBy: { name: form.createdBy },
    };

    onSave(payload);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{batch ? "Edit Batch" : "Add Batch"}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Designation"
              name="designation"
              value={form.designation}
              onChange={handleChange}
              error={!!errors.designation}
              helperText={errors.designation}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Period (e.g., 2025-08)"
              name="period"
              value={form.period}
              onChange={handleChange}
              error={!!errors.period}
              helperText={errors.period}
            />
          </Grid>
          <Grid item xs={12}>
            <DatePicker
              label="Service Date"
              value={form.serviceDate}
              onChange={(date) => setForm((prev) => ({ ...prev, serviceDate: date }))}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Batch Total"
              name="totalAmount"
              value={form.totalAmount}
              onChange={handleChange}
              error={!!errors.totalAmount}
              helperText={errors.totalAmount}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Allocated Total"
              name="allocated"
              value={form.allocated}
              onChange={handleChange}
              error={!!errors.allocated}
              helperText={errors.allocated}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Unallocated Total"
              name="unallocated"
              value={form.unallocated}
              onChange={handleChange}
              error={!!errors.unallocated}
              helperText={errors.unallocated}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Created By"
              name="createdBy"
              value={form.createdBy}
              onChange={handleChange}
              error={!!errors.createdBy}
              helperText={errors.createdBy}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddEditBatchModal;
