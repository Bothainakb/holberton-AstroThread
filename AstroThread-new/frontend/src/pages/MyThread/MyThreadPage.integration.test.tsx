import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";

import { MyThreadPage } from "./MyThreadPage";
import { getMyThread } from "../../data/myThread";

const mocks = vi.hoisted(() => ({
  getCurrentSession: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("../../data/demoAuth", () => ({
  getCurrentSession: mocks.getCurrentSession,
}));

vi.mock("../../services/search/searchService", () => ({
  apiBaseUrl: "",
  searchSource: "sample",
}));

vi.mock("../../data/learningPaths", () => ({
  LEVEL_LABELS: {
    1: "Beginner",
    2: "Intermediate",
    3: "Advanced",
  },
  PATHS_COME_FROM_SERVER: false,
  STEP_STATUS_LABELS: {},
  findPathPaper: vi.fn(),
  getLearningPath: vi.fn(() => undefined),
  getLearningPaths: vi.fn(() => [
    {
      topic: "Black Holes",
      field: "Astrophysics",
      intro: "Explore black holes. Start with observations.",
      why: "Understand gravity.",
      startPaperId: "paper-1",
      startWhy: "An introduction.",
      steps: [],
      next: [],
    },
  ]),
  getPathProgress: vi.fn(),
  loadLearningPaths: vi.fn(),
}));

vi.mock("../../data/pathReads", () => ({
  setPathRead: vi.fn(),
  usePathReads: vi.fn(() => new Set()),
}));

vi.mock("../../services/topics/topicService", () => ({
  getPopularTopics: vi.fn(() => []),
}));

vi.mock("../../lib/router", () => ({
  navigate: mocks.navigate,
  paperPath: vi.fn((id: string) => `/papers/${id}`),
  routes: {
    home: "/",
    search: "/search",
    myThread: "/my-thread",
    signIn: "/sign-in",
    signUp: "/sign-up",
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
  SearchBox: () => <div>Search Box</div>,
}));

vi.mock("../../components/KnowledgeMap/KnowledgeMap", () => ({
  KnowledgeMap: () => <div>Knowledge Map</div>,
}));

vi.mock("../../components/EmptyState/EmptyState", () => ({
  EmptyState: ({
    title,
    description,
    actions,
    headingLevel = "h2",
  }: {
    title: string;
    description: ReactNode;
    actions?: ReactNode;
    headingLevel?: "h1" | "h2";
  }) => {
    const Heading = headingLevel;

    return (
      <div>
        <Heading>{title}</Heading>
        <p>{description}</p>
        {actions}
      </div>
    );
  },
}));

vi.mock("../../components/Button/Button", () => ({
  Button: ({
    children,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props}>{children}</button>
  ),
}));

describe("MyThreadPage integration", () => {
  beforeEach(() => {
    localStorage.clear();

    mocks.getCurrentSession.mockReturnValue({
      fullName: "Alaa Ali",
      email: "user@example.com",
      accountType: "user",
    });
  });

  afterEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("saves a topic and displays it in My Thread", () => {
    render(<MyThreadPage />);

    expect(
      screen.getByRole("heading", { name: "Choose your first topic" }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Start with black holes",
      }),
    );

    const thread = getMyThread("user@example.com");

    expect(thread.topics).toHaveLength(1);
    expect(thread.topics[0].topic).toBe("Black Holes");

    const savedTopicsSection = screen
      .getByRole("heading", { name: "Saved topics" })
      .closest("section");

    expect(savedTopicsSection).not.toBeNull();

    expect(
      within(savedTopicsSection!).getByRole("heading", {
        name: "Black Holes",
      }),
    ).toBeInTheDocument();

    const savedTopicCount = screen.getByText("1", {
      selector: "b",
    }).parentElement;

    expect(savedTopicCount).toHaveTextContent("1 saved topic");
  });

  it("removes a saved topic from the page and local storage", () => {
    render(<MyThreadPage />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Start with black holes",
      }),
    );

    expect(getMyThread("user@example.com").topics).toHaveLength(1);

    fireEvent.click(
      screen.getByRole("button", { name: "Remove" }),
    );

    expect(getMyThread("user@example.com").topics).toHaveLength(0);

    expect(
      screen.getByRole("heading", { name: "Choose your first topic" }),
    ).toBeInTheDocument();
  });
});
