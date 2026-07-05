import { useEffect, useMemo, useState } from "react";
import EntryInfoDetails from "./EntryInfoDetails";
import type { Entry } from "./types/entry";
import EntryInfoReviews, { EntryReview } from "./EntryInfoReviews";
import { getToken } from "./auth/auth";
import CommentCreateButton from "./CommentCreateButton"

type EntryInfoProps = {
    entry: Entry;
}

const tabs = [
  { id: "details", label: "Details" },
  { id: "tracks", label: "Tracks" },
  { id: "reviews", label: "Reviews" },
];

function EntryInfo({entry}: EntryInfoProps) {

  const [activeTab, setActiveTab] = useState("details");
  const [reviews, setReviews] = useState<EntryReview[]>([]);
  const token = getToken();
  const id = entry.id

  const addComment = (newComment: any) => {
    setReviews(prev => [newComment, ...prev]);
  };

  useEffect(() => {
    if (!id) return;

    fetch(`http://localhost:5000/api/entry/${id}/comments`, {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {}
    })
      .then((res) => res.json())
      .then((data) => {console.log(data);
        setReviews(data);
      })
    .catch(console.error);
  }, [id]);

  const newestReviews = [...reviews];
  const popularReviews = useMemo(() => [...reviews].sort((a, b) => b.like_count - a.like_count),[reviews]);

  const toggleLike = async (reviewId: number, nextState: boolean) => {

    if (!token) {
      alert("You must be logged in.");
      return;
    }

    const method = nextState ? "PATCH" : "DELETE";

    const res = await fetch(`http://localhost:5000/api/entry/${id}/comments/${reviewId}/like`,
      {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!res.ok) {
      console.error("Like request failed");
      return;
    }

    setReviews(prev =>
      prev.map(r =>
        r.id === reviewId
          ? {
              ...r,
              like_status: nextState,
              like_count: r.like_count + (nextState ? 1 : -1),
            }
          : r
      )
    );
  };

  return (
    <section className="w-full mx-auto px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-center mb-6">
        <div className="flex-1 h-px bg-slate-300" />

        <div className="mx-6 flex flex-col items-center">
          <nav className="flex gap-12 items-end mb-3" aria-label="Entry tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={activeTab === tab.id}
                className="relative -mb-1"
              >
                <span
                  className={`block text-3xl font-bold tracking-tight ${
                    activeTab === tab.id ? "text-slate-900" : "text-slate-700"
                  }`}
                >
                  {tab.label}
                </span>

                {activeTab === tab.id ? (
                  <span className="absolute left-0 right-0 -bottom-4 flex justify-center">
                    <span className="h-3 w-44 bg-slate-900" />
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex-1 h-px bg-slate-300" />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {activeTab === "details" && (
          <EntryInfoDetails entry={entry} />
        )}

        {activeTab === "tracks" && (
          <div className="space-y-6">
            <ol className="space-y-3">
              {[
                ["Bury me with my Screams", "Trivium", "5:45"],
                ["Struck Dead", "Trivium", "5:45"],
                ["Six Walls", "Trivium", "5:45"],
              ].map(([name, artist, duration], index) => (
                <li
                  key={name}
                  className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">{name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-900">{artist}</span>
                    <span>{duration}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-10">
            <CommentCreateButton entry_id={entry.id} onNewComment={addComment}/>
            <EntryInfoReviews
              title="Popular Reviews"
              reviews={popularReviews} 
              onToggleLike={toggleLike}
            />
            <EntryInfoReviews
              title="Newest Reviews"
              reviews={newestReviews} 
              onToggleLike={toggleLike}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default EntryInfo;
