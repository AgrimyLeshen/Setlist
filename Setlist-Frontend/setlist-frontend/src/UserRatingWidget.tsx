import { useMemo } from "react";
import EntryMarkerWidget from "./EntryMarkerWidget";
import UserMarkerWidget from "./UserMarkerWidget";
import { UserStats } from "./types/userStats";

type RatingCounts = {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
};

type UserRatingWidgetProps = {
  averageRating?: number;
  threshold?: number;
  stats: UserStats | null;
  handlePress?: (interaction: string) => void;
};

const defaultRatingCounts: RatingCounts = {
  1: 12,
  2: 24,
  3: 38,
  4: 67,
  5: 51,
};

function UserRatingWidget({averageRating, threshold = 0.5, stats, handlePress}: UserRatingWidgetProps) {

  const ratingKeys = [1, 2, 3, 4, 5] as const;

  const ratings = stats?.ratings;
  const ratingCounts = ratings?.distribution ?? defaultRatingCounts

  const computedAverage = useMemo(() => {
    if (averageRating !== undefined) {
      return averageRating;
    }

    const total = Object.values(ratingCounts).reduce((sum, value) => sum + value, 0);
    if (total === 0) return 0;

    const sum = Object.entries(ratingCounts).reduce((acc, [key, value]) => acc + Number(key) * value, 0);
    return sum / total;
  }, [averageRating, ratingCounts]);

  const maxCount = useMemo(() => Math.max(...Object.values(ratingCounts), 1), [ratingCounts]);
  const totalReviews = useMemo(() => Object.values(ratingCounts).reduce((s, v) => s + v, 0), [ratingCounts]);

  const getActiveCount = (value: number) => {
    if (Number.isInteger(value)) return Math.floor(value);
    const base = Math.floor(value);
    return base + (value - base > threshold ? 1 : 0);
  };

  const activeCount = getActiveCount(computedAverage);

  const renderStar = (starIndex: number) => {
    const isActive = starIndex <= activeCount;

    return (
      <span
        key={starIndex}
        aria-hidden
        className={`inline-flex h-16 w-16 items-center justify-center rounded-none bg-transparent text-6xl ${
          isActive
            ? "text-transparent bg-clip-text bg-gradient-to-br from-sky-400 via-violet-500 to-fuchsia-600"
            : "text-slate-300"
        }`}
      >
        ★
      </span>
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

          <div className="flex flex-col items-center">
            <p className="text-3xl font-bold text-slate-800">
              {totalReviews.toLocaleString()}
            </p>
            <p className="text-sm font-semibold text-slate-500">
              {`Average rating ${computedAverage.toFixed(1)} out of 5`}
            </p>
          </div>
        </div>
      </div>
      <hr className="my-6 border-slate-200" />
      <div className="py-5 flex items-center justify-center gap-6">
        <UserMarkerWidget stats={stats} handlePress={handlePress}/>
      </div>
    </section>
  );
}

export default UserRatingWidget;