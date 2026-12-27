import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App } from "../App";
import { ColorModeProvider } from "../app/ColorModeProvider";
import { ToastProvider } from "../app/ToastProvider";
import { AuthProvider } from "../app/AuthProvider";
import { createAppTheme } from "../theme";

function renderAt(path: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ColorModeProvider>
        <ToastProvider>
          <MemoryRouter initialEntries={[path]}>
            <AuthProvider>
              <App />
            </AuthProvider>
          </MemoryRouter>
        </ToastProvider>
      </ColorModeProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }), { status: 401, headers: { "content-type": "application/json" } })),
  );
});

describe("app routing", () => {
  it("renders the login page", async () => {
    renderAt("/login");
    expect(await screen.findByRole("button", { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it("renders the registration form", async () => {
    renderAt("/register");
    expect(await screen.findByRole("button", { name: /create account/i })).toBeInTheDocument();
  });

  it("redirects unauthenticated users from /app to the login page", async () => {
    renderAt("/app");
    await waitFor(() => expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument());
  });

  it("shows a 404 page for unknown routes", async () => {
    renderAt("/does-not-exist");
    expect(await screen.findByText(/this page does not exist/i)).toBeInTheDocument();
  });

  it("builds distinct light and dark themes", () => {
    expect(createAppTheme("light").palette.mode).toBe("light");
    expect(createAppTheme("dark").palette.background.default).not.toBe(createAppTheme("light").palette.background.default);
  });
});
