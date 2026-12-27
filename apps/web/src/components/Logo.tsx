import { Box, Chip, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <Box
      component="svg"
      viewBox="0 0 64 64"
      sx={{ width: size, height: size, display: "block" }}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#4f46e5" />
      <path d="M20 40c4 4 20 4 24 0M22 30l10-12 10 12" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Box>
  );
}

export function Logo({ to = "/", size = 32, badge = true }: { to?: string; size?: number; badge?: boolean }) {
  return (
    <Box component={RouterLink} to={to} sx={{ display: "inline-flex", alignItems: "center", gap: 1.25, textDecoration: "none", color: "text.primary" }}>
      <LogoMark size={size} />
      <Typography component="span" sx={{ fontWeight: 800, fontSize: size * 0.6, letterSpacing: "-0.02em" }}>
        Ship<span style={{ color: "#6366f1" }}>MUI</span>
      </Typography>
      {badge && <Chip label="Lite" size="small" color="primary" variant="outlined" sx={{ height: 20, fontSize: 11 }} />}
    </Box>
  );
}
