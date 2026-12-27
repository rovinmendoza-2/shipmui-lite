import { useEffect } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ITEM_PRIORITIES,
  ITEM_PRIORITY_LABELS,
  ITEM_STATUSES,
  ITEM_STATUS_LABELS,
  createItemSchema,
  type CreateItemFormInput,
  type CreateItemInput,
  type ItemDto,
} from "@shipmui/shared";

interface Props {
  open: boolean;
  item: ItemDto | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: CreateItemInput) => Promise<void>;
}

export function ItemFormDialog({ open, item, saving, onClose, onSubmit }: Props) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateItemFormInput, unknown, CreateItemInput>({
    resolver: zodResolver(createItemSchema),
    defaultValues: { title: "", description: "", status: "BACKLOG", priority: "MEDIUM" },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: item?.title ?? "",
        description: item?.description ?? "",
        status: item?.status ?? "BACKLOG",
        priority: item?.priority ?? "MEDIUM",
      });
    }
  }, [open, item, reset]);

  const submit = handleSubmit(async (values) => {
    await onSubmit({ ...values, description: values.description ? values.description : null });
  });

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit} noValidate>
        <DialogTitle>{item ? "Edit item" : "New item"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField label="Title" autoFocus fullWidth {...register("title")} error={!!errors.title} helperText={errors.title?.message} />
            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={3}
              {...register("description")}
              error={!!errors.description}
              helperText={errors.description?.message}
            />
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField select label="Status" fullWidth {...field}>
                    {ITEM_STATUSES.map((status) => (
                      <MenuItem key={status} value={status}>
                        {ITEM_STATUS_LABELS[status]}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <TextField select label="Priority" fullWidth {...field}>
                    {ITEM_PRIORITIES.map((priority) => (
                      <MenuItem key={priority} value={priority}>
                        {ITEM_PRIORITY_LABELS[priority]}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "Saving…" : item ? "Save changes" : "Create item"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
