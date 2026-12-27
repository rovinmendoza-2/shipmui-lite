import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ITEM_PRIORITY_LABELS,
  ITEM_STATUSES,
  ITEM_STATUS_LABELS,
  type CreateItemInput,
  type ItemDto,
  type ItemPriority,
  type ItemStatus,
  type Paginated,
} from "@shipmui/shared";
import { api, errorMessage } from "../../api/client";
import { useToast } from "../../app/ToastProvider";
import { ItemFormDialog } from "./ItemFormDialog";

const STATUS_COLORS: Record<ItemStatus, "default" | "info" | "success"> = {
  BACKLOG: "default",
  IN_PROGRESS: "info",
  DONE: "success",
};

const PRIORITY_COLORS: Record<ItemPriority, "default" | "warning" | "error"> = {
  LOW: "default",
  MEDIUM: "warning",
  HIGH: "error",
};

export function ItemsPage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ItemStatus | "">("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ItemDto | null>(null);
  const [deleting, setDeleting] = useState<ItemDto | null>(null);

  const query = useQuery({
    queryKey: ["items", { search, status, page, pageSize }],
    queryFn: ({ signal }) =>
      api.get<Paginated<ItemDto>>("/items", { search, status, page: page + 1, pageSize }, signal),
    placeholderData: keepPreviousData,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["items"] });

  const saveMutation = useMutation({
    mutationFn: (values: CreateItemInput) =>
      editing ? api.patch<{ item: ItemDto }>(`/items/${editing.id}`, values) : api.post<{ item: ItemDto }>("/items", values),
    onSuccess: async () => {
      notify(editing ? "Item updated" : "Item created");
      setFormOpen(false);
      setEditing(null);
      await invalidate();
    },
    onError: (err) => notify(errorMessage(err), "error"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete<void>(`/items/${id}`),
    onSuccess: async () => {
      notify("Item deleted");
      setDeleting(null);
      await invalidate();
    },
    onError: (err) => notify(errorMessage(err), "error"),
  });

  const items = query.data?.data ?? [];
  const total = query.data?.pagination.total ?? 0;
  const filtered = search !== "" || status !== "";

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "center" } }}>
        <Box>
          <Typography variant="h5" component="h1">
            Items
          </Typography>
          <Typography variant="body2" color="text.secondary">
            A simple CRUD module scoped to your account. Use it as the template for your own resources.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
          New item
        </Button>
      </Stack>

      <Paper variant="outlined">
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ p: 2 }}>
          <TextField
            placeholder="Search items…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            sx={{ flex: 1 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
              htmlInput: { "aria-label": "Search items" },
            }}
          />
          <TextField
            select
            label="Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as ItemStatus | "");
              setPage(0);
            }}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">All statuses</MenuItem>
            {ITEM_STATUSES.map((s) => (
              <MenuItem key={s} value={s}>
                {ITEM_STATUS_LABELS[s]}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Priority</TableCell>
                <TableCell>Updated</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {query.isLoading &&
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}>
                      <Skeleton height={28} />
                    </TableCell>
                  </TableRow>
                ))}
              {!query.isLoading && query.isError && (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography color="error" sx={{ py: 3, textAlign: "center" }}>
                      {errorMessage(query.error, "Could not load items.")}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {!query.isLoading && !query.isError && items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Stack spacing={1} sx={{ py: 6, alignItems: "center", textAlign: "center" }}>
                      <InboxOutlinedIcon sx={{ fontSize: 40, color: "text.secondary" }} />
                      <Typography variant="subtitle1">{filtered ? "No items match your filters" : "No items yet"}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {filtered ? "Try a different search or status." : "Create your first item to get started."}
                      </Typography>
                      {!filtered && (
                        <Button variant="outlined" startIcon={<AddIcon />} onClick={openCreate}>
                          New item
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              )}
              {items.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {item.title}
                    </Typography>
                    {item.description && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", maxWidth: 420, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.description}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={ITEM_STATUS_LABELS[item.status]} color={STATUS_COLORS[item.status]} variant={item.status === "BACKLOG" ? "outlined" : "filled"} />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={ITEM_PRIORITY_LABELS[item.priority]} color={PRIORITY_COLORS[item.priority]} variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(item.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        aria-label={`Edit ${item.title}`}
                        onClick={() => {
                          setEditing(item);
                          setFormOpen(true);
                        }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" aria-label={`Delete ${item.title}`} onClick={() => setDeleting(item)}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={total}
          page={page}
          rowsPerPage={pageSize}
          rowsPerPageOptions={[5, 10, 25, 50]}
          onPageChange={(_, next) => setPage(next)}
          onRowsPerPageChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(0);
          }}
        />
      </Paper>

      <ItemFormDialog
        open={formOpen}
        item={editing}
        saving={saveMutation.isPending}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={async (values) => {
          await saveMutation.mutateAsync(values).catch(() => undefined);
        }}
      />

      <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete item?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            “{deleting?.title}” will be permanently deleted. This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button color="error" variant="contained" disabled={deleteMutation.isPending} onClick={() => deleting && deleteMutation.mutate(deleting.id)}>
            {deleteMutation.isPending ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
