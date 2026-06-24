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
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-slate-900">Popular reviews</h2>
              <button className="text-sm font-semibold text-slate-600 hover:text-slate-900">Show more &rarr;</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((review) => (
                <article key={review} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">Review by Rbotnik_99</p>
                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                    <span>★★★★☆</span>
                    <span>•</span>
                    <span>Metal</span>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-700">
                    “One of the albums of all time. This release has amazing energy, huge riffs, and a production style that really stands out.”
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <span>1,456 likes</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default EntryInfo;
