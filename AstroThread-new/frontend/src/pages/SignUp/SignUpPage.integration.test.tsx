import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SignUpPage } from "./SignUpPage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  requestSignUpCode: vi.fn(),
  verifySignUpCode: vi.fn(),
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
    requestSignUpCode: mocks.requestSignUpCode,
    verifySignUpCode: mocks.verifySignUpCode,
  };
});

describe("SignUpPage integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.searchParams = new URLSearchParams();

    mocks.requestSignUpCode.mockResolvedValue({ ok: true });

    mocks.verifySignUpCode.mockResolvedValue({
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
  });

  it("renders the sign-up form", () => {
    render(<SignUpPage />);

    expect(
      screen.getByRole("heading", { name: "Create your account" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Full name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Send code" }),
    ).toBeInTheDocument();
  });

  it("loads the email from the URL", () => {
    mocks.searchParams = new URLSearchParams("email=jane@example.com");

    render(<SignUpPage />);

    expect(screen.getByLabelText("Email")).toHaveValue("jane@example.com");
  });

  it("shows validation errors when the form is incomplete", async () => {
    render(<SignUpPage />);

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(await screen.findByText(/full name/i)).toBeInTheDocument();
    expect(screen.getByText("Enter your email address.")).toBeInTheDocument();

    expect(mocks.requestSignUpCode).not.toHaveBeenCalled();
  });

  it("requests a sign-up code and displays the verification form", async () => {
    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Jane Smith" },
    });

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await waitFor(() => {
      expect(mocks.requestSignUpCode).toHaveBeenCalledWith(
        "jane@example.com",
        "Jane Smith",
      );
    });

    expect(
      await screen.findByText(/Enter the 6-digit code/i),
    ).toBeInTheDocument();
  });

  it("shows an error when the email already exists", async () => {
    mocks.requestSignUpCode.mockResolvedValue({
      ok: false,
      reason: "exists",
    });

    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Jane Smith" },
    });

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(
      await screen.findByText("An account already uses this email."),
    ).toBeInTheDocument();
  });

  it("shows a verification error when the code is invalid", async () => {
    mocks.verifySignUpCode.mockResolvedValue({
      ok: false,
      message: "Invalid verification code.",
    });

    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Jane Smith" },
    });

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByText(/Enter the 6-digit code/i);

    fireEvent.change(screen.getByLabelText("Digit 1"), {
      target: { value: "1" },
    });
    fireEvent.change(screen.getByLabelText("Digit 2"), {
      target: { value: "2" },
    });
    fireEvent.change(screen.getByLabelText("Digit 3"), {
      target: { value: "3" },
    });
    fireEvent.change(screen.getByLabelText("Digit 4"), {
      target: { value: "4" },
    });
    fireEvent.change(screen.getByLabelText("Digit 5"), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText("Digit 6"), {
      target: { value: "6" },
    });

    await waitFor(() => {
      expect(mocks.verifySignUpCode).toHaveBeenCalledWith(
        "Jane Smith",
        "jane@example.com",
        "123456",
      );
    });

    expect(
      await screen.findByText("Invalid verification code."),
    ).toBeInTheDocument();
  });

  it("returns to the details form when changing email", async () => {
    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Jane Smith" },
    });

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "jane@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByText(/Enter the 6-digit code/i);

    fireEvent.click(
      screen.getByRole("button", { name: "Use a different email" }),
    );

    expect(
      screen.getByRole("heading", { name: "Create your account" }),
    ).toBeInTheDocument();
  });
});
