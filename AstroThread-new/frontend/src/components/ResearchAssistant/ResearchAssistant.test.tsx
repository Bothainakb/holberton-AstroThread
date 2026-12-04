import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import type { PaperDetails } from "../../types/research";
import { ResearchAssistant } from "./ResearchAssistant";

const mocks = vi.hoisted(() => ({
  askAboutPaper: vi.fn(),
}));

vi.mock("../../services/research/askService", () => ({
  askAboutPaper: mocks.askAboutPaper,
}));

vi.mock("../../services/research/researchService", () => ({
  isSamplePaperId: (id: string) => id.startsWith("sample-"),
}));

vi.mock("../../services/search/searchService", () => ({
  searchSource: "api",
}));

vi.mock("../Button/Button", () => ({
  Button: ({
    children,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props}>{children}</button>
  ),
}));

const paper: PaperDetails = {
  id: "live-paper-1",
  title: "Black Holes and Their Formation",
  authors: ["Alaa Ali"],
  year: 2025,
  venue: "Astrophysics Journal",
  topic: "Black Holes",
  paperType: "observational",
  keywords: ["black holes", "gravity"],
  abstract: "This paper studies black hole formation.",
  method: "The researchers analyzed astronomical observations.",
  mainFinding: "The study found evidence of black hole formation.",
  whyItMatters: "The findings improve our understanding of the universe.",
};

describe("ResearchAssistant", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("shows the login prompt when the user is signed out", () => {
    render(
      <ResearchAssistant
        paper={paper}
        isSignedIn={false}
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Research assistant" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Log in to use the assistant"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: "Log in" }),
    ).toHaveAttribute("href", "/sign-in");

    expect(
      screen.getByRole("link", { name: "Create account" }),
    ).toHaveAttribute("href", "/sign-up");

    expect(
      screen.getByRole("textbox", { name: "Ask about this paper" }),
    ).toBeDisabled();
  });

  it("shows the paper title and suggested questions", () => {
    render(
      <ResearchAssistant
        paper={paper}
        isSignedIn
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    expect(
      screen.getByText(`Reading: ${paper.title}`),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Summarize this paper" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Explain the methodology" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Show the key findings" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Explain the limitations" }),
    ).toBeInTheDocument();
  });

  it("sends a question to the AI service and displays the answer", async () => {
    mocks.askAboutPaper.mockResolvedValue(
      "Black holes are regions of spacetime.",
    );

    render(
      <ResearchAssistant
        paper={paper}
        isSignedIn
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    fireEvent.change(
      screen.getByRole("textbox", { name: "Ask about this paper" }),
      {
        target: { value: "What is a black hole?" },
      },
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Send question" }),
    );

    expect(mocks.askAboutPaper).toHaveBeenCalledWith(
      paper.id,
      "What is a black hole?",
      expect.any(AbortSignal),
    );

    expect(
      await screen.findByText("Black holes are regions of spacetime."),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Written by AI. “From the paper” uses only this paper’s abstract."),
    ).toBeInTheDocument();
  });

  it("trims whitespace before sending a question", async () => {
    mocks.askAboutPaper.mockResolvedValue("AI answer.");

    render(
      <ResearchAssistant
        paper={paper}
        isSignedIn
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    fireEvent.change(
      screen.getByRole("textbox", { name: "Ask about this paper" }),
      {
        target: { value: "  Explain black holes  " },
      },
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Send question" }),
    );

    expect(mocks.askAboutPaper).toHaveBeenCalledWith(
      paper.id,
      "Explain black holes",
      expect.any(AbortSignal),
    );

    expect(await screen.findByText("AI answer.")).toBeInTheDocument();
  });

  it("displays an error when the AI request fails", async () => {
    mocks.askAboutPaper.mockRejectedValue(
      new Error("Unable to answer this question."),
    );

    render(
      <ResearchAssistant
        paper={paper}
        isSignedIn
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Summarize this paper" }),
    );

    expect(
      await screen.findByText("Unable to answer this question."),
    ).toBeInTheDocument();

    expect(
      screen.getByText("No answer this time. You can ask again."),
    ).toBeInTheDocument();
  });

  it("answers from saved paper details for a sample paper", async () => {
    vi.useFakeTimers();

    const samplePaper = {
      ...paper,
      id: "sample-paper-1",
    };

    render(
      <ResearchAssistant
        paper={samplePaper}
        isSignedIn
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Summarize this paper" }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(
      screen.getByText(samplePaper.abstract),
    ).toBeInTheDocument();

    expect(
      screen.getByText(samplePaper.mainFinding),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Answer from this paper’s saved details."),
    ).toBeInTheDocument();

    expect(mocks.askAboutPaper).not.toHaveBeenCalled();
  });

  it("answers methodology questions from saved paper details", async () => {
    vi.useFakeTimers();

    const samplePaper = {
      ...paper,
      id: "sample-paper-2",
    };

    render(
      <ResearchAssistant
        paper={samplePaper}
        isSignedIn
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Explain the methodology" }),
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });

    expect(
      screen.getByText(samplePaper.method),
    ).toBeInTheDocument();
  });

  it("does not send a question when the input is empty", () => {
    render(
      <ResearchAssistant
        paper={paper}
        isSignedIn
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Send question" }),
    ).toBeDisabled();

    expect(mocks.askAboutPaper).not.toHaveBeenCalled();
  });

  it("limits the question input to 300 characters", () => {
    render(
      <ResearchAssistant
        paper={paper}
        isSignedIn
        logInHref="/sign-in"
        signUpHref="/sign-up"
      />,
    );

    expect(
      screen.getByRole("textbox", { name: "Ask about this paper" }),
    ).toHaveAttribute("maxLength", "300");
  });
});
