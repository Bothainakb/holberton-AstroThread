import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AdminPage } from "./AdminPage";
import { DEMO_ADMIN_EMAIL } from "../../data/demoAuth";
import { resetAdminDemo, setPaperStatus } from "../../data/demoAdmin";
import { samplePapers } from "../../services/search/sampleSearchData";

vi.mock("../../services/search/searchService", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../../services/search/searchService")>();

  return {
    ...actual,
    searchSource: "sample",
  };
});

vi.mock("../../lib/router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/router")>();

  return {
    ...actual,
    navigate: vi.fn(),
  };
});

describe("AdminPage integration", () => {
  beforeEach(() => {
    localStorage.clear();
    resetAdminDemo();

    localStorage.setItem(
      "astrothread-demo-session",
      JSON.stringify({
        fullName: "AstroThread Admin",
        email: DEMO_ADMIN_EMAIL,
        accountType: "admin",
      }),
    );
  });

  afterEach(() => {
    cleanup();
    resetAdminDemo();
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("loads the admin dashboard with sample papers and accounts", async () => {
    const user = userEvent.setup();

    render(<AdminPage />);

    expect(
      await screen.findByRole("heading", { name: "Admin dashboard" }),
    ).toBeInTheDocument();

expect(
  screen.getByRole("button", { name: "Accounts" }),
).toBeInTheDocument();

expect(
  screen.getByRole("button", { name: "Papers" }),
).toBeInTheDocument();

expect(
  screen.getByText("Searches", { selector: "dt" }),
).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Accounts" }));

    expect(
      await screen.findByRole("cell", { name: "AstroThread Admin" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("cell", { name: DEMO_ADMIN_EMAIL }),
    ).toBeInTheDocument();
  });

  it("switches between overview, papers, and accounts views", async () => {
    const user = userEvent.setup();

    render(<AdminPage />);

    await screen.findByRole("heading", { name: "Admin dashboard" });

    await user.click(screen.getByRole("button", { name: "Papers" }));

    expect(
      screen.getByPlaceholderText("Filter by title or topic"),
    ).toBeInTheDocument();

    expect(screen.getByText(samplePapers[0].title)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Accounts" }));

    expect(
      screen.getByPlaceholderText("Filter by name or email"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Overview" }));

    expect(
      screen.getByRole("heading", { name: "Most searched" }),
    ).toBeInTheDocument();
  });

  it("filters papers by title and topic", async () => {
    const user = userEvent.setup();

    render(<AdminPage />);

    await screen.findByRole("heading", { name: "Admin dashboard" });
    await user.click(screen.getByRole("button", { name: "Papers" }));

    const filter = screen.getByPlaceholderText("Filter by title or topic");

    await user.type(filter, "Exoplanets");

    expect(
      screen.getByText("A Jupiter-mass companion to a solar-type star"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText(samplePapers[0].title),
    ).not.toBeInTheDocument();

    await user.clear(filter);
    await user.type(filter, "Black Holes");

    expect(screen.getByText(samplePapers[0].title)).toBeInTheDocument();
  });

  it("hides a paper and updates its status", async () => {
    const user = userEvent.setup();

    render(<AdminPage />);

    await screen.findByRole("heading", { name: "Admin dashboard" });
    await user.click(screen.getByRole("button", { name: "Papers" }));

    const paper = samplePapers[0];

    const hideButton = screen.getByRole("button", {
      name: `Hide ${paper.title}`,
    });

    await user.click(hideButton);

    const row = screen.getByText(paper.title).closest("tr");

    expect(row).not.toBeNull();

    expect(
      within(row as HTMLElement).getByText("Hidden"),
    ).toBeInTheDocument();

    expect(
      within(row as HTMLElement).getByRole("button", {
        name: `Show ${paper.title}`,
      }),
    ).toBeInTheDocument();
  });

  it("filters papers by hidden status", async () => {
    const user = userEvent.setup();
    const paper = samplePapers[0];

    setPaperStatus(paper.id, "hidden");

    render(<AdminPage />);

    await screen.findByRole("heading", { name: "Admin dashboard" });
    await user.click(screen.getByRole("button", { name: "Papers" }));

    await user.selectOptions(screen.getByLabelText("Status"), "hidden");

    expect(screen.getByText(paper.title)).toBeInTheDocument();

    const row = screen.getByText(paper.title).closest("tr");

    expect(row).not.toBeNull();

    expect(
      within(row as HTMLElement).getByText("Hidden"),
    ).toBeInTheDocument();
  });

  it("deletes a paper after confirmation", async () => {
    const user = userEvent.setup();
    const paper = samplePapers[0];

    render(<AdminPage />);

    await screen.findByRole("heading", { name: "Admin dashboard" });
    await user.click(screen.getByRole("button", { name: "Papers" }));

    expect(screen.getByText(paper.title)).toBeInTheDocument();

    const deleteButton = screen.getByRole("button", {
      name: `Delete ${paper.title}`,
    });

    await user.click(deleteButton);

    const row = screen.getByText(paper.title).closest("tr");

    expect(row).not.toBeNull();

    await user.click(
      within(row as HTMLElement).getByRole("button", { name: "Delete" }),
    );

    await waitFor(() => {
      expect(screen.queryByText(paper.title)).not.toBeInTheDocument();
    });
  });

  it("cancels paper deletion when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const paper = samplePapers[0];

    render(<AdminPage />);

    await screen.findByRole("heading", { name: "Admin dashboard" });
    await user.click(screen.getByRole("button", { name: "Papers" }));

    await user.click(
      screen.getByRole("button", { name: `Delete ${paper.title}` }),
    );

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByText(paper.title)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: `Delete ${paper.title}` }),
    ).toBeInTheDocument();
  });

  it("filters accounts by name and email", async () => {
    const user = userEvent.setup();

    render(<AdminPage />);

    await screen.findByRole("heading", { name: "Admin dashboard" });
    await user.click(screen.getByRole("button", { name: "Accounts" }));

    const filter = screen.getByPlaceholderText("Filter by name or email");

    expect(
      screen.getByRole("cell", { name: DEMO_ADMIN_EMAIL }),
    ).toBeInTheDocument();

    await user.type(filter, "AstroThread");

    expect(
      screen.getByRole("cell", { name: "AstroThread Admin" }),
    ).toBeInTheDocument();

    await user.clear(filter);
    await user.type(filter, "not-found@example.com");

    expect(screen.getByText("No accounts match.")).toBeInTheDocument();
  });

  it("does not allow suspending the admin account", async () => {
    const user = userEvent.setup();

    render(<AdminPage />);

    await screen.findByRole("heading", { name: "Admin dashboard" });
    await user.click(screen.getByRole("button", { name: "Accounts" }));

    const emailCell = await screen.findByRole("cell", {
      name: DEMO_ADMIN_EMAIL,
    });

    const row = emailCell.closest("tr");

    expect(row).not.toBeNull();

    expect(
      within(row as HTMLElement).queryByRole("button", {
        name: /Suspend/i,
      }),
    ).not.toBeInTheDocument();

    expect(
      within(row as HTMLElement).getByRole("cell", { name: "Admin" }),
    ).toBeInTheDocument();
  });

  it("shows an access denied message for signed-out users", () => {
    localStorage.removeItem("astrothread-demo-session");

    render(<AdminPage />);

    expect(
      screen.getByRole("heading", {
        name: "You don’t have access to this page",
      }),
    ).toBeInTheDocument();

    expect(screen.queryByText("Admin dashboard")).not.toBeInTheDocument();
  });

  it("shows an access denied message for regular users", () => {
    localStorage.setItem(
      "astrothread-demo-session",
      JSON.stringify({
        fullName: "Test User",
        email: "user@example.com",
        accountType: "user",
      }),
    );

    render(<AdminPage />);

    expect(
      screen.getByRole("heading", {
        name: "You don’t have access to this page",
      }),
    ).toBeInTheDocument();
  });
});
