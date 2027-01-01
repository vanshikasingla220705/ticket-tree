"use client";

interface Props {
  value: number;
  saved: number;
  rootCount: number;
  topicCount: number;
  movedCount: number;
  isPreview: boolean;
  onChange: (value: number | null) => void;
}

export function ThresholdSlider({ value, saved, rootCount, topicCount, movedCount, isPreview, onChange }: Props) {
  return (
    <div className="threshold">
      <label htmlFor="threshold">Similarity needed to join a topic</label>
      <div className="threshold-control">
        < input
          id="threshold"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={value}
          onChange={(e) => {
            const next = Number(e.target.value);
            onChange(next === saved ? null : next);
          }}
        />
        <output htmlFor="threshold">{value.toFixed(2)}</output>
      </div>
      <p className="threshold-summary">
        {rootCount} main {rootCount === 1 ? "topic" : "topics"}, {topicCount - rootCount}{" "}
        {topicCount - rootCount === 1 ? "subtopic" : "subtopics"}
        {isPreview && (
          <>
            {". "}
            <strong>
              Preview only: {movedCount} {movedCount === 1 ? "topic moves" : "topics move"}.
            </strong>{" "}
            <button type="button" className="link" onClick={() => onChange(null)}>
              Back to {saved.toFixed(2)}
            </button>
          </>
        )}
      </p>
    </div>
  );
}