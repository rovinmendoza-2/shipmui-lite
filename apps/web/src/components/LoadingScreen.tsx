import { Box, CircularProgress } from "@mui/material";

export function LoadingScreen() {
  return (
    <Box sx={{ minHeight: "60vh", display: "grid", placeItems: "center" }}>
      <CircularProgress size={32} />
    </Box>
  );
}
