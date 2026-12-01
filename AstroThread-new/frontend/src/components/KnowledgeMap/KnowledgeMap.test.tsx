import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { KnowledgeMap } from "./KnowledgeMap";
import type { StepProgress } from "../../data/learningPaths";

const mockSteps: StepProgress[] = [
  {
    index: 0,
    title: "Introduction to Astronomy",
    level: 1,
    status: "done",
    readCount: 2,
    query: "Introduction to astronomy",
    why: "Build a foundation in astronomy.",
    papers: [
      { id: "paper-1", title: "Introduction to Space", year: 2024 },
      { id: "paper-2", title: "Astronomy Basics", year: 2023 },
    ],
    relatedTopic: "Black Holes",
  },
  {
    index: 1,
    title: "Understanding Gravity",
    level: 2,
    status: "current",
    readCount: 1,
    query: "Understanding gravity",
    why: "Learn how gravity affects the universe.",
    papers: [
      { id: "paper-3", title: "Gravity Explained", year: 2024 },
      { id: "paper-4", title: "The Physics of Gravity", year: 2022 },
    ],
    relatedTopic: "Gravitational Waves",
  },
  {
    index: 2,
    title: "Advanced Physics",
    level: 3,
    status: "todo",
    readCount: 0,
    query: "Advanced physics",
    why: "Explore advanced physics concepts.",
    papers: [
      { id: "paper-5", title: "Advanced Physics Research", year: 2025 },
    ],
    relatedTopic: "Black Holes",
  },
];

function renderMap(props = {}) {
  const mockIsTopicSaved = vi.fn(() => false);
  const mockOnSelectStep = vi.fn();
  const mockOnSelectTopic = vi.fn();

  const result = render(
    <KnowledgeMap
      topic="Astronomy"
      steps={mockSteps}
      selectedIndex={0}
      isTopicSaved={mockIsTopicSaved}
      onSelectStep={mockOnSelectStep}
      onSelectTopic={mockOnSelectTopic}
      {...props}
    />
  );

  return {
    ...result,
    mockIsTopicSaved,
    mockOnSelectStep,
    mockOnSelectTopic,
  };
}

describe("KnowledgeMap", () => {
  it("renders the knowledge map with the topic name", () => {
    renderMap();

    expect(
      screen.getByRole("group", { name: "Knowledge map for Astronomy" })
    ).toBeInTheDocument();
  });

  it("renders the three learning levels", () => {
    renderMap();

    expect(screen.getByText("Beginner")).toBeInTheDocument();
    expect(screen.getByText("Intermediate")).toBeInTheDocument();
    expect(screen.getByText("Advanced")).toBeInTheDocument();
  });

  it("renders all learning steps", () => {
    renderMap();

    expect(screen.getByText("Introduction to Astronomy")).toBeInTheDocument();
    expect(screen.getByText("Understanding Gravity")).toBeInTheDocument();
    expect(screen.getByText("Advanced Physics")).toBeInTheDocument();
  });

  it("marks the selected step as pressed", () => {
    renderMap({ selectedIndex: 1 });

    expect(
      screen.getByRole("button", { name: /Understanding Gravity/ })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("shows the reading progress for each step", () => {
    renderMap();

    expect(screen.getByText("Step 1, 2 of 2 read")).toBeInTheDocument();
    expect(screen.getByText("Step 2, 1 of 2 read")).toBeInTheDocument();
    expect(screen.getByText("Step 3, 0 of 1 read")).toBeInTheDocument();
  });

  it("shows the current step indicator", () => {
    renderMap();

    expect(screen.getByText("Now")).toBeInTheDocument();
  });

  it("calls onSelectStep when a step is clicked", () => {
    const { mockOnSelectStep } = renderMap();

    fireEvent.click(
      screen.getByRole("button", { name: /Introduction to Astronomy/ })
    );

    expect(mockOnSelectStep).toHaveBeenCalledWith(0);
  });

  it("selects a step when Enter is pressed", () => {
    const { mockOnSelectStep } = renderMap();

    fireEvent.keyDown(
      screen.getByRole("button", { name: /Understanding Gravity/ }),
      { key: "Enter" }
    );

    expect(mockOnSelectStep).toHaveBeenCalledWith(1);
  });

  it("selects a step when Space is pressed", () => {
    const { mockOnSelectStep } = renderMap();

    fireEvent.keyDown(
      screen.getByRole("button", { name: /Understanding Gravity/ }),
      { key: " " }
    );

    expect(mockOnSelectStep).toHaveBeenCalledWith(1);
  });

  it("renders connected topics without duplicates", () => {
    renderMap();

    expect(
      screen.getAllByRole("button", { name: "Connected topic: Black Holes" })
    ).toHaveLength(1);

    expect(
      screen.getByRole("button", {
        name: "Connected topic: Gravitational Waves",
      })
    ).toBeInTheDocument();
  });

  it("shows whether a connected topic is saved", () => {
    renderMap({
      isTopicSaved: (topic: string) => topic === "Black Holes",
    });

    expect(screen.getByText("Saved topic: open its path")).toBeInTheDocument();
    expect(screen.getByText("Connected topic: explore")).toBeInTheDocument();
  });

  it("calls onSelectTopic when a connected topic is clicked", () => {
    const { mockOnSelectTopic } = renderMap();

    fireEvent.click(
      screen.getByRole("button", { name: "Connected topic: Black Holes" })
    );

    expect(mockOnSelectTopic).toHaveBeenCalledWith("Black Holes");
  });
});
