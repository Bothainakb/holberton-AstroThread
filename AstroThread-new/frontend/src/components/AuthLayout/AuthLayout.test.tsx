import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { AuthLayout } from "./AuthLayout";

afterEach(() => {
  cleanup();
  document.title = "";
});

describe("AuthLayout", () => {
  it("renders the page title", () => {
    render(
      <AuthLayout
        pageTitle="Sign In"
        title="Welcome Back"
        description="Sign in to your account"
      >
        <div>Login form</div>
      </AuthLayout>
    );

    expect(
      screen.getByRole("heading", { name: "Welcome Back" })
    ).toBeInTheDocument();
  });

  it("renders the description", () => {
    render(
      <AuthLayout
        pageTitle="Sign In"
        title="Welcome Back"
        description="Sign in to your account"
      >
        <div>Login form</div>
      </AuthLayout>
    );

    expect(
      screen.getByText("Sign in to your account")
    ).toBeInTheDocument();
  });

  it("renders children inside the layout", () => {
    render(
      <AuthLayout
        pageTitle="Sign In"
        title="Welcome Back"
        description="Sign in"
      >
        <div>Login form content</div>
      </AuthLayout>
    );

    expect(screen.getByText("Login form content")).toBeInTheDocument();
  });

  it("renders the footer when provided", () => {
    render(
      <AuthLayout
        pageTitle="Sign In"
        title="Welcome Back"
        description="Sign in"
        footer={<p>Create an account</p>}
      >
        <div>Login form</div>
      </AuthLayout>
    );

    expect(screen.getByText("Create an account")).toBeInTheDocument();
  });

  it("does not render the footer when not provided", () => {
    render(
      <AuthLayout
        pageTitle="Sign In"
        title="Welcome Back"
        description="Sign in"
      >
        <div>Login form</div>
      </AuthLayout>
    );

    expect(screen.queryByText("Create an account")).not.toBeInTheDocument();
  });

  it("sets the document title", () => {
    render(
      <AuthLayout
        pageTitle="Sign In"
        title="Welcome Back"
        description="Sign in"
      >
        <div>Login form</div>
      </AuthLayout>
    );

    expect(document.title).toBe("Sign In | AstroThread");
  });

  it("focuses the page heading on render", () => {
    render(
      <AuthLayout
        pageTitle="Sign In"
        title="Welcome Back"
        description="Sign in"
      >
        <div>Login form</div>
      </AuthLayout>
    );

    expect(
      screen.getByRole("heading", { name: "Welcome Back" })
    ).toHaveFocus();
  });

  it("updates the document title when pageTitle changes", () => {
    const { rerender } = render(
      <AuthLayout
        pageTitle="Sign In"
        title="Welcome Back"
        description="Sign in"
      >
        <div>Login form</div>
      </AuthLayout>
    );

    rerender(
      <AuthLayout
        pageTitle="Sign Up"
        title="Create Account"
        description="Join AstroThread"
      >
        <div>Sign up form</div>
      </AuthLayout>
    );

    expect(document.title).toBe("Sign Up | AstroThread");
  });
});
