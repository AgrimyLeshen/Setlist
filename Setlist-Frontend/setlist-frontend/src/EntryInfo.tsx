import { useState } from "react";
import EntryInfoDetails from "./EntryInfoDetails";
import type { Entry } from "./types/entry";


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
          <EntryInfoReviews reviews={[
            { id: 1, user: "Alice", userProfileImage: "/images/profiles/alice.jpg", rating: 5, genre: "Rock", content: "Absolutely loved this album! Every track is a masterpiece.", likes: 120 },
            { id: 2, user: "Bob", userProfileImage: "/images/profiles/bob.jpg", rating: 4, genre: "Pop", content: "Great album with some standout tracks. A few songs could be better.", likes: 85 },
            { id: 3, user: "Charlie", userProfileImage: "/images/profiles/charlie.jpg", rating: 3, genre: "Alternative", content: "It's an okay album. Some songs are good, but others feel a bit off.", likes: 45 }, 
            { id: 4, user: "Diana", userProfileImage: "/images/profiles/diana.jpg", rating: 5, genre: "Hip Hop", content: "This album is fire! The beats and lyrsics are top-notch.", likes: 200 },
            { id: 5, user: "Ethan", userProfileImage: "/images/profiles/ethan.jpg", rating: 2, genre: "Rock", content: "Not my cup of tea. I expected more from this artist.", likes: 30 },
            { id: 6, user: "Fiona", userProfileImage: "/images/profiles/fiona.jpg", rating: 4, genre: "Pop", content: "Really enjoyed this album. Some tracks are catchy and fun.", likes: 90 },
            { id: 7, user: "George", userProfileImage: "/images/profiles/george.jpg", rating: 1, genre: "Alternative", content: "I didn't like this album at all. It felt disjointed and uninspired.", likes: 10 },
            { id: 8, user: "Hannah", userProfileImage: "/images/profiles/hannah.jpg", rating: 5, genre: "Hip Hop", content: "This is one of the best albums I've heard in a long time. Highly recommend!", likes: 150 },
          ]} />
        )}
      </div>
    </section>
  );
}

export default EntryInfo;
