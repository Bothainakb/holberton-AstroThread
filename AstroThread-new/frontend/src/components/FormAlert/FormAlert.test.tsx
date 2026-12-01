import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { FormAlert } from "./FormAlert";

afterEach(() => {
  cleanup();
});

describe("FormAlert", () => {
  it("renders the message", () => {
    render(<FormAlert tone="error">Something went wrong.</FormAlert>);

    expect(screen.getByText("Something went wrong.")).toBeInTheDocument();
  });

  it("renders the title when provided", () => {
    render(
      <FormAlert tone="error" title="Error">
        Something went wrong.
      </FormAlert>
    );

    expect(screen.getByText("Error")).toBeInTheDocument();
  });

  it("does not render a title when it is not provided", () => {
    const { container } = render(
      <FormAlert tone="error">Something went wrong.</FormAlert>
    );

    expect(
      container.querySelector(".form-alert__title")
    ).not.toBeInTheDocument();
  });

  it("uses alert role for error tone", () => {
    render(<FormAlert tone="error">Error message</FormAlert>);

    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("uses status role for success tone", () => {
    render(<FormAlert tone="success">Success message</FormAlert>);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("does not assign an explicit role for info tone", () => {
    const { container } = render(
      <FormAlert tone="info">Information message</FormAlert>
    );

    expect(container.querySelector(".form-alert")).not.toHaveAttribute("role");
  });

  it("applies the correct tone class", () => {
    const { container } = render(
      <FormAlert tone="success">Success message</FormAlert>
    );

    expect(container.querySelector(".form-alert")).toHaveClass(
      "form-alert--success"
    );
  });
});
