// src/pages/ContributionListPage.jsx
import { useState, useEffect } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Button } from "@mui/material";
import AddContributionModal from "../Components/AddContributionModal";
import DeleteConfirmationModal from "../Components/DeleteConfirmationModal";

export default function ContributionListPage() {
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchContributions();
  }, []);

  const fetchContributions = async () => {
    setLoading(true);
    const res = await fetch("/financial-reports/contributions");
    const data = await res.json();
    setContributions(data);
    setLoading(false);
  };

  const handleDelete = async (id) => {
    await fetch(`/financial-reports/contributions/${id}`, {
      method: "DELETE",
    });
    fetchContributions();
    setDeleteTarget(null);
  };

  const columns = [
    { field: "id", headerName: "ID", width: 150 },
    { field: "name", headerName: "Contributor Name", flex: 1 },
    { field: "type", headerName: "Type", width: 150 },
    { field: "amount", headerName: "Amount", width: 120, type: "number" },
    {
      field: "actions",
      headerName: "Actions",
      width: 150,
      renderCell: (params) => (
        <>
          <Button size="small" onClick={() => setModalOpen(true)}>Edit</Button>
          <Button size="small" color="error" onClick={() => setDeleteTarget(params.row)}>Delete</Button>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>Contributions</h2>
      <Button variant="contained" onClick={() => setModalOpen(true)}>Add Contribution</Button>
      <div style={{ height: 500, marginTop: 20 }}>
        <DataGrid
          rows={contributions}
          columns={columns}
          pageSize={10}
          loading={loading}
          getRowId={(row) => row.id}
        />
      </div>

      {modalOpen && (
        <AddContributionModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          refresh={fetchContributions}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmationModal
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => handleDelete(deleteTarget.id)}
          message={`Are you sure you want to delete contribution "${deleteTarget.name}"?`}
        />
      )}
    </div>
  );
}
