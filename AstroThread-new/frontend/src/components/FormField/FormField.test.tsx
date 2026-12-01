import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import {
  TextField,
  PasswordField,
  CheckboxField,
  SelectField,
} from "./FormField";

afterEach(() => {
  cleanup();
});

describe("TextField", () => {
  it("renders the label and input", () => {
    render(<TextField id="email" label="Email" />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("uses text as the default input type", () => {
    render(<TextField id="name" label="Name" />);

    expect(screen.getByLabelText("Name")).toHaveAttribute("type", "text");
  });

  it("supports email input type", () => {
    render(<TextField id="email" label="Email" type="email" />);

    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
  });

  it("renders hint and error messages", () => {
    render(
      <TextField
        id="email"
        label="Email"
        hint="Enter your email"
        error="Invalid email"
      />
    );

    expect(screen.getByText("Enter your email")).toBeInTheDocument();
    expect(screen.getByText("Invalid email")).toBeInTheDocument();
  });

  it("sets invalid state and description references when an error exists", () => {
    render(
      <TextField
        id="email"
        label="Email"
        hint="Enter your email"
        error="Invalid email"
      />
    );

    const input = screen.getByLabelText("Email");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute(
      "aria-describedby",
      "email-hint email-error"
    );
  });
});

describe("PasswordField", () => {
  it("renders a password input by default", () => {
    render(<PasswordField id="password" label="Password" />);

    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "type",
      "password"
    );
  });

  it("shows the password when the toggle button is clicked", () => {
    render(<PasswordField id="password" label="Password" />);

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));

    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
  });

  it("hides the password when the toggle button is clicked again", () => {
    render(<PasswordField id="password" label="Password" />);

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));

    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "type",
      "password"
    );
  });

  it("disables the toggle button when the input is disabled", () => {
    render(<PasswordField id="password" label="Password" disabled />);

    expect(
      screen.getByRole("button", { name: "Show password" })
    ).toBeDisabled();
  });
});

describe("CheckboxField", () => {
  it("renders a checkbox with its label", () => {
    render(<CheckboxField id="terms" label="Accept terms" />);

    expect(screen.getByLabelText("Accept terms")).toBeInTheDocument();
  });

  it("updates its checked state when clicked", () => {
    render(<CheckboxField id="terms" label="Accept terms" />);

    const checkbox = screen.getByLabelText("Accept terms");

    fireEvent.click(checkbox);

    expect(checkbox).toBeChecked();
  });
});

describe("SelectField", () => {
  const options = [
    { value: "physics", label: "Physics" },
    { value: "astronomy", label: "Astronomy" },
  ];

  it("renders the label and options", () => {
    render(
      <SelectField id="topic" label="Topic" options={options} />
    );

    expect(screen.getByLabelText("Topic")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Physics" })).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Astronomy" })
    ).toBeInTheDocument();
  });

  it("updates the selected value", () => {
    render(
      <SelectField id="topic" label="Topic" options={options} />
    );

    const select = screen.getByLabelText("Topic");

    fireEvent.change(select, { target: { value: "astronomy" } });

    expect(select).toHaveValue("astronomy");
  });

  it("renders hint and error messages", () => {
    render(
      <SelectField
        id="topic"
        label="Topic"
        options={options}
        hint="Choose a topic"
        error="Topic is required"
      />
    );

    expect(screen.getByText("Choose a topic")).toBeInTheDocument();
    expect(screen.getByText("Topic is required")).toBeInTheDocument();
    expect(screen.getByLabelText("Topic")).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });
});
