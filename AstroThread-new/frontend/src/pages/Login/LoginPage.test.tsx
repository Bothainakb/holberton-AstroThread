import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import type { ReactNode } from "react";

import { LoginPage } from "./LoginPage";
import type { DemoSession } from "../../data/demoAuth";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  requestLoginCode: vi.fn(),
  verifyLoginCode: vi.fn(),
  buildAuthHref: vi.fn(() => "/sign-up"),
  getReturnPath: vi.fn(() => "/my-thread"),
  searchParams: new URLSearchParams(),
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  routes: {
    signUp: "/sign-up",
  },
  useLocation: () => ({
    searchParams: mocks.searchParams,
  }),
}));

vi.mock("../../lib/authRedirect", () => ({
  buildAuthHref: mocks.buildAuthHref,
  getReturnPath: mocks.getReturnPath,
}));

vi.mock("../../data/demoAuth", () => ({
  IS_DEMO_AUTH: true,
  LOGIN_CODE_LENGTH: 6,
  SUSPENDED_MESSAGE:
    "This account is suspended. Contact the AstroThread team for help.",
  requestLoginCode: mocks.requestLoginCode,
  verifyLoginCode: mocks.verifyLoginCode,
}));

vi.mock("../../components/AuthLayout/AuthLayout", () => ({
  AuthLayout: ({
    pageTitle,
    title,
    description,
    footer,
    children,
  }: {
    pageTitle: string;
    title: string;
    description: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
  }) => (
    <main>
      <span>{pageTitle}</span>
      <h1>{title}</h1>
      <div>{description}</div>
      {children}
      {footer}
    </main>
  ),
}));

vi.mock("../../components/Button/Button", () => ({
  Button: ({
    children,
    type,
    isLoading,
    loadingText,
  }: {
    children: ReactNode;
    type?: "button" | "submit";
    isLoading?: boolean;
    loadingText?: string;
  }) => (
    <button type={type ?? "button"} disabled={isLoading}>
      {isLoading ? loadingText : children}
    </button>
  ),
}));

vi.mock("../../components/FormAlert/FormAlert", () => ({
  FormAlert: ({ children }: { children: ReactNode }) => (
    <div role="alert">{children}</div>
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
    type: string;
    value: string;
    error?: string;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  }) => (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
      />
      {error && <p role="alert">{error}</p>}
    </div>
  ),
}));

vi.mock("../../components/VerifyCodeForm/VerifyCodeForm", () => ({
  VerifyCodeForm: ({
    status,
    submitLabel,
    loadingText,
    hint,
    error,
    successMessage,
    onVerify,
    onResend,
    onChangeEmail,
  }: {
    status: string;
    submitLabel: string;
    loadingText: string;
    hint?: string;
    error: string;
    successMessage?: string;
    onVerify: (code: string) => void;
    onResend: () => Promise<boolean>;
    onChangeEmail: () => void;
  }) => {
    const [code, setCode] = useState("");
    const [resendResult, setResendResult] = useState("");

    return (
      <section>
        <label htmlFor="verification-code">Verification code</label>
        <input
          id="verification-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />

        {hint && <p>{hint}</p>}
        {error && <p role="alert">{error}</p>}
        {successMessage && <p role="status">{successMessage}</p>}

        <button
          type="button"
          disabled={status !== "idle"}
          onClick={() => onVerify(code)}
        >
          {status === "submitting" ? loadingText : submitLabel}
        </button>

        <button
          type="button"
          onClick={async () => {
            const result = await onResend();
            setResendResult(result ? "Resend successful" : "Resend failed");
          }}
        >
          Resend code
        </button>

        {resendResult && <p>{resendResult}</p>}

        <button type="button" onClick={onChangeEmail}>
          Change email
        </button>
      </section>
    );
  },
}));

const session: DemoSession = {
  fullName: "Alaa Ali",
  email: "alaa@example.com",
  accountType: "user",
};

function setSearchParams(value = "") {
  mocks.searchParams = new URLSearchParams(value);
}

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setSearchParams();

    mocks.requestLoginCode.mockResolvedValue({ ok: true });
    mocks.verifyLoginCode.mockResolvedValue({
      ok: true,
      session,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the login page", () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("heading", { name: "Log in to AstroThread" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("We’ll email you a one-time code. No password needed."),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Send code" }),
    ).toBeInTheDocument();
  });

  it("renders the sign up link", () => {
    render(<LoginPage />);

    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/sign-up");
  });

  it("prefills the email from the URL", () => {
    setSearchParams("email=alaa%40example.com");

    render(<LoginPage />);

    expect(screen.getByLabelText("Email")).toHaveValue("alaa@example.com");
  });

  it("does not request a code when the email is invalid", () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "invalid-email" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(mocks.requestLoginCode).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("does not request a code when the email is empty", () => {
    render(<LoginPage />);

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(mocks.requestLoginCode).not.toHaveBeenCalled();
  });

  it("requests a login code using the entered email", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await waitFor(() => {
      expect(mocks.requestLoginCode).toHaveBeenCalledWith(
        "alaa@example.com",
      );
    });
  });

  it("shows the verification form after a successful code request", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(
      await screen.findByRole("heading", { name: "Check your email" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Enter the 6-digit code we sent to/),
    ).toBeInTheDocument();

    expect(screen.getByText("alaa@example.com")).toBeInTheDocument();
  });

  it("shows the demo verification hint", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(
      await screen.findByText(
        "Demo: no email is sent. Enter any 6 digits.",
      ),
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

    expect(
      screen.getAllByRole("link", { name: "Create an account" }),
    ).toHaveLength(2);
  });

  it("shows an error when the account is suspended", async () => {
    mocks.requestLoginCode.mockResolvedValue({
      ok: false,
      reason: "suspended",
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(
      await screen.findByText(
        "This account is suspended. Contact the AstroThread team for help.",
      ),
    ).toBeInTheDocument();
  });

  it("shows the service error when requesting a code fails", async () => {
    mocks.requestLoginCode.mockResolvedValue({
      ok: false,
      reason: "error",
      message: "Service unavailable",
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(
      await screen.findByText("Service unavailable"),
    ).toBeInTheDocument();
  });

  it("clears the email error when the email changes", async () => {
    mocks.requestLoginCode.mockResolvedValue({
      ok: false,
      reason: "error",
      message: "Service unavailable",
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    expect(await screen.findByText("Service unavailable")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "new@example.com" },
    });

    expect(screen.queryByText("Service unavailable")).not.toBeInTheDocument();
  });

  it("clears the account problem when the email changes", async () => {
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

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    expect(
      screen.queryByText("No account uses this email."),
    ).not.toBeInTheDocument();
  });

  it("shows an error when the verification code is incorrect", async () => {
    mocks.verifyLoginCode.mockResolvedValue({
      ok: false,
      message: "Incorrect verification code",
    });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "123456" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Incorrect verification code");
  });

  it("verifies the code using the entered email and code", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "123456" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    await waitFor(() => {
      expect(mocks.verifyLoginCode).toHaveBeenCalledWith(
        "alaa@example.com",
        "123456",
      );
    });
  });

  it("shows a success message after successful login", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "123456" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(
      await screen.findByRole("status"),
    ).toHaveTextContent("Logged in as Alaa Ali.");
  });

  it("redirects after successful login", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "123456" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    await waitFor(
      () => {
        expect(mocks.navigate).toHaveBeenCalledWith("/my-thread");
      },
      { timeout: 2500 },
    );

    expect(mocks.getReturnPath).toHaveBeenCalledWith(mocks.searchParams);
  });

  it("resends the login code using the same email", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.click(screen.getByRole("button", { name: "Resend code" }));

    await waitFor(() => {
      expect(mocks.requestLoginCode).toHaveBeenCalledTimes(2);
    });

    expect(mocks.requestLoginCode).toHaveBeenLastCalledWith(
      "alaa@example.com",
    );

    expect(
      await screen.findByText("Resend successful"),
    ).toBeInTheDocument();
  });

  it("shows a failed resend result when requesting another code fails", async () => {
    mocks.requestLoginCode
      .mockResolvedValueOnce({ ok: true })
      .mockResolvedValueOnce({
        ok: false,
        reason: "error",
        message: "Service unavailable",
      });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.click(screen.getByRole("button", { name: "Resend code" }));

    expect(
      await screen.findByText("Resend failed"),
    ).toBeInTheDocument();
  });

  it("returns to the email form when Change email is clicked", async () => {
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.click(screen.getByRole("button", { name: "Change email" }));

    expect(
      screen.getByRole("heading", { name: "Log in to AstroThread" }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Email")).toHaveValue("alaa@example.com");
  });

  it("uses the return path from the URL after successful login", async () => {
    setSearchParams("returnTo=%2Fprofile");

    mocks.getReturnPath.mockReturnValue("/profile");

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alaa@example.com" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Send code" }));

    await screen.findByRole("heading", { name: "Check your email" });

    fireEvent.change(screen.getByLabelText("Verification code"), {
      target: { value: "123456" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    await waitFor(
      () => {
        expect(mocks.navigate).toHaveBeenCalledWith("/profile");
      },
      { timeout: 2500 },
    );
  });
});
