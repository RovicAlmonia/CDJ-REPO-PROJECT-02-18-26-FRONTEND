import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Typography,
  IconButton,
  Chip,
  Tooltip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  InputAdornment,
} from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";
import { hookContainer } from "../../hooks/globalQuery";
import { useQueryClient } from "@tanstack/react-query";
import { http } from "../../api/http";
import { toast } from "sonner";

const emptyForm = {
  id: "",
  clientid: "",
  type: "",
  tradename: "",
  contactperson: "",
  registeredoffice: "",
  address: "",
  tinno: "",
  tinissuancedate: null,
  dticertificateno: "",
  dtiexpirationdate: null,
  taxclearanceno: "",
  taxclearanceexpiration: null,
  philgepscertificationno: "",
  efpsaccount: "",
  status: "Active",
};

const headerCells = [
  { label: "Client ID" },
  { label: "Trade Name" },
  { label: "Type" },
  { label: "Contact Person" },
  { label: "Registered Office" },
  { label: "Address" },
  { label: "TIN No." },
  { label: "TIN Issuance" },
  { label: "DTI Cert. No." },
  { label: "DTI Expiration" },
  { label: "Tax Clearance No." },
  { label: "Tax Clearance Exp." },
  { label: "PhilGEPS Cert. No." },
  { label: "EFPS" },
  { label: "Status" },
  { label: "Actions" },
];

const DATE_FIELD_OPTIONS = [
  { value: "TINIssuanceDate", label: "TIN Issuance Date" },
  { value: "DTIExpirationDate", label: "DTI Expiration Date" },
  { value: "TaxClearanceExpiration", label: "Tax Clearance Expiration" },
  { value: "CreatedAt", label: "Date Created" },
];

export default function ClientInt() {
  const queryClient = useQueryClient();
  const { data: clientsRaw } = hookContainer("/selectclientss");

  const clientList = Array.isArray(clientsRaw?.data?.data)
    ? clientsRaw.data.data.map((row, index) => ({
        ...row,
        id: row.ID || index,
      }))
    : [];

  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, id: null });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateField, setDateField] = useState("TINIssuanceDate");
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);

  const filteredList = clientList.filter((row) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      (row.ClientID?.toString() || "").toLowerCase().includes(query) ||
      (row.TradeName || "").toLowerCase().includes(query) ||
      (row.Type || "").toLowerCase().includes(query) ||
      (row.ContactPerson || "").toLowerCase().includes(query) ||
      (row.RegisteredOffice || "").toLowerCase().includes(query) ||
      (row.Address || "").toLowerCase().includes(query) ||
      (row.TINNo || "").toLowerCase().includes(query) ||
      (row.DTICertificateNo || "").toLowerCase().includes(query) ||
      (row.TaxClearanceNo || "").toLowerCase().includes(query) ||
      (row.PhilGEPSCertificationNo || "").toLowerCase().includes(query) ||
      (row.Status || "").toLowerCase().includes(query);

    const rowDate = row[dateField] ? dayjs(row[dateField]) : null;
    const matchesFrom =
      !dateFrom ||
      (rowDate && rowDate.isAfter(dayjs(dateFrom).subtract(1, "day")));
    const matchesTo =
      !dateTo ||
      (rowDate && rowDate.isBefore(dayjs(dateTo).add(1, "day")));

    const matchesStatus =
      statusFilter === "All" || (row.Status || "") === statusFilter;

    return matchesSearch && matchesFrom && matchesTo && matchesStatus;
  });

  const hasActiveFilters =
    searchQuery || dateFrom || dateTo || statusFilter !== "All";

  const handleClearFilters = () => {
    setSearchQuery("");
    setDateFrom(null);
    setDateTo(null);
    setDateField("TINIssuanceDate");
    setStatusFilter("All");
    setPage(0);
  };

  const handleOpen = () => {
    setForm(emptyForm);
    setIsEdit(false);
    setOpen(true);
  };

  const handleEdit = (row) => {
    setForm({
      id: row.ID,
      clientid: row.ClientID || "",
      type: row.Type || "",
      tradename: row.TradeName || "",
      contactperson: row.ContactPerson || "",
      registeredoffice: row.RegisteredOffice || "",
      address: row.Address || "",
      tinno: row.TINNo || "",
      tinissuancedate: row.TINIssuanceDate ? dayjs(row.TINIssuanceDate) : null,
      dticertificateno: row.DTICertificateNo || "",
      dtiexpirationdate: row.DTIExpirationDate
        ? dayjs(row.DTIExpirationDate)
        : null,
      taxclearanceno: row.TaxClearanceNo || "",
      taxclearanceexpiration: row.TaxClearanceExpiration
        ? dayjs(row.TaxClearanceExpiration)
        : null,
      philgepscertificationno: row.PhilGEPSCertificationNo || "",
      efpsaccount: row.EFPSAccount || "",
      status: row.Status || "Active",
    });
    setIsEdit(true);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setForm(emptyForm);
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const payload = {
      ...form,
      tinissuancedate: form.tinissuancedate
        ? dayjs(form.tinissuancedate).format("YYYY-MM-DD")
        : null,
      dtiexpirationdate: form.dtiexpirationdate
        ? dayjs(form.dtiexpirationdate).format("YYYY-MM-DD")
        : null,
      taxclearanceexpiration: form.taxclearanceexpiration
        ? dayjs(form.taxclearanceexpiration).format("YYYY-MM-DD")
        : null,
    };

    try {
      if (isEdit) {
        await http.post("/updateclientss", payload);
        toast.success("Client updated successfully!");
      } else {
        await http.post("/postclientss", payload);
        toast.success("Client saved successfully!");
      }
      queryClient.invalidateQueries("/selectclientss");
      handleClose();
    } catch (error) {
      toast.error(
        isEdit ? "Failed to update client." : "Failed to save client."
      );
    }
  };

  const handleDeleteConfirm = (id) => {
    setDeleteConfirm({ open: true, id });
  };

  const handleDelete = async () => {
    try {
      await http.delete(`/deleteclientss?id=${deleteConfirm.id}`);
      toast.success("Client deleted successfully!");
      queryClient.invalidateQueries("/selectclientss");
      setDeleteConfirm({ open: false, id: null });
    } catch (error) {
      toast.error("Failed to delete client.");
    }
  };

  const handleChangePage = (event, newPage) => setPage(newPage);

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedList = filteredList.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const cellSx = {
    fontSize: "0.82rem",
    whiteSpace: "nowrap",
    px: 1.5,
    py: 1,
    borderBottom: "1px solid",
    borderColor: "divider",
  };

  const headerSx = {
    fontWeight: "bold",
    fontSize: "0.78rem",
    whiteSpace: "nowrap",
    px: 1.5,
    py: 1.2,
    backgroundColor: "action.hover",
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    borderBottom: "2px solid",
    borderColor: "divider",
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box>
        {/* ── Toolbar ── */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Grid container spacing={2} alignItems="center">

            {/* Row 1: Search + Status + Date Field + From + To */}
            <Grid item xs={12} sm={3}>
              <TextField
                placeholder="Search by name, type, TIN..."
                size="small"
                fullWidth
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSearchQuery("");
                          setPage(0);
                        }}
                      >
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={2}>
              <TextField
                label="Status"
                select
                size="small"
                fullWidth
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Active">
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: "success.main",
                      }}
                    />
                    Active
                  </Box>
                </MenuItem>
                <MenuItem value="Inactive">
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        backgroundColor: "error.main",
                      }}
                    />
                    Inactive
                  </Box>
                </MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={2}>
              <TextField
                label="Filter by Date"
                select
                size="small"
                fullWidth
                value={dateField}
                onChange={(e) => setDateField(e.target.value)}
              >
                {DATE_FIELD_OPTIONS.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={2}>
              <DatePicker
                label="From"
                value={dateFrom}
                onChange={(val) => {
                  setDateFrom(val);
                  setPage(0);
                }}
                slotProps={{
                  textField: { size: "small", fullWidth: true },
                  field: { clearable: true, onClear: () => setDateFrom(null) },
                }}
              />
            </Grid>

            <Grid item xs={12} sm={2}>
              <DatePicker
                label="To"
                value={dateTo}
                onChange={(val) => {
                  setDateTo(val);
                  setPage(0);
                }}
                minDate={dateFrom || undefined}
                slotProps={{
                  textField: { size: "small", fullWidth: true },
                  field: { clearable: true, onClear: () => setDateTo(null) },
                }}
              />
            </Grid>

            {/* Row 2: Clear Filters + Add Client — placed under search */}
            <Grid item xs={12} sm={3}>
              <Box sx={{ display: "flex", gap: 1 }}>
                {hasActiveFilters && (
                  <Button
                    variant="outlined"
                    size="small"
                    color="warning"
                    startIcon={<FilterAltOffIcon />}
                    onClick={handleClearFilters}
                    fullWidth
                  >
                    Clear Filters
                  </Button>
                )}
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleOpen}
                  fullWidth
                >
                  Add Client
                </Button>
              </Box>
            </Grid>

          </Grid>

          {/* Active filter chips */}
          {hasActiveFilters && (
            <Box
              sx={{
                mt: 1.5,
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                Active filters:
              </Typography>
              {searchQuery && (
                <Chip
                  label={`Search: "${searchQuery}"`}
                  size="small"
                  onDelete={() => {
                    setSearchQuery("");
                    setPage(0);
                  }}
                />
              )}
              {statusFilter !== "All" && (
                <Chip
                  label={`Status: ${statusFilter}`}
                  size="small"
                  color={statusFilter === "Active" ? "success" : "error"}
                  onDelete={() => {
                    setStatusFilter("All");
                    setPage(0);
                  }}
                />
              )}
              {dateFrom && (
                <Chip
                  label={`From: ${dayjs(dateFrom).format("MMM D, YYYY")}`}
                  size="small"
                  color="primary"
                  onDelete={() => {
                    setDateFrom(null);
                    setPage(0);
                  }}
                />
              )}
              {dateTo && (
                <Chip
                  label={`To: ${dayjs(dateTo).format("MMM D, YYYY")}`}
                  size="small"
                  color="primary"
                  onDelete={() => {
                    setDateTo(null);
                    setPage(0);
                  }}
                />
              )}
              <Typography
                variant="caption"
                sx={{ color: "text.secondary", ml: 1 }}
              >
                — {filteredList.length} result
                {filteredList.length !== 1 ? "s" : ""} found
              </Typography>
            </Box>
          )}
        </Paper>

        {/* Table */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <TableContainer sx={{ overflowX: "auto", maxHeight: 520 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  {headerCells.map((cell) => (
                    <TableCell key={cell.label} sx={headerSx}>
                      {cell.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedList.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={headerCells.length}
                      align="center"
                      sx={{ py: 4, color: "text.secondary" }}
                    >
                      {hasActiveFilters
                        ? "No results match your filters."
                        : "No records found."}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedList.map((row, index) => (
                    <TableRow
                      key={row.id}
                      hover
                      sx={{
                        backgroundColor:
                          index % 2 === 0 ? "transparent" : "action.hover",
                        "&:hover": { backgroundColor: "action.selected" },
                      }}
                    >
                      <TableCell sx={cellSx}>{row.ClientID || "—"}</TableCell>
                      <TableCell sx={{ ...cellSx, fontWeight: 600 }}>
                        {row.TradeName || "—"}
                      </TableCell>
                      <TableCell sx={cellSx}>
                        <Chip
                          label={row.Type || "—"}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: "0.72rem" }}
                        />
                      </TableCell>
                      <TableCell sx={cellSx}>
                        {row.ContactPerson || "—"}
                      </TableCell>
                      <TableCell sx={cellSx}>
                        {row.RegisteredOffice || "—"}
                      </TableCell>
                      <TableCell
                        sx={{
                          ...cellSx,
                          maxWidth: 160,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        <Tooltip title={row.Address || ""}>
                          <span>{row.Address || "—"}</span>
                        </Tooltip>
                      </TableCell>
                      <TableCell sx={cellSx}>{row.TINNo || "—"}</TableCell>
                      <TableCell sx={cellSx}>
                        {row.TINIssuanceDate
                          ? dayjs(row.TINIssuanceDate).format("MMM D, YYYY")
                          : "—"}
                      </TableCell>
                      <TableCell sx={cellSx}>
                        {row.DTICertificateNo || "—"}
                      </TableCell>
                      <TableCell sx={cellSx}>
                        {row.DTIExpirationDate
                          ? dayjs(row.DTIExpirationDate).format("MMM D, YYYY")
                          : "—"}
                      </TableCell>
                      <TableCell sx={cellSx}>
                        {row.TaxClearanceNo || "—"}
                      </TableCell>
                      <TableCell sx={cellSx}>
                        {row.TaxClearanceExpiration
                          ? dayjs(row.TaxClearanceExpiration).format(
                              "MMM D, YYYY"
                            )
                          : "—"}
                      </TableCell>
                      <TableCell sx={cellSx}>
                        {row.PhilGEPSCertificationNo || "—"}
                      </TableCell>
                      <TableCell sx={cellSx}>
                        <Chip
                          label={row.EFPSAccount || "—"}
                          size="small"
                          color={
                            row.EFPSAccount === "Yes" ? "success" : "default"
                          }
                        />
                      </TableCell>
                      <TableCell sx={cellSx}>
                        <Chip
                          label={row.Status || "—"}
                          size="small"
                          color={
                            row.Status === "Active" ? "success" : "error"
                          }
                        />
                      </TableCell>
                      <TableCell sx={cellSx}>
                        <Box sx={{ display: "flex", gap: 0.5 }}>
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(row)}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteConfirm(row.ID)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[10, 25, 50]}
            component="div"
            count={filteredList.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{ borderTop: "1px solid", borderColor: "divider" }}
          />
        </Paper>

        {/* Add / Edit Dialog */}
        <Dialog
          open={open}
          onClose={handleClose}
          maxWidth="md"
          fullWidth
          scroll="paper"
          PaperProps={{ sx: { maxHeight: "90vh" } }}
        >
          <DialogTitle sx={{ borderBottom: "1px solid #ddd", pb: 2 }}>
            {isEdit ? "Edit Client" : "Add New Client"}
          </DialogTitle>

          <DialogContent dividers sx={{ overflowY: "auto", p: 3 }}>
            <Grid container spacing={2}>

              <Grid item xs={12}>
                <Typography
                  variant="subtitle2"
                  fontWeight="bold"
                  sx={{ mb: 1, color: "text.secondary" }}
                >
                  Basic Information
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Client ID"
                  fullWidth
                  value={form.clientid}
                  onChange={(e) => handleChange("clientid", e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Type"
                  select
                  fullWidth
                  value={form.type}
                  onChange={(e) => handleChange("type", e.target.value)}
                >
                  {[
                    "Sole Proprietorship",
                    "Corporation",
                    "COOP",
                    "Others",
                  ].map((t) => (
                    <MenuItem key={t} value={t}>
                      {t}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Trade Name"
                  fullWidth
                  value={form.tradename}
                  onChange={(e) => handleChange("tradename", e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Contact Person"
                  fullWidth
                  value={form.contactperson}
                  onChange={(e) =>
                    handleChange("contactperson", e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Registered Office"
                  fullWidth
                  value={form.registeredoffice}
                  onChange={(e) =>
                    handleChange("registeredoffice", e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Address"
                  fullWidth
                  value={form.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="subtitle2"
                  fontWeight="bold"
                  sx={{ mb: 1, mt: 1, color: "text.secondary" }}
                >
                  TIN Details
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="TIN No."
                  fullWidth
                  value={form.tinno}
                  onChange={(e) => handleChange("tinno", e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="TIN Issuance Date"
                  value={form.tinissuancedate}
                  onChange={(val) => handleChange("tinissuancedate", val)}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="subtitle2"
                  fontWeight="bold"
                  sx={{ mb: 1, mt: 1, color: "text.secondary" }}
                >
                  DTI Details
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="DTI Certificate No."
                  fullWidth
                  value={form.dticertificateno}
                  onChange={(e) =>
                    handleChange("dticertificateno", e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="DTI Expiration Date"
                  value={form.dtiexpirationdate}
                  onChange={(val) => handleChange("dtiexpirationdate", val)}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="subtitle2"
                  fontWeight="bold"
                  sx={{ mb: 1, mt: 1, color: "text.secondary" }}
                >
                  Tax Clearance
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Tax Clearance No."
                  fullWidth
                  value={form.taxclearanceno}
                  onChange={(e) =>
                    handleChange("taxclearanceno", e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Tax Clearance Expiration"
                  value={form.taxclearanceexpiration}
                  onChange={(val) =>
                    handleChange("taxclearanceexpiration", val)
                  }
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="subtitle2"
                  fontWeight="bold"
                  sx={{ mb: 1, mt: 1, color: "text.secondary" }}
                >
                  Other Details
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="PhilGEPS Certification No."
                  fullWidth
                  value={form.philgepscertificationno}
                  onChange={(e) =>
                    handleChange("philgepscertificationno", e.target.value)
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="EFPS Account"
                  select
                  fullWidth
                  value={form.efpsaccount}
                  onChange={(e) => handleChange("efpsaccount", e.target.value)}
                >
                  {["Yes", "No"].map((v) => (
                    <MenuItem key={v} value={v}>
                      {v}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Status"
                  select
                  fullWidth
                  value={form.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                >
                  {["Active", "Inactive"].map((v) => (
                    <MenuItem key={v} value={v}>
                      {v}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

            </Grid>
          </DialogContent>

          <DialogActions sx={{ borderTop: "1px solid #ddd", p: 2 }}>
            <Button onClick={handleClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit}>
              {isEdit ? "Update" : "Save"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteConfirm.open}
          onClose={() => setDeleteConfirm({ open: false, id: null })}
        >
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete this client? This action cannot be
              undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteConfirm({ open: false, id: null })}>
              Cancel
            </Button>
            <Button variant="contained" color="error" onClick={handleDelete}>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}