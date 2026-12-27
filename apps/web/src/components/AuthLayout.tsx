import type { ReactNode } from "react";
import { Box, Card, CardContent, IconButton, Stack, Typography, alpha, useTheme } from "@mui/material";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import { useColorMode } from "../app/ColorModeProvider";
import { Logo } from "./Logo";

export function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  const { mode, toggleMode } = useColorMode();
  const theme = useTheme();
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
        backgroundImage: `radial-gradient(700px 360px at 50% -10%, ${alpha(theme.palette.primary.main, 0.16)}, transparent 70%)`,
      }}
    >
      <Stack direction="row" sx={{ p: 2.5, justifyContent: "space-between", alignItems: "center" }}>
        <Logo />
        <IconButton onClick={toggleMode} aria-label="Toggle color mode" size="small">
          {mode === "light" ? <DarkModeOutlinedIcon fontSize="small" /> : <LightModeOutlinedIcon fontSize="small" />}
        </IconButton>
      </Stack>
      <Box sx={{ flex: 1, display: "grid", placeItems: "center", px: 2, pb: 6 }}>
        <Box sx={{ width: "100%", maxWidth: 440 }}>
          <Card>
            <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
              <Typography variant="h5" component="h1" sx={{ mb: 0.5 }}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {subtitle}
                </Typography>
              )}
              {children}
            </CardContent>
          </Card>
          {footer && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center", mt: 2.5 }}>
              {footer}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
}
