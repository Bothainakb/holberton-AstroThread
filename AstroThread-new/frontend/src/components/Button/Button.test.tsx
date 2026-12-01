import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { Button } from "./Button";

afterEach(() => {
  cleanup();
});

describe("Button", () => {
  it("renders its children", () => {
    render(<Button>Click me</Button>);

    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("uses button as the default type", () => {
    render(<Button>Submit</Button>);

    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("uses the primary variant by default", () => {
    render(<Button>Primary</Button>);

    expect(screen.getByRole("button")).toHaveClass("button--primary");
  });

  it("applies the secondary variant", () => {
    render(<Button variant="secondary">Secondary</Button>);

    expect(screen.getByRole("button")).toHaveClass("button--secondary");
  });

  it("applies the text variant", () => {
    render(<Button variant="text">Text</Button>);

    expect(screen.getByRole("button")).toHaveClass("button--text");
  });

  it("applies full width class", () => {
    render(<Button fullWidth>Full width</Button>);

    expect(screen.getByRole("button")).toHaveClass("button--full-width");
  });

  it("disables the button when disabled", () => {
    render(<Button disabled>Disabled</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("shows loading state and disables the button", () => {
    render(<Button isLoading>Save</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    expect(document.querySelector(".button__spinner")).toBeInTheDocument();
  });

  it("shows loading text when provided", () => {
    render(
      <Button isLoading loadingText="Saving...">
        Save
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Saving..." })).toBeInTheDocument();
  });
});
