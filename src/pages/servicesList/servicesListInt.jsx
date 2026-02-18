import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  FormControlLabel,
  Divider,
  IconButton,
  Tooltip,
  InputAdornment,
  Chip,
  alpha,
  useTheme,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import MiscellaneousServicesIcon from "@mui/icons-material/MiscellaneousServices";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HandshakeIcon from "@mui/icons-material/Handshake";
import { hookContainer } from "../../hooks/globalQuery";
import { useQueryClient } from "@tanstack/react-query";
import { http } from "../../api/http";
import { toast } from "sonner";

const emptyForm = {
  id: "",
  servicesid: "",
  particulars: "",
  price: "",
  fixed: false,
};

export default function ServicesListInt() {
  const theme = useTheme();
  const darkMode = theme.palette.mode === "dark";
  const queryClient = useQueryClient();
  const { data: servicesRaw } = hookContainer("/selectserviceslist");

  const servicesList = Array.isArray(servicesRaw?.data)
    ? servicesRaw.data.map((row, index) => ({
        ...row,
        id: row.ID || index,
      }))
    : [];

  const [form, setForm] = useState(emptyForm);
  const [isEdit, setIsEdit] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredList = servicesList.filter((row) => {
    const query = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      (row.ServicesID?.toString() || "").toLowerCase().includes(query) ||
      (row.Particulars || "").toLowerCase().includes(query) ||
      (row.Price?.toString() || "").toLowerCase().includes(query)
    );
  });

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleNew = () => {
    setForm(emptyForm);
    setIsEdit(false);
  };

  const handleEdit = (row) => {
    setForm({
      id: row.ID,
      servicesid: row.ServicesID || "",
      particulars: row.Particulars || "",
      price: row.Price || "",
      fixed: row.Fixed === 1 || row.Fixed === true,
    });
    setIsEdit(true);
  };

  const handleSave = async () => {
    if (!form.servicesid || !form.particulars) {
      toast.error("Services ID and Particulars are required.");
      return;
    }

    const payload = {
      ...form,
      price: parseFloat(form.price) || 0,
      fixed: form.fixed ? 1 : 0,
    };

    try {
      if (isEdit) {
        await http.post("/updateserviceslist", payload);
        toast.success("Service updated successfully!");
      } else {
        await http.post("/postserviceslist", payload);
        toast.success("Service saved successfully!");
      }
      queryClient.invalidateQueries("/selectserviceslist");
      handleNew();
    } catch (error) {
      toast.error(
        isEdit ? "Failed to update service." : "Failed to save service."
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?"))
      return;
    try {
      await http.delete(`/deleteserviceslist?id=${id}`);
      toast.success("Service deleted successfully!");
      queryClient.invalidateQueries("/selectserviceslist");
      if (form.id === id) handleNew();
    } catch (error) {
      toast.error("Failed to delete service.");
    }
  };

  const handleClose = () => {
    handleNew();
  };

  const totalServices = servicesList.length;
  const fixedCount = servicesList.filter(
    (r) => r.Fixed === 1 || r.Fixed === true
  ).length;
  const negotiableCount = totalServices - fixedCount;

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
    backgroundColor: darkMode ? "#1a1a1a" : "#f0f0f0",
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    borderBottom: "2px solid",
    borderColor: "divider",
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>

      {/* ── Summary Cards ── */}
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>

        {/* Total Services */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            flex: 1,
            minWidth: 150,
            display: "flex",
            alignItems: "center",
            gap: 2,
            backgroundColor: darkMode
              ? alpha(theme.palette.primary.main, 0.12)
              : alpha(theme.palette.primary.main, 0.06),
            borderLeft: `4px solid ${theme.palette.primary.main}`,
            transition: "box-shadow 0.2s",
            "&:hover": { boxShadow: 3 },
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.primary.main, 0.15),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MiscellaneousServicesIcon
              sx={{ color: theme.palette.primary.main, fontSize: 22 }}
            />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight="bold" color="primary">
              {totalServices}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              Total Services
            </Typography>
          </Box>
        </Paper>

        {/* Fixed */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            flex: 1,
            minWidth: 150,
            display: "flex",
            alignItems: "center",
            gap: 2,
            backgroundColor: darkMode
              ? alpha(theme.palette.success.main, 0.12)
              : alpha(theme.palette.success.main, 0.06),
            borderLeft: `4px solid ${theme.palette.success.main}`,
            transition: "box-shadow 0.2s",
            "&:hover": { boxShadow: 3 },
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.success.main, 0.15),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircleOutlineIcon
              sx={{ color: theme.palette.success.main, fontSize: 22 }}
            />
          </Box>
          <Box>
            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{ color: theme.palette.success.main }}
            >
              {fixedCount}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              Fixed Price
            </Typography>
          </Box>
        </Paper>

        {/* Negotiable */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            flex: 1,
            minWidth: 150,
            display: "flex",
            alignItems: "center",
            gap: 2,
            backgroundColor: darkMode
              ? alpha(theme.palette.warning.main, 0.12)
              : alpha(theme.palette.warning.main, 0.06),
            borderLeft: `4px solid ${theme.palette.warning.main}`,
            transition: "box-shadow 0.2s",
            "&:hover": { boxShadow: 3 },
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.warning.main, 0.15),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <HandshakeIcon
              sx={{ color: theme.palette.warning.main, fontSize: 22 }}
            />
          </Box>
          <Box>
            <Typography
              variant="h5"
              fontWeight="bold"
              sx={{ color: theme.palette.warning.main }}
            >
              {negotiableCount}
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              Negotiable
            </Typography>
          </Box>
        </Paper>

      </Box>

      {/* ── Main Content: Form + Table ── */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          alignItems: "flex-start",
          flexWrap: { xs: "wrap", md: "nowrap" },
        }}
      >
        {/* ── Left Panel: Form ── */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
            width: { xs: "100%", md: 300 },
            flexShrink: 0,
          }}
        >
          {/* Form Header */}
          <Box
            sx={{
              px: 2.5,
              py: 1.8,
              background: isEdit
                ? `linear-gradient(135deg, ${alpha(theme.palette.warning.main, darkMode ? 0.3 : 0.12)}, ${alpha(theme.palette.warning.dark || theme.palette.warning.main, darkMode ? 0.1 : 0.04)})`
                : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, darkMode ? 0.3 : 0.12)}, ${alpha(theme.palette.primary.dark || theme.palette.primary.main, darkMode ? 0.1 : 0.04)})`,
              borderBottom: "1px solid",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                width: 30,
                height: 30,
                borderRadius: 1.5,
                backgroundColor: isEdit
                  ? alpha(theme.palette.warning.main, 0.2)
                  : alpha(theme.palette.primary.main, 0.2),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isEdit ? (
                <EditIcon
                  fontSize="small"
                  sx={{ color: theme.palette.warning.main, fontSize: 16 }}
                />
              ) : (
                <AddIcon
                  fontSize="small"
                  sx={{ color: theme.palette.primary.main, fontSize: 16 }}
                />
              )}
            </Box>
            <Box>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                sx={{
                  color: isEdit
                    ? theme.palette.warning.main
                    : theme.palette.primary.main,
                  lineHeight: 1.2,
                }}
              >
                {isEdit ? "Edit Service" : "Add New Service"}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {isEdit
                  ? "Update the selected record"
                  : "Fill in the fields below"}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ p: 2.5 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>

              {/* Services ID */}
              <TextField
                label="Services ID"
                size="small"
                fullWidth
                value={form.servicesid}
                onChange={(e) => handleChange("servicesid", e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
              />

              {/* Particulars */}
              <TextField
                label="Particulars"
                size="small"
                fullWidth
                value={form.particulars}
                onChange={(e) => handleChange("particulars", e.target.value)}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
              />

              {/* Price */}
              <TextField
                label="Price"
                size="small"
                fullWidth
                type="number"
                inputProps={{ min: 0, step: "0.01" }}
                value={form.price}
                onChange={(e) => handleChange("price", e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography variant="body2" color="text.secondary">
                        ₱
                      </Typography>
                    </InputAdornment>
                  ),
                }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 1.5 } }}
              />

              {/* Fixed Checkbox */}
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  border: "1px solid",
                  borderColor: form.fixed
                    ? theme.palette.success.main
                    : "divider",
                  borderRadius: 1.5,
                  backgroundColor: form.fixed
                    ? alpha(theme.palette.success.main, darkMode ? 0.1 : 0.04)
                    : "transparent",
                  transition: "all 0.25s ease",
                  cursor: "pointer",
                }}
                onClick={() => handleChange("fixed", !form.fixed)}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={form.fixed}
                      onChange={(e) => handleChange("fixed", e.target.checked)}
                      onClick={(e) => e.stopPropagation()}
                      sx={{
                        color: theme.palette.success.main,
                        "&.Mui-checked": { color: theme.palette.success.main },
                      }}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        Fixed Price
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Enable if this service has a fixed rate
                      </Typography>
                    </Box>
                  }
                  sx={{ m: 0, width: "100%" }}
                />
              </Paper>

            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Action Buttons */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  startIcon={<SaveIcon />}
                  onClick={handleSave}
                  fullWidth
                  sx={{ borderRadius: 1.5, fontWeight: "bold" }}
                >
                  {isEdit ? "Update" : "Save"}
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleNew}
                  fullWidth
                  sx={{ borderRadius: 1.5, fontWeight: "bold" }}
                >
                  New
                </Button>
              </Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="contained"
                  color="error"
                  size="small"
                  startIcon={<DeleteIcon />}
                  disabled={!isEdit}
                  onClick={() => handleDelete(form.id)}
                  fullWidth
                  sx={{ borderRadius: 1.5, fontWeight: "bold" }}
                >
                  Delete
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<CloseIcon />}
                  onClick={handleClose}
                  fullWidth
                  sx={{ borderRadius: 1.5, fontWeight: "bold" }}
                >
                  Close
                </Button>
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* ── Right Panel: Table ── */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflow: "hidden",
            flex: 1,
            minWidth: 0,
          }}
        >
          {/* Table Toolbar */}
          <Box
            sx={{
              px: 2,
              py: 1.5,
              borderBottom: "1px solid",
              borderColor: "divider",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
              backgroundColor: darkMode ? "#1a1a1a" : "#fafafa",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <MiscellaneousServicesIcon
                fontSize="small"
                sx={{ color: "text.secondary" }}
              />
              <Typography variant="subtitle2" fontWeight="bold">
                Services List
              </Typography>
              <Chip
                label={
                  searchQuery
                    ? `${filteredList.length} of ${totalServices}`
                    : `${totalServices} total`
                }
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontSize: "0.7rem", height: 20 }}
              />
            </Box>

            {/* Search Bar */}
            <TextField
              placeholder="Search ID, particulars, price..."
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                width: 270,
                "& .MuiOutlinedInput-root": { borderRadius: 2 },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon
                      fontSize="small"
                      sx={{ color: "text.secondary" }}
                    />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setSearchQuery("")}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />
          </Box>

          <TableContainer sx={{ maxHeight: 460 }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={headerSx}>Services ID</TableCell>
                  <TableCell sx={headerSx}>Particulars</TableCell>
                  <TableCell sx={headerSx} align="right">
                    Price
                  </TableCell>
                  <TableCell sx={headerSx} align="center">
                    Type
                  </TableCell>
                  <TableCell sx={headerSx} align="center">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredList.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      align="center"
                      sx={{ py: 6, color: "text.secondary" }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <MiscellaneousServicesIcon
                          sx={{ fontSize: 36, opacity: 0.3 }}
                        />
                        <Typography variant="body2" color="text.secondary">
                          {searchQuery
                            ? `No results found for "${searchQuery}"`
                            : "No services found. Add one using the form."}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredList.map((row, index) => {
                    const isSelected = form.id === row.ID;
                    const isFixed = row.Fixed === 1 || row.Fixed === true;
                    return (
                      <TableRow
                        key={row.id}
                        hover
                        selected={isSelected}
                        onClick={() => handleEdit(row)}
                        sx={{
                          cursor: "pointer",
                          backgroundColor: isSelected
                            ? alpha(
                                theme.palette.primary.main,
                                darkMode ? 0.18 : 0.07
                              )
                            : index % 2 === 0
                            ? "transparent"
                            : darkMode
                            ? alpha("#fff", 0.02)
                            : alpha("#000", 0.015),
                          "&:hover": {
                            backgroundColor: alpha(
                              theme.palette.primary.main,
                              darkMode ? 0.12 : 0.04
                            ),
                          },
                          borderLeft: isSelected
                            ? `3px solid ${theme.palette.primary.main}`
                            : "3px solid transparent",
                          transition: "all 0.15s ease",
                        }}
                      >
                        {/* Services ID */}
                        <TableCell sx={cellSx}>
                          <Chip
                            label={row.ServicesID || "—"}
                            size="small"
                            variant={isSelected ? "filled" : "outlined"}
                            color={isSelected ? "primary" : "default"}
                            sx={{ fontSize: "0.72rem", height: 22, fontWeight: isSelected ? "bold" : "normal" }}
                          />
                        </TableCell>

                        {/* Particulars */}
                        <TableCell
                          sx={{
                            ...cellSx,
                            fontWeight: isSelected ? 700 : 500,
                            color: isSelected
                              ? theme.palette.primary.main
                              : "text.primary",
                          }}
                        >
                          {row.Particulars || "—"}
                        </TableCell>

                        {/* Price */}
                        <TableCell sx={cellSx} align="right">
                          <Typography
                            variant="body2"
                            fontWeight="bold"
                            sx={{
                              color: theme.palette.success.main,
                              fontFamily: "monospace",
                              letterSpacing: "0.03em",
                            }}
                          >
                            ₱{" "}
                            {row.Price !== null && row.Price !== undefined
                              ? parseFloat(row.Price).toLocaleString("en-PH", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })
                              : "0.00"}
                          </Typography>
                        </TableCell>

                        {/* Type — Fixed or Negotiable */}
                        <TableCell sx={cellSx} align="center">
                          {isFixed ? (
                            <Chip
                              label="Fixed"
                              size="small"
                              color="success"
                              icon={<CheckCircleOutlineIcon style={{ fontSize: 12 }} />}
                              sx={{
                                fontSize: "0.7rem",
                                height: 22,
                                fontWeight: "bold",
                              }}
                            />
                          ) : (
                            <Chip
                              label="Negotiable"
                              size="small"
                              icon={<HandshakeIcon style={{ fontSize: 12 }} />}
                              variant="outlined"
                              sx={{
                                fontSize: "0.7rem",
                                height: 22,
                                color: theme.palette.warning.main,
                                borderColor: theme.palette.warning.main,
                                "& .MuiChip-icon": {
                                  color: theme.palette.warning.main,
                                },
                              }}
                            />
                          )}
                        </TableCell>

                        {/* Actions */}
                        <TableCell sx={cellSx} align="center">
                          <Box
                            sx={{
                              display: "flex",
                              gap: 0.5,
                              justifyContent: "center",
                            }}
                          >
                            <Tooltip title="Edit" arrow>
                              <IconButton
                                size="small"
                                sx={{
                                  color: theme.palette.primary.main,
                                  backgroundColor: alpha(
                                    theme.palette.primary.main,
                                    0.06
                                  ),
                                  borderRadius: 1,
                                  "&:hover": {
                                    backgroundColor: alpha(
                                      theme.palette.primary.main,
                                      0.16
                                    ),
                                  },
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(row);
                                }}
                              >
                                <EditIcon sx={{ fontSize: 15 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete" arrow>
                              <IconButton
                                size="small"
                                sx={{
                                  color: theme.palette.error.main,
                                  backgroundColor: alpha(
                                    theme.palette.error.main,
                                    0.06
                                  ),
                                  borderRadius: 1,
                                  "&:hover": {
                                    backgroundColor: alpha(
                                      theme.palette.error.main,
                                      0.16
                                    ),
                                  },
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(row.ID);
                                }}
                              >
                                <DeleteIcon sx={{ fontSize: 15 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Table Footer */}
          {filteredList.length > 0 && (
            <Box
              sx={{
                px: 2,
                py: 1,
                borderTop: "1px solid",
                borderColor: "divider",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: darkMode ? "#1a1a1a" : "#fafafa",
              }}
            >
              <Typography variant="caption" color="text.secondary">
                {searchQuery
                  ? `Showing ${filteredList.length} of ${totalServices} services`
                  : `${totalServices} service${totalServices !== 1 ? "s" : ""} total`}
              </Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Chip
                  label={`${fixedCount} Fixed`}
                  size="small"
                  color="success"
                  variant="outlined"
                  sx={{ fontSize: "0.68rem", height: 18 }}
                />
                <Chip
                  label={`${negotiableCount} Negotiable`}
                  size="small"
                  variant="outlined"
                  sx={{
                    fontSize: "0.68rem",
                    height: 18,
                    color: theme.palette.warning.main,
                    borderColor: theme.palette.warning.main,
                  }}
                />
              </Box>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
}