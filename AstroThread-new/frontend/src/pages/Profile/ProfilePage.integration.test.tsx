import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import { ProfilePage } from "./ProfilePage";

const mocks = vi.hoisted(() => ({
  getCurrentSession: vi.fn(),
  updateFullName: vi.fn(),
  deleteAccount: vi.fn(),
  signOut: vi.fn(),
  getMyThread: vi.fn(),
  getReadPaperIds: vi.fn(),
  clearRecentSearches: vi.fn(),
  getRecentSearches: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("../../data/demoAuth", () => ({
  DEMO_ADMIN_EMAIL: "admin@astrothread.demo",
  getCurrentSession: mocks.getCurrentSession,
  updateFullName: mocks.updateFullName,
  deleteAccount: mocks.deleteAccount,
  signOut: mocks.signOut,
}));

vi.mock("../../data/myThread", () => ({
  getMyThread: mocks.getMyThread,
  getReadPaperIds: mocks.getReadPaperIds,
}));

vi.mock("../../lib/recentSearches", () => ({
  clearRecentSearches: mocks.clearRecentSearches,
  getRecentSearches: mocks.getRecentSearches,
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  routes: {
    home: "/",
    search: "/search",
    myThread: "/my-thread",
    signIn: "/sign-in",
  },
}));

vi.mock("../../components/SiteHeader/SiteHeader", () => ({
  SiteHeader: ({ search }: { search?: ReactNode }) => (
    <header>
      <span>Site Header</span>
      {search}
    </header>
  ),
}));

vi.mock("../../components/SiteFooter/SiteFooter", () => ({
  SiteFooter: () => <footer>Site Footer</footer>,
}));

vi.mock("../../components/SearchBox/SearchBox", () => ({
  SearchBox: ({
    value,
    onValueChange,
    onSearch,
  }: {
    value: string;
    onValueChange: (value: string) => void;
    onSearch: (value: string) => void;
  }) => (
    <div>
      <input
        aria-label="Search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <button onClick={() => onSearch(value)}>Search</button>
    </div>
  ),
}));

vi.mock("../../components/Button/Button", () => ({
  Button: ({
    children,
    ...props
  }: ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props}>{children}</button>
  ),
}));

vi.mock("../../components/FormAlert/FormAlert", () => ({
  FormAlert: ({
    title,
    children,
  }: {
    title?: string;
    children?: ReactNode;
  }) => (
    <div role="alert">
      {title && <strong>{title}</strong>}
      {children}
    </div>
  ),
}));

describe("ProfilePage integration", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  function setupLoggedInUser() {
    mocks.getCurrentSession.mockReturnValue({
      fullName: "Alaa Ali",
      email: "alaa@example.com",
      accountType: "user",
    });

    mocks.getMyThread.mockReturnValue({
      topics: [{ topic: "Black Holes" }],
      journey: [
        { type: "search", query: "Black Holes" },
        { type: "paper", paperId: "paper-1" },
        { type: "search", query: "Exoplanets" },
      ],
    });

    mocks.getReadPaperIds.mockReturnValue(
      new Set(["paper-1", "paper-2"]),
    );

    mocks.getRecentSearches.mockReturnValue([
      "Black Holes",
      "Exoplanets",
    ]);
  }

  it("renders the login message when the user is signed out", () => {
    mocks.getCurrentSession.mockReturnValue(null);

    render(<ProfilePage />);

    expect(
      screen.getByRole("heading", { name: "Profile" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Log in to see your account details and activity.",
      ),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Log in" }),
    ).toHaveAttribute("href", "/sign-in");
  });

  it("renders the profile information for a logged-in user", () => {
    setupLoggedInUser();

    render(<ProfilePage />);

    expect(
      screen.getByRole("heading", { name: "Profile" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Alaa Ali")).toBeInTheDocument();
    expect(screen.getByText("alaa@example.com")).toBeInTheDocument();
    expect(screen.getByText("Standard account")).toBeInTheDocument();
    expect(screen.getByText("AA")).toBeInTheDocument();
  });

  it("renders the activity statistics", () => {
    setupLoggedInUser();

    render(<ProfilePage />);

    const activitySection = screen
      .getByRole("heading", { name: "Activity" })
      .closest("section");

    expect(activitySection).not.toBeNull();

    expect(within(activitySection!).getByText("Saved topics")).toBeInTheDocument();
    expect(within(activitySection!).getByText("Papers read")).toBeInTheDocument();
    expect(within(activitySection!).getByText("Searches")).toBeInTheDocument();

    const values = within(activitySection!).getAllByRole("definition");

    expect(values[0]).toHaveTextContent("1");
    expect(values[1]).toHaveTextContent("2");
    expect(values[2]).toHaveTextContent("2");
  });

  it("updates the document title", () => {
    setupLoggedInUser();

    render(<ProfilePage />);

    expect(document.title).toBe("Profile | AstroThread");
  });

  it("updates the user's full name", async () => {
    setupLoggedInUser();

    mocks.updateFullName.mockResolvedValue({
      fullName: "Alaa Updated",
      email: "alaa@example.com",
      accountType: "user",
    });

    render(<ProfilePage />);

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "Alaa Updated" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save changes" }),
    );

    await waitFor(() => {
      expect(mocks.updateFullName).toHaveBeenCalledWith(
        "alaa@example.com",
        "Alaa Updated",
      );
    });

    expect(
      await screen.findByText("Your name was saved."),
    ).toBeInTheDocument();

    expect(screen.getByText("Alaa Updated")).toBeInTheDocument();
  });

  it("shows a validation error when the name is too short", () => {
    setupLoggedInUser();

    render(<ProfilePage />);

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "A" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save changes" }),
    );

    expect(
      screen.getByText("Enter at least 2 characters."),
    ).toBeInTheDocument();

    expect(mocks.updateFullName).not.toHaveBeenCalled();
  });

  it("shows an error when updating the name fails", async () => {
    setupLoggedInUser();

    mocks.updateFullName.mockRejectedValue(
      new Error("Unable to update profile."),
    );

    render(<ProfilePage />);

    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "New Name" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save changes" }),
    );

    expect(
      await screen.findByText("Unable to update profile."),
    ).toBeInTheDocument();
  });

  it("clears recent search history", () => {
    setupLoggedInUser();

    render(<ProfilePage />);

    expect(
      screen.getByText("2 recent searches are saved on this device."),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Clear search history",
      }),
    );

    expect(mocks.clearRecentSearches).toHaveBeenCalled();

    expect(
      screen.getByText("No recent searches are saved on this device."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("status"),
    ).toHaveTextContent("Search history cleared.");
  });

  it("logs out the user and navigates to home", () => {
    setupLoggedInUser();

    render(<ProfilePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Log out" }),
    );

    expect(mocks.signOut).toHaveBeenCalled();
    expect(mocks.navigate).toHaveBeenCalledWith("/");
  });

  it("shows the account deletion confirmation", () => {
    setupLoggedInUser();

    render(<ProfilePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Delete account" }),
    );

    expect(
      screen.getByText("Delete your account?"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Yes, delete my account",
      }),
    ).toBeInTheDocument();
  });

  it("cancels account deletion", () => {
    setupLoggedInUser();

    render(<ProfilePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Delete account" }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Cancel" }),
    );

    expect(
      screen.queryByText("Delete your account?"),
    ).not.toBeInTheDocument();

    expect(mocks.deleteAccount).not.toHaveBeenCalled();
  });

  it("deletes the account and navigates to home", async () => {
    setupLoggedInUser();
    mocks.deleteAccount.mockResolvedValue(undefined);

    render(<ProfilePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Delete account" }),
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Yes, delete my account",
      }),
    );

    await waitFor(() => {
      expect(mocks.deleteAccount).toHaveBeenCalledWith(
        "alaa@example.com",
      );
    });

    await waitFor(() => {
      expect(mocks.navigate).toHaveBeenCalledWith("/");
    });
  });

  it("prevents the demo admin from deleting the account", () => {
    mocks.getCurrentSession.mockReturnValue({
      fullName: "Demo Admin",
      email: "admin@astrothread.demo",
      accountType: "admin",
    });

    mocks.getMyThread.mockReturnValue({
      topics: [],
      journey: [],
    });

    mocks.getReadPaperIds.mockReturnValue(new Set());
    mocks.getRecentSearches.mockReturnValue([]);

    render(<ProfilePage />);

    expect(
      screen.getByText("Admin account"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Delete account" }),
    ).toBeDisabled();

    expect(
      screen.getByText("The demo admin account can’t be deleted."),
    ).toBeInTheDocument();
  });
});
