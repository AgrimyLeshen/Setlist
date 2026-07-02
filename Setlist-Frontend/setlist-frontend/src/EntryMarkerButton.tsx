export enum MarkerType {
  Liked = "Liked",
  Listened = "Listened",
  Backlog = "Backlog",
};

type EntryMarkerButtonProps = {
  markerType: MarkerType;
  isMarked: boolean;
  count: number;
  onChange: (nextState: boolean) => void;
};

export const markerConfig = {
  [MarkerType.Liked]: {
    route: "like",
    activeColor: "bg-red-500",
    activeIcon: "/Heart_active.svg",
    inactiveIcon: "/Heart_inactive.svg",
    label: "Liked",
  },
  [MarkerType.Listened]: {
    route: "listen",
    activeColor: "bg-green-500",
    activeIcon: "/Ear_active.svg",
    inactiveIcon: "/Ear_inactive.svg",
    label: "Listened",
  },
  [MarkerType.Backlog]: {
    route: "backlog",
    activeColor: "bg-blue-700",
    activeIcon: "/Clock_active.svg",
    inactiveIcon: "/Clock_inactive.svg",
    label: "Backlog",
  },
} as const;

function EntryMarkerButton({markerType,isMarked,count,onChange}: EntryMarkerButtonProps) {

  const marker = markerConfig[markerType];

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={() => onChange(!isMarked)}
        className={`flex h-28 w-28 items-center justify-center rounded-full transition-all duration-200
          ${
            isMarked
              ? `${marker.activeColor}`
              : "bg-white border-2 border-gray-300"
          }
        `}
      >
        <img
          src={isMarked ? marker.activeIcon : marker.inactiveIcon}
          alt={marker.label}
          className="h-16 w-16"
        />
      </button>

      <div className="mt-3 flex items-center gap-2">
        <img
          src={marker.inactiveIcon}
          alt=""
          className="h-5 w-5"
        />
        <span>{count}</span>
      </div>
    </div>
  );
}

export default EntryMarkerButton;