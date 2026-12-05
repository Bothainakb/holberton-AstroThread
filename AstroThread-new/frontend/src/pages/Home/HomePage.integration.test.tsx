import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HomePage } from "./HomePage";
import { popularTopics } from "../../data/popularTopics";
import { getPopularTopics } from "../../services/topics/topicService";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
}));

vi.mock("../../lib/router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../lib/router")>();

  return {
    ...actual,
    navigate: mocks.navigate,
  };
});

vi.mock("../../services/topics/topicService", () => ({
  getPopularTopics: vi.fn(),
}));

vi.mock("../../components/SiteHeader/SiteHeader", () => ({
  SiteHeader: () => <header>Site Header</header>,
}));

vi.mock("../../components/SiteFooter/SiteFooter", () => ({
  SiteFooter: () => <footer>Site Footer</footer>,
}));

describe("HomePage integration", () => {
  beforeEach(() => {
    localStorage.clear();
    mocks.navigate.mockClear();

    vi.mocked(getPopularTopics).mockResolvedValue([...popularTopics]);
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the homepage content and search components", async () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: "AstroThread" }),
    ).toBeInTheDocument();

    expect(screen.getByText("Research Explorer")).toBeInTheDocument();
    expect(screen.getByText("Explore Beyond Knowledge")).toBeInTheDocument();

    expect(
      screen.getByRole("searchbox", { name: "Search papers and topics" }),
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("button", { name: "Black holes" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Gravitational waves" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Exoplanets" }),
    ).toBeInTheDocument();
  });

  it("searches using the entered query and saves it to recent searches", async () => {
    const user = userEvent.setup();

    render(<HomePage />);

    const searchInput = screen.getByRole("searchbox", {
      name: "Search papers and topics",
    });

    await user.type(searchInput, "  Black holes  ");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).toHaveBeenCalledWith(
      "/search?q=Black+holes",
    );

    expect(
      JSON.parse(localStorage.getItem("astrothread:recent-searches") || "[]"),
    ).toEqual(["Black holes"]);

    expect(
      screen.getByRole("heading", { name: "Recent searches" }),
    ).toBeInTheDocument();
  });

  it("does not save an empty search", async () => {
    const user = userEvent.setup();

    render(<HomePage />);

    const searchInput = screen.getByRole("searchbox", {
      name: "Search papers and topics",
    });

    await user.type(searchInput, "   ");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(mocks.navigate).toHaveBeenCalledWith("/search");
    expect(localStorage.getItem("astrothread:recent-searches")).toBeNull();
  });

  it("searches when a popular topic is selected", async () => {
    const user = userEvent.setup();

    render(<HomePage />);

    await user.click(
      await screen.findByRole("button", { name: "Exoplanets" }),
    );

    expect(mocks.navigate).toHaveBeenCalledWith("/search?q=Exoplanets");

    expect(
      JSON.parse(localStorage.getItem("astrothread:recent-searches") || "[]"),
    ).toEqual(["Exoplanets"]);
  });

  it("displays and selects recent searches", async () => {
    const user = userEvent.setup();

    localStorage.setItem(
      "astrothread:recent-searches",
      JSON.stringify(["Black holes", "Exoplanets"]),
    );

    render(<HomePage />);

    await user.click(
      screen.getByRole("button", { name: "Exoplanets" }),
    );

    expect(mocks.navigate).toHaveBeenCalledWith("/search?q=Exoplanets");

    expect(
      JSON.parse(localStorage.getItem("astrothread:recent-searches") || "[]"),
    ).toEqual(["Exoplanets", "Black holes"]);
  });

  it("removes a recent search", async () => {
    const user = userEvent.setup();

    localStorage.setItem(
      "astrothread:recent-searches",
      JSON.stringify(["Black holes", "Exoplanets"]),
    );

    render(<HomePage />);

    await user.click(
      screen.getByRole("button", {
        name: "Remove “Black holes” from recent searches",
      }),
    );

    expect(
      screen.queryByText("Black holes", { selector: ".recent-searches__text" }),
    ).not.toBeInTheDocument();

    expect(
      JSON.parse(localStorage.getItem("astrothread:recent-searches") || "[]"),
    ).toEqual(["Exoplanets"]);
  });

  it("clears all recent searches", async () => {
    const user = userEvent.setup();

    localStorage.setItem(
      "astrothread:recent-searches",
      JSON.stringify(["Black holes", "Exoplanets"]),
    );

    render(<HomePage />);

    await user.click(screen.getByRole("button", { name: "Clear all" }));

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "Recent searches" }),
      ).not.toBeInTheDocument();
    });

    expect(localStorage.getItem("astrothread:recent-searches")).toBeNull();
  });
});