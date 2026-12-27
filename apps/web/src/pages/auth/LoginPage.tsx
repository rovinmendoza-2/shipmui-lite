import { useState } from "react";
import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@shipmui/shared";
import { AuthLayout } from "../../components/AuthLayout";
import { useAuth } from "../../app/AuthProvider";
import { errorMessage } from "../../api/client";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const from = (location.state as { from?: string } | null)?.from ?? "/app";

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  });

  const fillDemo = () => {
    setValue("email", "demo@shipmui.local");
    setValue("password", "Password123!");
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your ShipMUI Lite workspace."
      footer={
        <>
          New here?{" "}
          <Box component={RouterLink} to="/register" sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none" }}>
            Create an account
          </Box>
        </>
      }
    >
      <Stack spacing={2} component="form" onSubmit={onSubmit} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Email" type="email" autoComplete="email" fullWidth {...register("email")} error={!!errors.email} helperText={errors.email?.message} />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          fullWidth
          {...register("password")}
          error={!!errors.password}
          helperText={errors.password?.message}
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
          Seeded demo account:{" "}
          <Box component="button" type="button" onClick={fillDemo} sx={{ border: 0, background: "none", color: "primary.main", cursor: "pointer", p: 0, font: "inherit" }}>
            demo@shipmui.local
          </Box>{" "}
          / Password123!
        </Typography>
      </Stack>
    </AuthLayout>
  );
}
