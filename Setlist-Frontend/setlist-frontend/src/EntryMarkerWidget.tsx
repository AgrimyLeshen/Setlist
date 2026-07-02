import EntryMarkerButton, { markerConfig, MarkerType } from "./EntryMarkerButton";
import { getToken } from "./auth/auth";
import type { EntryInteraction } from "./types/interaction";

type Props = {
  interaction: EntryInteraction | null;
  setInteraction: React.Dispatch<React.SetStateAction<EntryInteraction | null>>;
  entryId: string;
  entryType?: string;
};

function EntryMarkerWidget({interaction, entryId, entryType, setInteraction}: Props) {

  const token = getToken();

  const toggleMarker = async (marker: MarkerType, nextState: boolean) => {
    if (!token) {
      alert("You must be logged in.");
      return;
    }

    const route = markerConfig[marker].route
    
    const res = await fetch(`http://localhost:5000/api/entry/${entryId}/${route}`,
      {
        method: nextState ? "PATCH" : "DELETE",
        headers: {
           Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok){
      alert("Request failed");
      return;
    }

    setInteraction(prev => {
  if (!prev) return prev;

  const updated = structuredClone(prev);

  const key =
    marker === MarkerType.Liked
      ? "likes"
      : marker === MarkerType.Listened
      ? "listened"
      : "backlog";

  const current = updated[key];

  // toggle user state
  current.user_status = nextState;

  // counter korrekt anpassen
  current.total += nextState ? 1 : -1;

  return updated;
});
  }

  return (
    <div className="flex h-24 w-15 items-center justify-center rounded-full bg-slate-100 text-slate-300 gap-5">
      <EntryMarkerButton
        markerType={MarkerType.Listened}
        isMarked={interaction?.listened.user_status ?? false}
        count={interaction?.listened.total ?? 0}
        onChange={(next) => toggleMarker(MarkerType.Listened, next)}
      />
      <EntryMarkerButton
        markerType={MarkerType.Liked}
        isMarked={interaction?.likes.user_status ?? false}
        count={interaction?.likes.total ?? 0}
        onChange={(next) => toggleMarker(MarkerType.Liked, next)}
      />
      <EntryMarkerButton
        markerType={MarkerType.Backlog}
        isMarked={interaction?.backlog.user_status ?? false}
        count={interaction?.backlog.total ?? 0}
        onChange={(next) => toggleMarker(MarkerType.Backlog, next)}
      />
    </div>
  );
}

export default EntryMarkerWidget;