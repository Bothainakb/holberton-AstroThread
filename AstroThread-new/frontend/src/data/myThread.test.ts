import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../services/search/searchService", () => ({
  apiBaseUrl: "",
  searchSource: "sample",
}));

import {
  sameText,
  getMyThread,
  isTopicSaved,
  getReadPaperIds,
  saveTopic,
  removeTopic,
  recordSearch,
  recordPaperView,
  setStepNote,
  removeJourneyStep,
} from "./myThread";

const EMAIL = "alaa@example.com";
const STORAGE_KEY = "astrothread-my-thread:alaa@example.com";

describe("MyThread", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("compares text without case or surrounding spaces", () => {
    expect(sameText(" Black Holes ", "black holes")).toBe(true);
    expect(sameText("Black Holes", "Exoplanets")).toBe(false);
  });

  it("returns an empty thread when no data exists", () => {
    expect(getMyThread(EMAIL)).toEqual({
      topics: [],
      journey: [],
    });
  });

  it("returns an empty thread when stored JSON is invalid", () => {
    localStorage.setItem(STORAGE_KEY, "{invalid json");

    expect(getMyThread(EMAIL)).toEqual({
      topics: [],
      journey: [],
    });
  });

  it("returns valid topics and journey from local storage", () => {
    const thread = {
      topics: [{ topic: "Black Holes", savedAt: "2026-01-01" }],
      journey: [],
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(thread));

    expect(getMyThread(EMAIL)).toEqual(thread);
  });

  it("checks whether a topic is already saved", () => {
    const thread = {
      topics: [{ topic: "Black Holes", savedAt: "2026-01-01" }],
      journey: [],
    };

    expect(isTopicSaved(thread, "black holes")).toBe(true);
    expect(isTopicSaved(thread, "Exoplanets")).toBe(false);
  });

  it("saves a topic to the thread", () => {
    const result = saveTopic(EMAIL, "Black Holes");

    expect(result.topics).toHaveLength(1);
    expect(result.topics[0].topic).toBe("Black Holes");
    expect(result.topics[0].savedAt).toBeTruthy();
    expect(getMyThread(EMAIL)).toEqual(result);
  });

  it("does not save duplicate topics", () => {
    saveTopic(EMAIL, "Black Holes");
    const result = saveTopic(EMAIL, " black holes ");

    expect(result.topics).toHaveLength(1);
  });

  it("removes a saved topic", () => {
    saveTopic(EMAIL, "Black Holes");

    const result = removeTopic(EMAIL, "Black Holes");

    expect(result.topics).toHaveLength(0);
    expect(getMyThread(EMAIL).topics).toHaveLength(0);
  });

  it("records a search in the journey", () => {
    const result = recordSearch(EMAIL, "  Exoplanets  ");

    expect(result.journey).toHaveLength(1);
    expect(result.journey[0]).toMatchObject({
      type: "search",
      query: "Exoplanets",
    });
    expect(result.journey[0].id).toBeTruthy();
    expect(result.journey[0].at).toBeTruthy();
  });

  it("does not record the same consecutive search twice", () => {
    recordSearch(EMAIL, "Black Holes");
    const result = recordSearch(EMAIL, " black holes ");

    expect(result.journey).toHaveLength(1);
  });

  it("records a paper view in the journey", () => {
    const result = recordPaperView(EMAIL, {
      id: "paper-1",
      title: "Black Holes",
      topic: "Astronomy",
    });

    expect(result.journey).toHaveLength(1);
    expect(result.journey[0]).toMatchObject({
      type: "paper",
      paperId: "paper-1",
      title: "Black Holes",
      topic: "Astronomy",
    });
  });

  it("does not record the same consecutive paper twice", () => {
    const paper = {
      id: "paper-1",
      title: "Black Holes",
      topic: "Astronomy",
    };

    recordPaperView(EMAIL, paper);
    const result = recordPaperView(EMAIL, paper);

    expect(result.journey).toHaveLength(1);
  });

  it("returns the IDs of read papers", () => {
    const thread = {
      topics: [],
      journey: [
        {
          id: "1",
          at: "2026-01-01",
          type: "paper" as const,
          paperId: "paper-1",
          title: "Paper One",
          topic: "Astronomy",
        },
        {
          id: "2",
          at: "2026-01-02",
          type: "search" as const,
          query: "Black Holes",
        },
        {
          id: "3",
          at: "2026-01-03",
          type: "paper" as const,
          paperId: "paper-2",
          title: "Paper Two",
          topic: "Physics",
        },
      ],
    };

    expect(getReadPaperIds(thread)).toEqual(
      new Set(["paper-1", "paper-2"]),
    );
  });

  it("adds a note to a journey step", () => {
    recordSearch(EMAIL, "Black Holes");

    const step = getMyThread(EMAIL).journey[0];
    const result = setStepNote(EMAIL, step.id, "  Important topic  ");

    expect(result.journey[0].note).toBe("Important topic");
  });

  it("removes a note when the new note is empty", () => {
    recordSearch(EMAIL, "Black Holes");

    const step = getMyThread(EMAIL).journey[0];
    setStepNote(EMAIL, step.id, "My note");

    const result = setStepNote(EMAIL, step.id, "   ");

    expect(result.journey[0].note).toBeUndefined();
  });

  it("limits notes to 500 characters", () => {
    recordSearch(EMAIL, "Black Holes");

    const step = getMyThread(EMAIL).journey[0];
    const result = setStepNote(EMAIL, step.id, "a".repeat(600));

    expect(result.journey[0].note).toHaveLength(500);
  });

  it("removes a journey step", () => {
    recordSearch(EMAIL, "Black Holes");

    const step = getMyThread(EMAIL).journey[0];
    const result = removeJourneyStep(EMAIL, step.id);

    expect(result.journey).toHaveLength(0);
    expect(getMyThread(EMAIL).journey).toHaveLength(0);
  });

  it("keeps other journey steps when removing one step", () => {
    recordSearch(EMAIL, "Black Holes");
    recordSearch(EMAIL, "Exoplanets");

    const thread = getMyThread(EMAIL);
    const stepToRemove = thread.journey[0];

    const result = removeJourneyStep(EMAIL, stepToRemove.id);

    expect(result.journey).toHaveLength(1);
    expect(result.journey[0]).toMatchObject({
  type: "search",
  query: "Black Holes",
});
  });
});
