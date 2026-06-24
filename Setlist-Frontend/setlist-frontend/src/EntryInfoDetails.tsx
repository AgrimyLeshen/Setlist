import type { Entry } from "./types/entry";


type EntryDetailsProps = {
  entry: Entry;
};

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

function EntryInfoDetails({entry}: EntryDetailsProps) {
  return (
    <div className="space-y-8">
            <dl className="grid gap-y-4 gap-x-8">
              {[
                ["Artist", `${entry.artist}`],
                ["Genre", `${entry.genre}`],
                ["Type", `${entry.type}`],
                ["Length", formatDuration(entry.duration)],
                ["Release Date", `${entry.release_date}`],
                ["Label", `${entry.label}`],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center gap-4">
                  <dt className="min-w-[120px] text-sm font-medium text-slate-500">{label}:</dt>
                  <dd className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-900 shadow-sm">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
    );
}

export default EntryInfoDetails;
