import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ButtonHTMLAttributes, ReactNode } from "react";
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
  navigate: vi.fn(),
  getMyThread: vi.fn(),
  getReadPaperIds: vi.fn(),
  getRecentSearches: vi.fn(),
  clearRecentSearches: vi.fn(),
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

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  routes: {
    home: "/",
    search: "/search",
    signIn: "/sign-in",
    myThread: "/my-thread",
  },
}));

vi.mock("../../lib/recentSearches", () => ({
  getRecentSearches: mocks.getRecentSearches,
  clearRecentSearches: mocks.clearRecentSearches,
}));

vi.mock("../../components/SiteHeader/SiteHeader", () => ({
  SiteHeader: ({ search }: { search?: ReactNode }) => (
    <header>
      Site Header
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
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value);
      }}
    >
      <input
        aria-label="Search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <button type="submit">Search</button>
    </form>
  ),
}));

vi.mock("../../components/Button/Button", () => ({
  Button: ({
    children,
    type = "button",
    ...props
  }: ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: string;
  }) => (
    <button type={type} {...props}>
      {children}
    </button>
  ),
}));

vi.mock("../../components/FormAlert/FormAlert", () => ({
  FormAlert: ({
    children,
    title,
  }: {
    children?: ReactNode;
    title?: string;
    tone?: string;
  }) => (
    <div role="alert">
      {title && <strong>{title}</strong>}
      {children}
    </div>
  ),
}));

const userSession = {
  email: "user@example.com",
  fullName: "Alaa Ali",
  accountType: "user" as const,
};

function setupLoggedInUser() {
  mocks.getCurrentSession.mockReturnValue(userSession);
  mocks.getMyThread.mockReturnValue({
    topics: [],
    journey: [],
  });
  mocks.getReadPaperIds.mockReturnValue(new Set());
  mocks.getRecentSearches.mockReturnValue([]);
}

beforeEach(() => {
  vi.clearAllMocks();
  setupLoggedInUser();
  mocks.updateFullName.mockResolvedValue(userSession);
  mocks.deleteAccount.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
});

describe("ProfilePage", () => {
  it("renders the signed-out message", () => {
    mocks.getCurrentSession.mockReturnValue(null);

    render(<ProfilePage />);

    expect(
      screen.getByText("Log in to see your account details and activity."),
    ).toBeInTheDocument();
  });

  it("renders the login link when signed out", () => {
    mocks.getCurrentSession.mockReturnValue(null);

    render(<ProfilePage />);

    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute(
      "href",
      "/sign-in",
    );
  });

  it("updates the document title", () => {
    render(<ProfilePage />);

    expect(document.title).toBe("Profile | AstroThread");
  });

  it("renders the site header and footer", () => {
    render(<ProfilePage />);

    expect(screen.getByText("Site Header")).toBeInTheDocument();
    expect(screen.getByText("Site Footer")).toBeInTheDocument();
  });

  it("renders the logged-in account details", () => {
    render(<ProfilePage />);

    expect(screen.getByText("Alaa Ali")).toBeInTheDocument();
    expect(screen.getByText("user@example.com")).toBeInTheDocument();
    expect(screen.getByText("Standard account")).toBeInTheDocument();
  });

  it("renders the user's initials", () => {
    render(<ProfilePage />);

    expect(screen.getByText("AA")).toBeInTheDocument();
  });

  it("renders all profile sections", () => {
    render(<ProfilePage />);

    expect(screen.getByRole("heading", { name: "Account" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Activity" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Privacy" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Account actions" }),
    ).toBeInTheDocument();
  });

  it("disables save changes when the name is unchanged", () => {
    render(<ProfilePage />);

    expect(
      screen.getByRole("button", { name: "Save changes" }),
    ).toBeDisabled();
  });

  it("enables save changes when the name is changed", () => {
    render(<ProfilePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Full name" }), {
      target: { value: "Alaa Updated" },
    });

    expect(
      screen.getByRole("button", { name: "Save changes" }),
    ).toBeEnabled();
  });

  it("shows an error when the name is too short", () => {
    render(<ProfilePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Full name" }), {
      target: { value: "A" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      screen.getByText("Enter at least 2 characters."),
    ).toBeInTheDocument();
  });

  it("shows an error when the name is too long", () => {
    render(<ProfilePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Full name" }), {
      target: { value: "A".repeat(61) },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      screen.getByText("Use 60 characters or fewer."),
    ).toBeInTheDocument();
  });

  it("updates the name successfully", async () => {
    const updatedSession = {
      ...userSession,
      fullName: "Alaa Updated",
    };

    mocks.updateFullName.mockResolvedValue(updatedSession);

    render(<ProfilePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Full name" }), {
      target: { value: "Alaa Updated" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Profile updated")).toBeInTheDocument();
    expect(mocks.updateFullName).toHaveBeenCalledWith(
      userSession.email,
      "Alaa Updated",
    );
  });

  it("shows an error when updating the name fails", async () => {
    mocks.updateFullName.mockRejectedValue(new Error("Update failed"));

    render(<ProfilePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Full name" }), {
      target: { value: "Alaa Updated" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Update failed")).toBeInTheDocument();
  });

  it("renders the activity statistics", () => {
    mocks.getMyThread.mockReturnValue({
      topics: [{ title: "Black Holes" }],
      journey: [{ type: "search" }, { type: "paper" }],
    });
    mocks.getReadPaperIds.mockReturnValue(new Set(["paper-1"]));

    render(<ProfilePage />);

    const activity = screen.getByRole("region", { name: "Activity" });

    expect(within(activity).getByText("Saved topics")).toBeInTheDocument();
    expect(within(activity).getByText("Papers read")).toBeInTheDocument();
    expect(within(activity).getByText("Searches")).toBeInTheDocument();
    expect(within(activity).getAllByText("1")).toHaveLength(3);
  });

  it("renders the Open My Thread link", () => {
    render(<ProfilePage />);

    expect(
      screen.getByRole("link", { name: "Open My Thread" }),
    ).toHaveAttribute("href", "/my-thread");
  });

  it("renders the empty recent searches message", () => {
    render(<ProfilePage />);

    expect(
      screen.getByText("No recent searches are saved on this device."),
    ).toBeInTheDocument();
  });

  it("renders the recent searches count", () => {
    mocks.getRecentSearches.mockReturnValue(["Black Holes", "Mars"]);

    render(<ProfilePage />);

    expect(
      screen.getByText("2 recent searches are saved on this device."),
    ).toBeInTheDocument();
  });

  it("clears recent searches", () => {
    mocks.getRecentSearches.mockReturnValue(["Black Holes"]);

    render(<ProfilePage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Clear search history" }),
    );

    expect(mocks.clearRecentSearches).toHaveBeenCalled();
    expect(screen.getByText("Search history cleared.")).toBeInTheDocument();
  });

  it("disables clear search history when there are no searches", () => {
    render(<ProfilePage />);

    expect(
      screen.getByRole("button", { name: "Clear search history" }),
    ).toBeDisabled();
  });

  it("signs out the user", () => {
    render(<ProfilePage />);

    fireEvent.click(screen.getByRole("button", { name: "Log out" }));

    expect(mocks.signOut).toHaveBeenCalled();
    expect(mocks.navigate).toHaveBeenCalledWith("/");
  });

  it("shows the delete account confirmation", () => {
    render(<ProfilePage />);

    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));

    expect(screen.getByText("Delete your account?")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Yes, delete my account" }),
    ).toBeInTheDocument();
  });

  it("cancels account deletion", () => {
    render(<ProfilePage />);

    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByText("Delete your account?")).not.toBeInTheDocument();
    expect(mocks.deleteAccount).not.toHaveBeenCalled();
  });

  it("deletes the account successfully", async () => {
    render(<ProfilePage />);

    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Yes, delete my account" }),
    );

    await waitFor(() => {
      expect(mocks.deleteAccount).toHaveBeenCalledWith(userSession.email);
      expect(mocks.navigate).toHaveBeenCalledWith("/");
    });
  });

  it("shows an error when account deletion fails", async () => {
    mocks.deleteAccount.mockRejectedValue(new Error("Delete failed"));

    render(<ProfilePage />);

    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Yes, delete my account" }),
    );

    expect(await screen.findByText("Delete failed")).toBeInTheDocument();
  });

  it("prevents the demo admin account from being deleted", () => {
    mocks.getCurrentSession.mockReturnValue({
      email: "admin@astrothread.demo",
      fullName: "Demo Admin",
      accountType: "admin",
    });

    render(<ProfilePage />);

    expect(
      screen.getByText("The demo admin account can’t be deleted."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Delete account" }),
    ).toBeDisabled();
  });

  it("navigates to search when a search query is submitted", () => {
    render(<ProfilePage />);

    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
      target: { value: "Black Holes" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).toHaveBeenCalledWith("/search?q=Black+Holes");
  });

  it("does not navigate when the search query is empty", () => {
    render(<ProfilePage />);

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
