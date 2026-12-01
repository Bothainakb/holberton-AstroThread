import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LoginPage } from "./LoginPage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  requestLoginCode: vi.fn(),
  verifyLoginCode: vi.fn(),
  searchParams: new URLSearchParams(),
}));

vi.mock("../../lib/router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/router")>();

  return {
    ...actual,
    navigate: mocks.navigate,
    useLocation: () => ({
      ...actual.useLocation(),
      searchParams: mocks.searchParams,
    }),
  };
});

vi.mock("../../data/demoAuth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../data/demoAuth")>();

  return {
    ...actual,
    IS_DEMO_AUTH: true,
    LOGIN_CODE_LENGTH: 6,
    requestLoginCode: mocks.requestLoginCode,
    verifyLoginCode: mocks.verifyLoginCode,
  };
});

describe("LoginPage integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.searchParams = new URLSearchParams();

    mocks.requestLoginCode.mockResolvedValue({ ok: true });

    mocks.verifyLoginCode.mockResolvedValue({
      ok: true,
      session: {
        fullName: "Jane Smith",
        email: "jane@example.com",
        accountType: "user",
      },
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("shows the login form and email field", () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("heading", { name: "Log in to AstroThread" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Email")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Send code" }),
    ).toBeInTheDocument();
  });

  it("shows a validation error when the email is invalid", async () => {
    render(<LoginPage />);

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(
      await screen.findByText("Enter your email address."),
    ).toBeInTheDocument();

    expect(mocks.requestLoginCode).not.toHaveBeenCalled();
  });

  it("requests a login code and displays the verification form", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(mocks.requestLoginCode).toHaveBeenCalledWith("jane@example.com");

    expect(
      await screen.findByText(/Enter the 6-digit code/i),
    ).toBeInTheDocument();
  });

  it("shows an error when the email has no account", async () => {
    mocks.requestLoginCode.mockResolvedValue({
      ok: false,
      reason: "no-account",
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "unknown@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(
      await screen.findByText("No account uses this email."),
    ).toBeInTheDocument();
  });
});
