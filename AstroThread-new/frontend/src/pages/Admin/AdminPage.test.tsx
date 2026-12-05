import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { AdminPage } from "./AdminPage";

const mocks = vi.hoisted(() => ({
  session: null as { accountType: string; fullName?: string; email?: string } | null,
  getCurrentSession: vi.fn(),
  getPaperStatus: vi.fn(),
  getSearchActivity: vi.fn(),
  isPaperDeleted: vi.fn(),
  deletePaper: vi.fn(),
  resetAdminDemo: vi.fn(),
  setPaperStatus: vi.fn(),
  loadAccounts: vi.fn(),
  changeAccountStatus: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("../../data/demoAuth", () => ({
  getCurrentSession: mocks.getCurrentSession,
}));

vi.mock("../../data/demoAdmin", () => ({
  deletePaper: mocks.deletePaper,
  getPaperStatus: mocks.getPaperStatus,
  getSearchActivity: mocks.getSearchActivity,
  isPaperDeleted: mocks.isPaperDeleted,
  resetAdminDemo: mocks.resetAdminDemo,
  setPaperStatus: mocks.setPaperStatus,
}));

vi.mock("../../services/admin/adminService", () => ({
  ACCOUNTS_ARE_LIVE: false,
  changeAccountStatus: mocks.changeAccountStatus,
  loadAccounts: mocks.loadAccounts,
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  paperPath: (id: string) => `/papers/${id}`,
  routes: {
    home: "/",
    search: "/search",
  },
}));

vi.mock("../../services/search/sampleSearchData", () => ({
  samplePapers: [
    {
      id: "paper-1",
      title: "Black Hole Research",
      topic: "Black Holes",
      year: 2024,
    },
    {
      id: "paper-2",
      title: "Gravitational Waves Study",
      topic: "Physics",
      year: 2023,
    },
    {
      id: "paper-3",
      title: "Exoplanet Discovery",
      topic: "Exoplanets",
      year: 0,
    },
  ],
}));

vi.mock("../../components/SiteHeader/SiteHeader", () => ({
  SiteHeader: ({ search }: { search?: React.ReactNode }) => (
    <header data-testid="site-header">{search}</header>
  ),
}));

vi.mock("../../components/SiteFooter/SiteFooter", () => ({
  SiteFooter: () => <footer data-testid="site-footer">Footer</footer>,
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
      <button type="button" onClick={() => onSearch(value)}>
        Search
      </button>
    </div>
  ),
}));

vi.mock("../../components/EmptyState/EmptyState", () => ({
  EmptyState: ({
    title,
    description,
    actions,
    headingLevel = "h2",
  }: {
    title: string;
    description: React.ReactNode;
    actions?: React.ReactNode;
    headingLevel?: "h1" | "h2";
  }) => {
    const Heading = headingLevel;
    return (
      <section>
        <Heading>{title}</Heading>
        <p>{description}</p>
        {actions}
      </section>
    );
  },
}));

vi.mock("../../components/Button/Button", () => ({
  Button: ({
    children,
    onClick,
    disabled,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button onClick={onClick} disabled={disabled} {...props}>
      {children}
    </button>
  ),
}));

vi.mock("../../components/FormAlert/FormAlert", () => ({
  FormAlert: ({ children }: { children: React.ReactNode }) => (
    <div role="alert">{children}</div>
  ),
}));

const accounts = [
  {
    id: "user-1",
    fullName: "Alaa Ali",
    email: "alaa@example.com",
    accountType: "user",
    status: "active",
  },
  {
    id: "user-2",
    fullName: "Sara Ahmed",
    email: "sara@example.com",
    accountType: "user",
    status: "suspended",
  },
  {
    id: "admin-1",
    fullName: "Admin User",
    email: "admin@example.com",
    accountType: "admin",
    status: "active",
  },
];

function signInAsAdmin() {
  mocks.session = {
    accountType: "admin",
    fullName: "Admin User",
    email: "admin@example.com",
  };
  mocks.getCurrentSession.mockReturnValue(mocks.session);
}

async function renderAdminPage() {
  render(<AdminPage />);
  await screen.findByRole("heading", { name: "Admin dashboard" });
  await waitFor(() => {
    expect(screen.queryByText("Loading…")).not.toBeInTheDocument();
  });
}

function openView(name: "Overview" | "Papers" | "Accounts") {
  fireEvent.click(screen.getByRole("button", { name }));
}

describe("AdminPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.session = null;
    mocks.getCurrentSession.mockReturnValue(null);

    mocks.getPaperStatus.mockReturnValue("visible");
    mocks.isPaperDeleted.mockReturnValue(false);

    mocks.getSearchActivity.mockReturnValue({
      total: 5,
      top: [
        { query: "Black Holes", count: 3 },
        { query: "Exoplanets", count: 2 },
      ],
      recent: [
        { query: "Black Holes", at: "2026-11-20T10:00:00.000Z" },
        { query: "Exoplanets", at: "2026-11-19T10:00:00.000Z" },
      ],
    });

    mocks.loadAccounts.mockResolvedValue(accounts);
    mocks.changeAccountStatus.mockImplementation(
      async (account, status) => ({ ...account, status }),
    );
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the access denied message for a signed-out user", () => {
    render(<AdminPage />);

    expect(
      screen.getByRole("heading", {
        name: "You don’t have access to this page",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("The admin dashboard is only for AstroThread admins."),
    ).toBeInTheDocument();
  });

  it("renders the home link for users without admin access", () => {
    render(<AdminPage />);

    expect(screen.getByRole("link", { name: "Go to home" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("does not load accounts for a non-admin user", () => {
    render(<AdminPage />);

    expect(mocks.loadAccounts).not.toHaveBeenCalled();
  });

  it("renders the site header and footer", () => {
    render(<AdminPage />);

    expect(screen.getByTestId("site-header")).toBeInTheDocument();
    expect(screen.getByTestId("site-footer")).toBeInTheDocument();
  });

  it("updates the document title", () => {
    render(<AdminPage />);

    expect(document.title).toBe("Admin dashboard | AstroThread");
  });

  it("renders the admin dashboard for an admin user", async () => {
    signInAsAdmin();

    await renderAdminPage();

    expect(
      screen.getByRole("heading", { name: "Admin dashboard" }),
    ).toBeInTheDocument();
  });

  it("renders the admin navigation views", async () => {
    signInAsAdmin();

    await renderAdminPage();

    expect(screen.getByRole("button", { name: "Overview" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Papers" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Accounts" })).toBeInTheDocument();
  });

  it("loads accounts for an admin user", async () => {
    signInAsAdmin();

    await renderAdminPage();

    expect(mocks.loadAccounts).toHaveBeenCalled();
  });

  it("shows the sample data notice", async () => {
    signInAsAdmin();

    await renderAdminPage();

    expect(
      screen.getByText("Sample data. The admin endpoints aren’t connected yet."),
    ).toBeInTheDocument();
  });

  it("shows overview statistics", async () => {
    signInAsAdmin();

    await renderAdminPage();

    expect(screen.getAllByText("Accounts").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Papers").length).toBeGreaterThan(0);
    expect(screen.getByText("Searches")).toBeInTheDocument();

    const stats = document.querySelector(".admin-stats");

    expect(stats).not.toBeNull();
    expect(within(stats as HTMLElement).getAllByText("3")).toHaveLength(2);
    expect(within(stats as HTMLElement).getByText("5")).toBeInTheDocument();
  });

  it("shows the number of suspended accounts", async () => {
    signInAsAdmin();

    await renderAdminPage();

    expect(screen.getByText("1 suspended")).toBeInTheDocument();
  });

  it("shows the most searched queries", async () => {
    signInAsAdmin();

    await renderAdminPage();

    expect(screen.getByText("Most searched")).toBeInTheDocument();
    expect(
  screen.getAllByRole("link", { name: "Black Holes" }),
    ).toHaveLength(2);

expect(
  screen.getAllByRole("link", { name: "Black Holes" })[0],
).toHaveAttribute("href", "/search?q=Black+Holes");
    expect(
  screen.getAllByRole("link", { name: "Exoplanets" }),
).toHaveLength(2);
  });

  it("shows recent searches", async () => {
    signInAsAdmin();

    await renderAdminPage();

    expect(screen.getByText("Recent searches")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Black Holes" })).toHaveLength(2);
  });

  it("shows an empty message when there are no searches", async () => {
    signInAsAdmin();

    mocks.getSearchActivity.mockReturnValue({
      total: 0,
      top: [],
      recent: [],
    });

    await renderAdminPage();

    expect(screen.getAllByText("No searches yet.")).toHaveLength(2);
  });

  it("opens the papers view", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

   expect(
  screen.getByText(/Papers only enter AstroThread through a user’s search/),
).toBeInTheDocument();

    expect(screen.getByText("Black Hole Research")).toBeInTheDocument();
  });

  it("shows paper details in the papers table", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    expect(screen.getByText("2024")).toBeInTheDocument();
    expect(screen.getByText("Black Holes")).toBeInTheDocument();
    expect(screen.getAllByText("Visible").length).toBeGreaterThan(0);
  });

  it("links visible papers to their details page", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    expect(
      screen.getByRole("link", { name: "Black Hole Research" }),
    ).toHaveAttribute("href", "/papers/paper-1");
  });

  it("does not link hidden papers to their details page", async () => {
    signInAsAdmin();
    mocks.getPaperStatus.mockImplementation((id) =>
      id === "paper-1" ? "hidden" : "visible",
    );

    await renderAdminPage();
    openView("Papers");

    expect(
      screen.queryByRole("link", { name: "Black Hole Research" }),
    ).not.toBeInTheDocument();
  });

  it("shows a dash when a paper has no year", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    const row = screen.getByText("Exoplanet Discovery").closest("tr");

    expect(row).not.toBeNull();
    expect(within(row as HTMLElement).getByText("—")).toBeInTheDocument();
  });

  it("filters papers by title", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    fireEvent.change(screen.getByPlaceholderText("Filter by title or topic"), {
      target: { value: "Black Hole" },
    });

    expect(screen.getByText("Black Hole Research")).toBeInTheDocument();
    expect(screen.queryByText("Exoplanet Discovery")).not.toBeInTheDocument();
  });

  it("filters papers by topic", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    fireEvent.change(screen.getByPlaceholderText("Filter by title or topic"), {
      target: { value: "Exoplanets" },
    });

    expect(screen.getByText("Exoplanet Discovery")).toBeInTheDocument();
    expect(screen.queryByText("Black Hole Research")).not.toBeInTheDocument();
  });

  it("filters papers without case sensitivity", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    fireEvent.change(screen.getByPlaceholderText("Filter by title or topic"), {
      target: { value: "BLACK HOLE" },
    });

    expect(screen.getByText("Black Hole Research")).toBeInTheDocument();
  });

  it("shows a message when no papers match the filter", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    fireEvent.change(screen.getByPlaceholderText("Filter by title or topic"), {
      target: { value: "Unknown paper" },
    });

    expect(screen.getByText("No papers match.")).toBeInTheDocument();
  });

  it("filters papers by hidden status", async () => {
    signInAsAdmin();
    mocks.getPaperStatus.mockImplementation((id) =>
      id === "paper-1" ? "hidden" : "visible",
    );

    await renderAdminPage();
    openView("Papers");

    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "hidden" },
    });

    expect(screen.getByText("Black Hole Research")).toBeInTheDocument();
    expect(screen.queryByText("Exoplanet Discovery")).not.toBeInTheDocument();
  });

  it("filters papers by visible status", async () => {
    signInAsAdmin();
    mocks.getPaperStatus.mockImplementation((id) =>
      id === "paper-1" ? "hidden" : "visible",
    );

    await renderAdminPage();
    openView("Papers");

    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "visible" },
    });

    expect(screen.queryByText("Black Hole Research")).not.toBeInTheDocument();
    expect(screen.getByText("Exoplanet Discovery")).toBeInTheDocument();
  });

  it("hides a visible paper", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    fireEvent.click(
      screen.getByRole("button", { name: "Hide Black Hole Research" }),
    );

    expect(mocks.setPaperStatus).toHaveBeenCalledWith("paper-1", "hidden");
  });

  it("shows a hidden paper", async () => {
    signInAsAdmin();
    mocks.getPaperStatus.mockImplementation((id) =>
      id === "paper-1" ? "hidden" : "visible",
    );

    await renderAdminPage();
    openView("Papers");

    fireEvent.click(
      screen.getByRole("button", { name: "Show Black Hole Research" }),
    );

    expect(mocks.setPaperStatus).toHaveBeenCalledWith("paper-1", "visible");
  });

  it("asks for confirmation before deleting a paper", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    fireEvent.click(
      screen.getByRole("button", { name: "Delete Black Hole Research" }),
    );

    expect(mocks.deletePaper).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("cancels paper deletion", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    fireEvent.click(
      screen.getByRole("button", { name: "Delete Black Hole Research" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(mocks.deletePaper).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Delete Black Hole Research" }),
    ).toBeInTheDocument();
  });

  it("deletes a paper after confirmation", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Papers");

    fireEvent.click(
      screen.getByRole("button", { name: "Delete Black Hole Research" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(mocks.deletePaper).toHaveBeenCalledWith("paper-1");
  });

  it("does not display deleted papers", async () => {
    signInAsAdmin();
    mocks.isPaperDeleted.mockImplementation((id) => id === "paper-1");

    await renderAdminPage();
    openView("Papers");

    expect(screen.queryByText("Black Hole Research")).not.toBeInTheDocument();
    expect(screen.getByText("Exoplanet Discovery")).toBeInTheDocument();
  });

  it("opens the accounts view", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");
    expect(
    screen.getByText(/A suspended account can’t log in until you reactivate it/),
    ).toBeInTheDocument();
    expect(screen.getByText("Alaa Ali")).toBeInTheDocument();
  });

  it("shows account details", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");

    expect(screen.getByText("alaa@example.com")).toBeInTheDocument();
    expect(screen.getByText("Sara Ahmed")).toBeInTheDocument();
    expect(screen.getByText("admin@example.com")).toBeInTheDocument();
  });

  it("shows account types and statuses", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");

    expect(screen.getAllByText("User")).toHaveLength(2);
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getAllByText("Active").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Suspended").length).toBeGreaterThan(0);
  });

  it("filters accounts by name", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");

    fireEvent.change(screen.getByPlaceholderText("Filter by name or email"), {
      target: { value: "Alaa" },
    });

    expect(screen.getByText("Alaa Ali")).toBeInTheDocument();
    expect(screen.queryByText("Sara Ahmed")).not.toBeInTheDocument();
  });

  it("filters accounts by email", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");

    fireEvent.change(screen.getByPlaceholderText("Filter by name or email"), {
      target: { value: "sara@example.com" },
    });

    expect(screen.getByText("Sara Ahmed")).toBeInTheDocument();
    expect(screen.queryByText("Alaa Ali")).not.toBeInTheDocument();
  });

  it("shows a message when no accounts match the filter", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");

    fireEvent.change(screen.getByPlaceholderText("Filter by name or email"), {
      target: { value: "unknown@example.com" },
    });

    expect(screen.getByText("No accounts match.")).toBeInTheDocument();
  });

  it("does not show a suspend button for admin accounts", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");

    expect(
      screen.queryByRole("button", { name: "Suspend Admin User" }),
    ).not.toBeInTheDocument();
  });

  it("suspends an active user account", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");

    fireEvent.click(screen.getByRole("button", { name: "Suspend Alaa Ali" }));

    await waitFor(() => {
      expect(mocks.changeAccountStatus).toHaveBeenCalledWith(
        accounts[0],
        "suspended",
      );
    });
  });

  it("reactivates a suspended user account", async () => {
    signInAsAdmin();

    await renderAdminPage();
    openView("Accounts");

    fireEvent.click(
      screen.getByRole("button", { name: "Reactivate Sara Ahmed" }),
    );

    await waitFor(() => {
      expect(mocks.changeAccountStatus).toHaveBeenCalledWith(
        accounts[1],
        "active",
      );
    });
  });

  it("shows an error when changing account status fails", async () => {
    signInAsAdmin();
    mocks.changeAccountStatus.mockRejectedValue(
      new Error("Unable to update account"),
    );

    await renderAdminPage();
    openView("Accounts");

    fireEvent.click(screen.getByRole("button", { name: "Suspend Alaa Ali" }));

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Unable to update account");
  });

  it("shows a fallback error when changing account status fails without an Error", async () => {
    signInAsAdmin();
    mocks.changeAccountStatus.mockRejectedValue("failure");

    await renderAdminPage();
    openView("Accounts");

    fireEvent.click(screen.getByRole("button", { name: "Suspend Alaa Ali" }));

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("We couldn’t change this account.");
  });

  it("shows a loading message while accounts are loading", async () => {
    signInAsAdmin();

    mocks.loadAccounts.mockReturnValue(new Promise(() => {}));

    render(<AdminPage />);
    await screen.findByRole("heading", { name: "Admin dashboard" });
    openView("Accounts");

    expect(screen.getByRole("status")).toHaveTextContent("Loading accounts…");
  });

  it("shows an error when loading accounts fails", async () => {
    signInAsAdmin();
    mocks.loadAccounts.mockRejectedValue(new Error("Unable to load accounts"));

    await renderAdminPage();
    openView("Accounts");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to load accounts",
    );
  });

  it("shows a fallback error when loading accounts fails without an Error", async () => {
    signInAsAdmin();
    mocks.loadAccounts.mockRejectedValue("failure");

    await renderAdminPage();
    openView("Accounts");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn’t load the accounts.",
    );
  });

  it("navigates to search when a search query is submitted", async () => {
    signInAsAdmin();

    await renderAdminPage();

    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
      target: { value: "  black holes  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).toHaveBeenCalledWith("/search?q=black+holes");
  });

  it("does not navigate when the search query is empty", async () => {
    signInAsAdmin();

    await renderAdminPage();

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("does not navigate when the search query contains only spaces", async () => {
    signInAsAdmin();

    await renderAdminPage();

    fireEvent.change(screen.getByRole("textbox", { name: "Search" }), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it("resets demo data when the reset button is clicked", async () => {
    signInAsAdmin();

    await renderAdminPage();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Reset hidden, deleted and suspended",
      }),
    );

    expect(mocks.resetAdminDemo).toHaveBeenCalled();
  });
});
