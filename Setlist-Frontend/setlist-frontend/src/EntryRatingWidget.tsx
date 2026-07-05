import { useEffect, useMemo, useState } from "react";
import EntryMarkerWidget from "./EntryMarkerWidget";
import { getToken } from "./auth/auth";
import { EntryInteraction } from "./types/interaction";
import EntryMarkerButton, { MarkerType } from "./EntryMarkerButton";


type RatingCounts = {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
};

type EntryRatingWidgetProps = {
  entryId: string;
  entryType?: string;
  interaction: EntryInteraction | null;
  setInteraction: React.Dispatch<React.SetStateAction<EntryInteraction | null>>;
  threshold: number;
};

const defaultRatingCounts: RatingCounts = {
  1: 5,
  2: 10,
  3: 20,
  4: 40,
  5: 80,
};

function EntryRatingWidget({entryId, entryType, interaction, setInteraction, threshold = 0.5}: EntryRatingWidgetProps) {

  const rating = interaction?.ratings;
  const ratingData = rating?.distribution ?? defaultRatingCounts

  const token = getToken();
  const isLoggedIn = !!token;

  const [selectedRating, setSelectedRating] = useState(0);

  useEffect(() => {
    setSelectedRating(interaction?.ratings.user_status ?? 0);
  }, [interaction]);

  const [hoverRating, setHoverRating] = useState(0);

  const ratingKeys = [1, 2, 3, 4, 5] as const;


  const sendRating = async (rating: number) => {
    if (!token) return;

    const res = await fetch(
      `http://localhost:5000/api/entry/${entryId}/rate`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating }),
      }
    );

    if (!res.ok) {
      alert("Failed to submit rating");
    }
  };

  const handleClick = async (starIndex: number) => {
    if (!isLoggedIn) {
      alert("You must be logged in to rate");
      return;
    }

    setSelectedRating(starIndex);

    await sendRating(starIndex);
    const res = await fetch(`http://localhost:5000/api/entry/${entryId}/statistics`,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data: EntryInteraction = await res.json();
    setInteraction(data);

  };

  const computedAverage = useMemo(() => {
    if (!rating) return 0;

    const total = rating.total;
    if (total === 0) return 0;

    const sum = Object.entries(rating.distribution).reduce(
      (acc, [key, value]) => acc + Number(key) * value,
      0
    );

    return sum / total;
  }, [rating]);

  const maxCount = useMemo(() => {
    if (!rating) return 1;
    return Math.max(...Object.values(rating.distribution), 1);
  }, [rating]);

  const displayRating = hoverRating || selectedRating || rating?.user_status || computedAverage;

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
        onClick={() => handleClick(starIndex)}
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
            const count = ratingData[rating];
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
        <EntryMarkerWidget
          interaction={interaction}
          setInteraction={setInteraction}
          entryId={entryId}
          entryType={entryType}
        />
      </div>
      <hr className="my-6" ></hr>
    </section>
  );
}

export default EntryRatingWidget;
