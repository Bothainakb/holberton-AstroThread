import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { VerifyCodeForm } from "./VerifyCodeForm";

const mockOnVerify = vi.fn();
const mockOnResend = vi.fn();
const mockOnChangeEmail = vi.fn();

function renderForm(props = {}) {
  return render(
    <VerifyCodeForm
      status="idle"
      submitLabel="Verify"
      loadingText="Verifying..."
      onVerify={mockOnVerify}
      onResend={mockOnResend}
      onChangeEmail={mockOnChangeEmail}
      {...props}
    />
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
  mockOnResend.mockResolvedValue(true);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("VerifyCodeForm", () => {
  it("renders six code inputs by default", () => {
    renderForm();

    expect(screen.getAllByRole("textbox")).toHaveLength(6);
  });

  it("renders a custom number of code inputs", () => {
    renderForm({ length: 4 });

    expect(screen.getAllByRole("textbox")).toHaveLength(4);
  });

  it("renders the hint when provided", () => {
    renderForm({ hint: "Check your email" });

    expect(screen.getByText("Check your email")).toBeInTheDocument();
  });

  it("renders the submit button", () => {
    renderForm();

    expect(
      screen.getByRole("button", { name: "Verify" })
    ).toBeInTheDocument();
  });

  it("moves focus to the next input after typing a digit", () => {
    renderForm();

    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "1" } });

    expect(inputs[1]).toHaveFocus();
  });

  it("removes non-numeric characters from input", () => {
    renderForm();

    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "a1" } });

    expect(inputs[0]).toHaveValue("1");
  });

  it("calls onVerify when all digits are entered", () => {
    renderForm();

    const inputs = screen.getAllByRole("textbox");

    inputs.forEach((input, index) => {
      fireEvent.change(input, { target: { value: String(index + 1) } });
    });

    expect(mockOnVerify).toHaveBeenCalledWith("123456");
  });

  it("shows an error when submitting an incomplete code", () => {
    renderForm();

    fireEvent.click(screen.getByRole("button", { name: "Verify" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter all 6 digits of the code."
    );
    expect(mockOnVerify).not.toHaveBeenCalled();
  });

  it("calls onChangeEmail when the button is clicked", () => {
    renderForm();

    fireEvent.click(
      screen.getByRole("button", { name: "Use a different email" })
    );

    expect(mockOnChangeEmail).toHaveBeenCalledOnce();
  });

  it("disables code inputs while submitting", () => {
    renderForm({ status: "submitting" });

    screen.getAllByRole("textbox").forEach((input) => {
      expect(input).toBeDisabled();
    });
  });

  it("shows the loading text while submitting", () => {
    renderForm({ status: "submitting" });

    expect(
      screen.getByRole("button", { name: "Verifying..." })
    ).toBeInTheDocument();
  });

  it("shows the success message", () => {
    renderForm({
      status: "success",
      successMessage: "Email verified successfully",
    });

    expect(
      screen.getByText("Email verified successfully")
    ).toBeInTheDocument();
  });

  it("clears the code when an external error is provided", () => {
    const { rerender } = renderForm();

    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "1" } });

    rerender(
      <VerifyCodeForm
        status="idle"
        error="Invalid code"
        submitLabel="Verify"
        loadingText="Verifying..."
        onVerify={mockOnVerify}
        onResend={mockOnResend}
        onChangeEmail={mockOnChangeEmail}
      />
    );

    expect(screen.getAllByRole("textbox")[0]).toHaveValue("");
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid code");
  });

  it("moves to the previous input when Backspace is pressed on an empty input", () => {
    renderForm();

    const inputs = screen.getAllByRole("textbox");
    inputs[1].focus();

    fireEvent.keyDown(inputs[1], { key: "Backspace" });

    expect(inputs[0]).toHaveFocus();
  });

  it("fills the code inputs when a code is pasted", () => {
    renderForm();

    const inputs = screen.getAllByRole("textbox");

    fireEvent.paste(inputs[0], {
      clipboardData: {
        getData: () => "123456",
      },
    });

    expect(
      inputs.map((input) => (input as HTMLInputElement).value)
    ).toEqual(["1", "2", "3", "4", "5", "6"]);

    expect(mockOnVerify).toHaveBeenCalledWith("123456");
  });

  it("shows the resend countdown initially", () => {
    renderForm();

    expect(
      screen.getByRole("button", { name: "Resend code in 30s" })
    ).toBeDisabled();
  });

  it("enables resend after the countdown finishes", async () => {
    vi.useFakeTimers();
    renderForm();

    for (let i = 0; i < 30; i++) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });
    }

    expect(
      screen.getByRole("button", { name: "Resend code" })
    ).toBeEnabled();
  });

  it("shows a success notice after resending", async () => {
    vi.useFakeTimers();
    renderForm();

    for (let i = 0; i < 30; i++) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });
    }

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Resend code" }));
    });

    expect(mockOnResend).toHaveBeenCalledOnce();
    expect(screen.getByText("We sent you a new code.")).toBeInTheDocument();
  });
});
