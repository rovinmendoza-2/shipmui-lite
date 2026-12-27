import { Navigate, Route, Routes } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { AppShell } from "./layouts/AppShell";
import { ItemsPage } from "./pages/app/ItemsPage";

function NotFound() {
  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center" }}>
      <Box>
        <Typography variant="h3">404</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          This page does not exist.
        </Typography>
        <Button href="/" variant="contained">
          Go home
        </Button>
      </Box>
    </Box>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<ItemsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
