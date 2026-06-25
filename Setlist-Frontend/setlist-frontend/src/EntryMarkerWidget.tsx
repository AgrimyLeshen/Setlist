import EntryMarkerButton, { MarkerType } from "./EntryMarkerButton";

function EntryMarkerWidget() {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-300">
      <EntryMarkerButton markerType={MarkerType.Listened} />
      <EntryMarkerButton markerType={MarkerType.Liked} />
      <EntryMarkerButton markerType={MarkerType.Backlog} />
    </div>
  );
}

export default EntryMarkerWidget;