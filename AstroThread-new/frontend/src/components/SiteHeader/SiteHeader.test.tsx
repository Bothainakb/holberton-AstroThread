import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SiteHeader } from "./SiteHeader";

const mocks = vi.hoisted(() => ({
  pathname: "/search",
  getCurrentSession: vi.fn(),
  signOut: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("../../data/demoAuth", () => ({
  getCurrentSession: mocks.getCurrentSession,
  signOut: mocks.signOut,
}));

vi.mock("../../lib/router", () => ({
  routes: {
    home: "/",
    signIn: "/sign-in",
    signUp: "/sign-up",
    admin: "/admin",
    profile: "/profile",
    myThread: "/my-thread",
  },
  navigate: mocks.navigate,
  useLocation: () => ({ pathname: mocks.pathname }),
}));

const userSession = {
  fullName: "Alaa Ali",
  email: "alaa@example.com",
  accountType: "user",
};

const adminSession = {
  fullName: "Admin User",
  email: "admin@example.com",
  accountType: "admin",
};

beforeEach(() => {
  mocks.pathname = "/search";
  mocks.getCurrentSession.mockReturnValue(null);
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("SiteHeader", () => {
  it("renders the header", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("hides the brand on the home page by default", () => {
    mocks.pathname = "/";

    render(<SiteHeader />);

    expect(
      screen.queryByText("AstroThread")
    ).not.toBeInTheDocument();
  });

  it("shows the brand on other pages", () => {
    render(<SiteHeader />);

    expect(screen.getByText("AstroThread")).toBeInTheDocument();
    expect(screen.getByText("Research Explorer")).toBeInTheDocument();
  });

  it("shows the brand when showBrand is true", () => {
    mocks.pathname = "/";

    render(<SiteHeader showBrand />);

    expect(screen.getByText("AstroThread")).toBeInTheDocument();
  });

  it("hides the brand when showBrand is false", () => {
    render(<SiteHeader showBrand={false} />);

    expect(
      screen.queryByText("AstroThread")
    ).not.toBeInTheDocument();
  });

  it("renders the search content when provided", () => {
    render(
      <SiteHeader search={<input aria-label="Header search" />} />
    );

    expect(screen.getByRole("textbox", { name: "Header search" }))
      .toBeInTheDocument();
  });

  it("shows the Log in link when there is no session", () => {
    render(<SiteHeader />);

    expect(
      screen.getByRole("link", { name: "Log in" })
    ).toHaveAttribute("href", "/sign-in");
  });

  it("shows Cancel on authentication pages", () => {
    mocks.pathname = "/sign-up";

    render(<SiteHeader />);

    expect(
      screen.getByRole("link", { name: "Cancel" })
    ).toHaveAttribute("href", "/");
  });

  it("shows My Thread and account menu for a signed-in user", () => {
    mocks.getCurrentSession.mockReturnValue(userSession);

    render(<SiteHeader />);

    expect(
      screen.getByRole("link", { name: "My Thread" })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Account menu for Alaa Ali" })
    ).toHaveTextContent("AA");
  });

  it("opens the account menu when clicked", () => {
    mocks.getCurrentSession.mockReturnValue(userSession);

    render(<SiteHeader />);

    fireEvent.click(
      screen.getByRole("button", { name: "Account menu for Alaa Ali" })
    );

    expect(screen.getByText("Alaa Ali")).toBeInTheDocument();
    expect(screen.getByText("alaa@example.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Profile" })).toBeInTheDocument();
    const menu = screen.getByRole("button", {
    name: "Account menu for Alaa Ali",
    }).parentElement;

    expect(menu?.querySelector('a[href="/my-thread"]')).toBeInTheDocument();
  });

  it("closes the account menu when Escape is pressed", () => {
    mocks.getCurrentSession.mockReturnValue(userSession);

    render(<SiteHeader />);

    const menuButton = screen.getByRole("button", {
      name: "Account menu for Alaa Ali",
    });

    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(document, { key: "Escape" });

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
  });

  it("shows the Admin dashboard for an admin user", () => {
    mocks.getCurrentSession.mockReturnValue(adminSession);

    render(<SiteHeader />);

    fireEvent.click(
      screen.getByRole("button", { name: "Account menu for Admin User" })
    );

    expect(
      screen.getByRole("link", { name: "Admin dashboard" })
    ).toHaveAttribute("href", "/admin");

    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("signs out and navigates home when Log out is clicked", () => {
    mocks.getCurrentSession.mockReturnValue(userSession);

    render(<SiteHeader />);

    fireEvent.click(
      screen.getByRole("button", { name: "Account menu for Alaa Ali" })
    );

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));

    expect(mocks.signOut).toHaveBeenCalledOnce();
    expect(mocks.navigate).toHaveBeenCalledWith("/");
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
  });
});
