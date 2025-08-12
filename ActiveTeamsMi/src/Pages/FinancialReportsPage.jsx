import { useState, useEffect } from "react";
import {
  Box,
  Button,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { useNavigate } from "react-router-dom";

const FinancialReportsPage = () => {
  const [batches, setBatches] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [accountType, setAccountType] = useState("");
  const [leader, setLeader] = useState("");
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [formData, setFormData] = useState({
    designation: "",
    period: "",
    serviceDate: dayjs(),
    totalAmount: "",
    allocated: "",
    unallocated: "",
    createdBy: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    const exampleData = [
      {
        designation: "Sunday Service",
        period: "2025-08",
        batchId: "batch_001",
        serviceDate: "2025-08-03",
        totalAmount: 3000,
        allocated: 2800,
        unallocated: 200,
        createdBy: { name: "Ps Gavin" },
        processed: false,
      },
    ];
    setBatches(exampleData);
    setFiltered(exampleData);
  }, []);

  useEffect(() => {
    let data = [...batches];
    if (search) {
      data = data.filter(
        (item) =>
          item.batchId.toLowerCase().includes(search.toLowerCase()) ||
          item.createdBy.name.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (leader) {
      data = data.filter((item) => item.createdBy.name.includes(leader));
    }
    if (accountType) {
      data = data.filter((item) => item.typesIncluded?.includes(accountType));
    }
    if (dateFrom && dateTo) {
      data = data.filter((item) => {
        const date = dayjs(item.serviceDate);
        return (
          date.isAfter(dayjs(dateFrom).subtract(1, "day")) &&
          date.isBefore(dayjs(dateTo).add(1, "day"))
        );
      });
    }
    setFiltered(data);
  }, [search, leader, accountType, dateFrom, dateTo, batches]);

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filtered);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Contributions");
    XLSX.writeFile(workbook, "financial_reports.xlsx");
  };

  const handleView = (batch) => {
    setSelectedBatch(batch);
    setOpenViewModal(true);
  };

  const handleEdit = (batch) => {
    setFormData({
      ...batch,
      serviceDate: dayjs(batch.serviceDate),
      createdBy: batch.createdBy.name,
    });
    setOpenEditModal(true);
  };

  const handleCloseModals = () => {
    setOpenViewModal(false);
    setOpenEditModal(false);
    setSelectedBatch(null);
    setFormData({
      designation: "",
      period: "",
      serviceDate: dayjs(),
      totalAmount: "",
      allocated: "",
      unallocated: "",
      createdBy: "",
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGoToDetails = (batchId) => {
    navigate(`/financial-reports/batches/${batchId}`);
  };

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
          <FormControlLabel
            value={true}
            control={<Radio color="success" />}
            label="Yes"
          />
          <FormControlLabel
            value={false}
            control={<Radio color="error" />}
            label="No"
          />
        </RadioGroup>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 300,
      renderCell: (params) => (
        <>
          <Button size="small" onClick={() => handleView(params.row)}>
            View
          </Button>
          <Button size="small" onClick={() => handleEdit(params.row)}>
            Edit
          </Button>
          <Button size="small" color="error">
            Delete
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={() => handleGoToDetails(params.row.batchId)}
          >
            Add
          </Button>
        </>
      ),
    },
  ];

  return (
    <Box p={2}>
      <Typography variant="h5" mb={2}>
        Financial Reports
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Grid>
          <Grid item xs={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Leader</InputLabel>
              <Select
                value={leader}
                onChange={(e) => setLeader(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="Ps Gavin">Ps Gavin</MenuItem>
                <MenuItem value="Ps Vicky">Ps Vicky</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Account</InputLabel>
              <Select
                value={accountType}
                onChange={(e) => setAccountType(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="Tithe">Tithes</MenuItem>
                <MenuItem value="Seed offering">Seed Offering</MenuItem>
                <MenuItem value="Building pledges">Building Pledges</MenuItem>
                <MenuItem value="Offerings">Offerings</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={2}>
            <DatePicker label="From" value={dateFrom} onChange={setDateFrom} />
          </Grid>
          <Grid item xs={6} md={2}>
            <DatePicker label="To" value={dateTo} onChange={setDateTo} />
          </Grid>
          <Grid item xs={12} md={1}>
            <Button fullWidth variant="outlined" onClick={exportToExcel}>
              Export
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <BatchSummaryGrid
        data={filtered}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={(batch) => console.log("Delete", batch)}
        onAdd={handleGoToDetails}
      />

      {/* View Modal */}
      <Dialog
        open={openViewModal}
        onClose={handleCloseModals}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Batch Details</DialogTitle>
        <DialogContent>
          {selectedBatch && (
            <Box>
              <Typography variant="subtitle1">
                Batch ID: {selectedBatch.batchId}
              </Typography>
              <Typography>Date: {selectedBatch.serviceDate}</Typography>
              <Typography>Designation: {selectedBatch.designation}</Typography>
              <Typography>Period: {selectedBatch.period}</Typography>
              <Typography>Total: {selectedBatch.totalAmount}</Typography>
              <Typography>
                Created By: {selectedBatch.createdBy.name}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModals}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Modal */}
      <Dialog
        open={openEditModal}
        onClose={handleCloseModals}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {formData.batchId ? "Edit Batch" : "Add Batch"}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Designation"
                name="designation"
                value={formData.designation}
                onChange={handleFormChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Period"
                name="period"
                value={formData.period}
                onChange={handleFormChange}
              />
            </Grid>
            <Grid item xs={12}>
              <DatePicker
                label="Service Date"
                value={formData.serviceDate}
                onChange={(newDate) =>
                  setFormData((prev) => ({ ...prev, serviceDate: newDate }))
                }
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Batch Total"
                name="totalAmount"
                value={formData.totalAmount}
                onChange={handleFormChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Allocated Total"
                name="allocated"
                value={formData.allocated}
                onChange={handleFormChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Unallocated Total"
                name="unallocated"
                value={formData.unallocated}
                onChange={handleFormChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Created By"
                name="createdBy"
                value={formData.createdBy}
                onChange={handleFormChange}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModals}>Cancel</Button>
          <Button variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FinancialReportsPage;
