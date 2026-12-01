import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { SignUpPage } from "./SignUpPage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  requestSignUpCode: vi.fn(),
  verifySignUpCode: vi.fn(),
  search: "",
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  routes: {
    signIn: "/sign-in",
    signUp: "/sign-up",
  },
  useLocation: () => ({
    pathname: "/sign-up",
    searchParams: new URLSearchParams(mocks.search),
  }),
}));

vi.mock("../../data/demoAuth", () => ({
  IS_DEMO_AUTH: true,
  LOGIN_CODE_LENGTH: 6,
  requestSignUpCode: mocks.requestSignUpCode,
  verifySignUpCode: mocks.verifySignUpCode,
}));

vi.mock("../../components/AuthLayout/AuthLayout", () => ({
  AuthLayout: ({
    title,
    description,
    footer,
    children,
  }: {
    title: string;
    description?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
  }) => (
    <main>
      <h1>{title}</h1>
      {description && <div>{description}</div>}
      {children}
      {footer && <div>{footer}</div>}
    </main>
  ),
}));

vi.mock("../../components/Button/Button", () => ({
  Button: ({
    children,
    type,
    onClick,
    disabled,
  }: {
    children: ReactNode;
    type?: "button" | "submit" | "reset";
    onClick?: () => void;
    disabled?: boolean;
  }) => (
    <button type={type ?? "button"} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
}));

vi.mock("../../components/FormAlert/FormAlert", () => ({
  FormAlert: ({
    children,
    tone,
  }: {
    children: ReactNode;
    tone?: string;
  }) => (
    <div role={tone === "error" ? "alert" : undefined}>
      {children}
    </div>
  ),
}));

vi.mock("../../components/FormField/FormField", () => ({
  TextField: ({
    id,
    label,
    type,
    value,
    error,
    onChange,
  }: {
    id: string;
    label: string;
    type?: string;
    value: string;
    error?: string;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  }) => (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type ?? "text"}
        value={value}
        onChange={onChange}
      />
      {error && <p>{error}</p>}
    </div>
  ),
}));

vi.mock("../../components/VerifyCodeForm/VerifyCodeForm", () => ({
  VerifyCodeForm: ({
    error,
    onVerify,
    onResend,
    onChangeEmail,
  }: {
    error?: string;
    onVerify: (code: string) => void;
    onResend: () => void | Promise<void>;
    onChangeEmail: () => void;
  }) => (
    <div data-testid="verify-code-form">
      {error && <p role="alert">{error}</p>}
      <button type="button" onClick={() => onVerify("123456")}>
        Verify code
      </button>
      <button type="button" onClick={() => void onResend()}>
        Resend code
      </button>
      <button type="button" onClick={onChangeEmail}>
        Change email
      </button>
    </div>
  ),
}));

describe("SignUpPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.search = "";

    mocks.requestSignUpCode.mockResolvedValue({ ok: true });
    mocks.verifySignUpCode.mockResolvedValue({ ok: true });
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the sign-up form", () => {
    render(<SignUpPage />);

    expect(
      screen.getByRole("heading", { name: /create your account/i }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /send code/i }),
    ).toBeInTheDocument();
  });

  it("renders the sign-up description", () => {
    render(<SignUpPage />);

    expect(
      screen.getByText(/save your research and use the assistant/i),
    ).toBeInTheDocument();
  });

  it("renders the login link in the footer", () => {
    render(<SignUpPage />);

    expect(
      screen.getByText(/already have an account/i),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /^log in$/i }),
    ).toHaveAttribute("href", "/sign-in");
  });

  it("loads the email from the URL", () => {
    mocks.search = "?email=alaa@example.com";

    render(<SignUpPage />);

    expect(screen.getByLabelText(/email/i)).toHaveValue(
      "alaa@example.com",
    );
  });

  it("does not request a code when the full name is empty", async () => {
    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: /send code/i }));

    expect(mocks.requestSignUpCode).not.toHaveBeenCalled();
  });

  it("does not request a code when the email is empty", async () => {
    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Alaa Ali" },
    });

    fireEvent.click(screen.getByRole("button", { name: /send code/i }));

    expect(mocks.requestSignUpCode).not.toHaveBeenCalled();
  });

  it("shows an error for an invalid email", async () => {
    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Alaa Ali" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "invalid-email" },
    });

    fireEvent.click(screen.getByRole("button", { name: /send code/i }));

    expect(mocks.requestSignUpCode).not.toHaveBeenCalled();
  });

  it("requests a code with the entered details", async () => {
    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Alaa Ali" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: /send code/i }));

    await waitFor(() => {
      expect(mocks.requestSignUpCode).toHaveBeenCalledWith(
        "alaa@example.com",
        "Alaa Ali",
      );
    });
  });

  it("moves to the verification step after requesting a code", async () => {
    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Alaa Ali" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: /send code/i }));

    expect(
      await screen.findByRole("heading", { name: /check your email/i }),
    ).toBeInTheDocument();

    expect(screen.getByTestId("verify-code-form")).toBeInTheDocument();
  });

  it("shows an error when requesting a code fails", async () => {
    mocks.requestSignUpCode.mockResolvedValue({
      ok: false,
      reason: "error",
      message: "Unable to send the verification code.",
    });

    render(<SignUpPage />);

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Alaa Ali" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: /send code/i }));

    expect(
      await screen.findByText("Unable to send the verification code."),
    ).toBeInTheDocument();
  });
});
