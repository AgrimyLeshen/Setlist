import { useMemo, useState } from "react";
import EntryMarkerWidget from "./EntryMarkerWidget";

type RatingCounts = {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
};

type EntryRatingWidgetProps = {
  ratingCounts?: RatingCounts;
  averageRating?: number;
  threshold?: number;
};

const defaultRatingCounts: RatingCounts = {
  1: 5,
  2: 10,
  3: 20,
  4: 40,
  5: 80,
};

function EntryRatingWidget({
  ratingCounts = defaultRatingCounts,
  averageRating,
  threshold = 0.5,
}: EntryRatingWidgetProps) {
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const ratingKeys = [1, 2, 3, 4, 5] as const;

  const computedAverage = useMemo(() => {
    if (averageRating !== undefined) {
      return averageRating;
    }

    const total = Object.values(ratingCounts).reduce((sum, value) => sum + value, 0);
    if (total === 0) {
      return 0;
    }

    const sum = Object.entries(ratingCounts).reduce(
      (acc, [key, value]) => acc + Number(key) * value,
      0
    );

    return sum / total;
  }, [averageRating, ratingCounts]);

  const maxCount = useMemo(
    () => Math.max(...Object.values(ratingCounts), 1),
    [ratingCounts]
  );

  const displayRating = hoverRating || selectedRating || computedAverage;

  const getActiveCount = (value: number) => {
    if (Number.isInteger(value)) return Math.floor(value);
    const base = Math.floor(value);
    return base + (value - base > threshold ? 1 : 0);
  };

  const activeCount = getActiveCount(displayRating);

  const renderStar = (starIndex: number) => {
    const isActive = starIndex <= activeCount;

    return (
      <button
        key={starIndex}
        type="button"
        onMouseEnter={() => setHoverRating(starIndex)}
        onMouseLeave={() => setHoverRating(0)}
        onClick={() => setSelectedRating(starIndex)}
        aria-label={`Rate ${starIndex} star${starIndex > 1 ? "s" : ""}`}
        className={`inline-flex h-16 w-16 items-center justify-center rounded-none bg-transparent text-6xl transition-colors duration-200 focus:outline-none ${
          isActive
            ? "text-transparent bg-clip-text bg-gradient-to-br from-sky-400 via-violet-500 to-fuchsia-600"
            : "text-slate-300 hover:text-slate-500"
        }`}
      >
        ★
      </button>
    );
  };

  return (
    <section className="mx-auto w-full max-w-4xl rounded-[32px] items-center justify-center p-6 mt-4]">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-5 gap-0 px-4">
          {ratingKeys.map((rating) => {
            const count = ratingCounts[rating];
            const height = Math.max((count / maxCount) * 100, 18);
            return (
              <div key={rating} className="flex flex-col items-center gap-0">
                <div className="relative flex h-32 w-10 items-end overflow-hidden rounded-xl bg-slate-100">
                  <div
                    className="w-full rounded-xl bg-sky-500 transition-all duration-300"
                    style={{ height: `${height}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-slate-600">
                  {rating === 1 || rating === 5 ? (rating === 1 ? "★" : "★★★★★") : ""}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            {Array.from({ length: 5 }, (_, index) => renderStar(index + 1))}
          </div>
          <p className="text-sm font-semibold text-slate-500">
            {selectedRating
              ? `You selected ${selectedRating} star${selectedRating > 1 ? "s" : ""}`
              : `Average rating ${computedAverage.toFixed(1)} out of 5`}
          </p>
        </div>
      </div>
      <hr className="my-6 border-slate-200" />
      <div className="py-5 flex items-center justify-center gap-6">
        <EntryMarkerWidget />
      </div>
      <hr className="my-6" ></hr>
    </section>
  );
}

export default EntryRatingWidget;
