import {
  describe,
  it,
  expect,
  afterEach,
  beforeEach,
  vi,
} from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import type { PopularTopic } from "../../data/popularTopics";
import { getPopularTopics } from "../../services/topics/topicService";
import { PopularTopics } from "./PopularTopics";

vi.mock("../../services/topics/topicService", () => ({
  getPopularTopics: vi.fn(),
}));

const sampleTopics = [
  { id: "black-holes", label: "Black Holes" },
  { id: "exoplanets", label: "Exoplanets" },
] as unknown as PopularTopic[];

beforeEach(() => {
  vi.mocked(getPopularTopics).mockReset();
});

afterEach(() => {
  cleanup();
});

describe("PopularTopics", () => {
  it("renders the provided topics", () => {
    render(
      <PopularTopics topics={sampleTopics} onTopicSelect={vi.fn()} />
    );

    expect(screen.getByText("Black Holes")).toBeInTheDocument();
    expect(screen.getByText("Exoplanets")).toBeInTheDocument();
  });

  it("uses the default title", () => {
    render(
      <PopularTopics topics={sampleTopics} onTopicSelect={vi.fn()} />
    );

    expect(
      screen.getByRole("navigation", { name: "Popular topics" })
    ).toBeInTheDocument();
  });

  it("renders a custom title", () => {
    render(
      <PopularTopics
        topics={sampleTopics}
        onTopicSelect={vi.fn()}
        title="Explore topics"
      />
    );

    expect(
      screen.getByRole("navigation", { name: "Explore topics" })
    ).toBeInTheDocument();
  });

  it("calls onTopicSelect with the selected topic", () => {
    const onTopicSelect = vi.fn();

    render(
      <PopularTopics
        topics={sampleTopics}
        onTopicSelect={onTopicSelect}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Black Holes" }));

    expect(onTopicSelect).toHaveBeenCalledWith(sampleTopics[0]);
  });

  it("does not fetch topics when they are provided as props", () => {
    render(
      <PopularTopics topics={sampleTopics} onTopicSelect={vi.fn()} />
    );

    expect(getPopularTopics).not.toHaveBeenCalled();
  });

  it("loads and displays topics from the service", async () => {
    vi.mocked(getPopularTopics).mockResolvedValue(sampleTopics);

    render(<PopularTopics onTopicSelect={vi.fn()} />);

    expect(
      await screen.findByText("Black Holes")
    ).toBeInTheDocument();

    expect(screen.getByText("Exoplanets")).toBeInTheDocument();
  });

  it("returns null when the service request fails", async () => {
    vi.mocked(getPopularTopics).mockRejectedValue(
      new Error("Failed to load topics")
    );

    const { container } = render(
      <PopularTopics onTopicSelect={vi.fn()} />
    );

    await waitFor(() => {
      expect(getPopularTopics).toHaveBeenCalled();
    });

    expect(container.firstChild).toBeNull();
  });

  it("aborts the request when the component unmounts", async () => {
    vi.mocked(getPopularTopics).mockImplementation(
      () => new Promise(() => {})
    );

    const { unmount } = render(
      <PopularTopics onTopicSelect={vi.fn()} />
    );

    await waitFor(() => {
      expect(getPopularTopics).toHaveBeenCalled();
    });

    const signal = vi.mocked(getPopularTopics).mock.calls[0][0];

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
