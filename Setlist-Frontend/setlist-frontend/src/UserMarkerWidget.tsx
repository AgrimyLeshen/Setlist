import { UserStats } from "./types/userStats";

type MarkerType = {
  stats: UserStats | null;
  handlePress?: (interaction: string) => void;
}

function UserMarkerWidget({stats, handlePress}: MarkerType) {

  const interaction_like = "like"
  const interaction_listened = "listen"
  const interaction_backlogs = "backlogs"

  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-300 gap-6">
      <button
        className="hover:scale-[1.06] transition"
        onClick={() => handlePress?.(interaction_listened)}
      >
        <div className="flex items-center justify-center">
          <div className="flex flex-col items-center justify-center">
            <div className="flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl text-slate-300 bg-green-500">
              <img src="/Ear_active.svg" alt="Liked" className="flex h-[70px] w-[70px] justify-center items-center" />
            </div>
            <div className="flex flex-row items-center justify-center gap-2 text-black font-semibold">
              {stats?.listened}
            </div>
          </div>
        </div>
      </button>

      <button
        className="hover:scale-[1.06] transition"
        onClick={() => handlePress?.(interaction_like)}
      >
        <div className="flex items-center justify-center">
          <div className="flex flex-col items-center justify-center">
            <div className="flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl text-slate-300 bg-red-500">
              <img src="/Heart_active.svg" alt="Listened" className="flex h-[70px] w-[70px] justify-center items-center" />
            </div>
            <div className="flex flex-row items-center justify-center gap-2 text-black font-semibold">
              {stats?.liked}
            </div>
          </div>
        </div>
      </button>

      <button
        className="hover:scale-[1.06] transition"
        onClick={() => handlePress?.(interaction_backlogs)}
      >
        <div className="flex items-center justify-center">
          <div className="flex flex-col items-center justify-center">
            <div className="flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl text-slate-300 bg-blue-700">
              <img src="/Clock_active.svg" alt="Backlog" className="flex h-[70px] w-[70px] justify-center items-center" />
            </div>
            <div className="flex flex-row items-center justify-center gap-2 text-black font-semibold">
              {stats?.backlog}
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

export default UserMarkerWidget;
