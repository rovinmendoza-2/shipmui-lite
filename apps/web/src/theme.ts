import { createTheme, alpha, type PaletteMode, type Theme } from "@mui/material/styles";

const FONT_STACK = "'Inter Variable', Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const SIDEBAR_WIDTH = 264;

/** Builds the ShipMUI theme for the given color mode. */
export function createAppTheme(mode: PaletteMode): Theme {
  const isLight = mode === "light";

  const border = isLight ? "#e2e8f0" : "#1e293b";
  const backgroundDefault = isLight ? "#f8fafc" : "#0b1120";
  const backgroundPaper = isLight ? "#ffffff" : "#111827";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isLight ? "#4f46e5" : "#818cf8",
        dark: "#4338ca",
        light: "#818cf8",
        contrastText: "#ffffff",
      },
      secondary: { main: "#0ea5e9" },
      success: { main: isLight ? "#059669" : "#34d399" },
      warning: { main: isLight ? "#d97706" : "#fbbf24" },
      error: { main: isLight ? "#dc2626" : "#f87171" },
      info: { main: isLight ? "#0284c7" : "#38bdf8" },
      background: { default: backgroundDefault, paper: backgroundPaper },
      text: {
        primary: isLight ? "#0f172a" : "#e2e8f0",
        secondary: isLight ? "#64748b" : "#94a3b8",
      },
      divider: border,
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: FONT_STACK,
      h1: { fontWeight: 800, letterSpacing: "-0.03em" },
      h2: { fontWeight: 800, letterSpacing: "-0.025em" },
      h3: { fontWeight: 700, letterSpacing: "-0.02em" },
      h4: { fontWeight: 700, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700, letterSpacing: "-0.015em" },
      h6: { fontWeight: 600, letterSpacing: "-0.01em" },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { textTransform: "none", fontWeight: 600 },
      overline: { fontWeight: 600, letterSpacing: "0.08em" },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { WebkitFontSmoothing: "antialiased" },
          "*::-webkit-scrollbar": { width: 8, height: 8 },
          "*::-webkit-scrollbar-thumb": { backgroundColor: isLight ? "#cbd5e1" : "#334155", borderRadius: 8 },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 8, paddingInline: 16 },
          outlined: { borderColor: border },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { backgroundImage: "none" },
          outlined: { borderColor: border },
        },
      },
      MuiCard: {
        defaultProps: { variant: "outlined" },
        styleOverrides: { root: { borderColor: border, boxShadow: "none" } },
      },
      MuiCardContent: {
        styleOverrides: { root: { "&:last-child": { paddingBottom: 20 } } },
      },
      MuiTextField: {
        defaultProps: { size: "small" },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { borderRadius: 8, backgroundColor: isLight ? "#ffffff" : alpha("#0b1120", 0.4) },
          notchedOutline: { borderColor: border },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: border },
          head: {
            fontWeight: 600,
            fontSize: 12,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            color: isLight ? "#64748b" : "#94a3b8",
            backgroundColor: isLight ? "#f8fafc" : "#0f172a",
            whiteSpace: "nowrap",
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 600, borderRadius: 6 } },
      },
      MuiDialog: {
        styleOverrides: { paper: { borderRadius: 14, border: `1px solid ${border}` } },
      },
      MuiTooltip: {
        styleOverrides: { tooltip: { fontSize: 12, borderRadius: 6 } },
      },
      MuiListItemButton: {
        styleOverrides: { root: { borderRadius: 8 } },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: "inherit" },
      },
    },
  });
}
