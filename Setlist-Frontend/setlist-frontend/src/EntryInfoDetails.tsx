

function EntryInfoDetails({ APIRoute }: { APIRoute: string }) {
  return (
    <div className="space-y-8">
            <dl className="grid gap-y-4 gap-x-8">
              {[
                ["API Route", `${APIRoute}`],
                ["Artist", "Trivium"],
                ["Genre", "Metal"],
                ["Type", "EP"],
                ["Length", "24:33"],
                ["Release Date", "31.10.2025"],
                ["Label", "idk wtf"],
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
