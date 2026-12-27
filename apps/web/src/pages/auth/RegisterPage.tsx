import { useState } from "react";
import { Alert, Box, Button, Stack, TextField } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@shipmui/shared";
import { AuthLayout } from "../../components/AuthLayout";
import { useAuth } from "../../app/AuthProvider";
import { errorMessage } from "../../api/client";

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema), defaultValues: { name: "", email: "", password: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await registerUser(values);
      navigate("/app", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free and open source. No credit card required."
      footer={
        <>
          Already have an account?{" "}
          <Box component={RouterLink} to="/login" sx={{ color: "primary.main", fontWeight: 600, textDecoration: "none" }}>
            Sign in
          </Box>
        </>
      }
    >
      <Stack spacing={2} component="form" onSubmit={onSubmit} noValidate>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Full name" autoComplete="name" fullWidth {...register("name")} error={!!errors.name} helperText={errors.name?.message} />
        <TextField label="Email" type="email" autoComplete="email" fullWidth {...register("email")} error={!!errors.email} helperText={errors.email?.message} />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          fullWidth
          {...register("password")}
          error={!!errors.password}
          helperText={errors.password?.message ?? "At least 8 characters, with a letter and a number."}
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </Stack>
    </AuthLayout>
  );
}
