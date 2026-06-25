import { useState } from "react";

export enum MarkerType {
  Liked = "Liked",
  Listened = "Listened",
  Backlog = "Backlog",
}

function EntryMarkerButton({ markerType }: { markerType: MarkerType }) {
  const [isMarked, setIsMarked] = useState(false);
  return (
    <div className="flex items-center justify-center">
      {markerType === MarkerType.Liked && (
      <div className="flex flex-col items-center justify-center">
        <button 
          className={`${isMarked ? "bg-red-400" : "bg-transparent border-2"} flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl transition-colors duration-200 focus:outline-none text-slate-300 hover:text-slate-500`}
          onClick={() => {
            setIsMarked(!isMarked)}
          //Information send to backend about the entry being marked as liked
          }
        >
          <img src={isMarked ? "/MusicNote.svg" : "/MusicNoteColored.svg"} alt="Liked" className={`flex h-[70px] w-[70px] justify-center items-center`} />
        </button>
        <div className="flex flex-row items-center justify-center gap-2">
          <img src="/MusicNote.svg" alt="Liked" className="h-[20px] w-[20px]" />
          {576/* Placeholder for the number of likes, this should be replaced with actual data from the backend */}
        </div>
      </div>
    )}

      {markerType === MarkerType.Listened && (
      <div>
        <button 
          className={`${isMarked ? "bg-green-400" : "bg-transparent border-2"} flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl transition-colors duration-200 focus:outline-none text-slate-300 hover:text-slate-500`}
          onClick={() => {
            setIsMarked(!isMarked)}
          //Information send to backend about the entry being marked as listened
        }
        >
        <img src={isMarked ? "/MusicNote.svg" : "/MusicNoteColored.svg"} alt="Listened" className={`flex h-[70px] w-[70px] justify-center items-center`} />
      </button>
      <div className="flex flex-row items-center justify-center gap-2">
          <img src="/MusicNote.svg" alt="Liked" className="h-[20px] w-[20px]" />
          {403/* Placeholder for the number of listens, this should be replaced with actual data from the backend */}
        </div>
    </div>
    )}
      {markerType === MarkerType.Backlog && (
      <div>
        <button 
          className={`${isMarked ? "bg-blue-700" : "bg-transparent border-2"} flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl transition-colors duration-200 focus:outline-none text-slate-300 hover:text-slate-500`}
          onClick={() => {
            setIsMarked(!isMarked)}
          //Information send to backend about the entry being marked as backlog
        }
        >
        <img src={isMarked ? "/MusicNote.svg" : "/MusicNoteColored.svg"} alt="Backlog" className={`flex h-[70px] w-[70px] justify-center items-center`} />
        </button>
        <div className="flex flex-row items-center justify-center gap-2">
          <img src="/MusicNote.svg" alt="Liked" className="h-[20px] w-[20px]" />
          {67/* Placeholder for the number of backlog items, this should be replaced with actual data from the backend */}
        </div>
      </div>
    )}
    </div>
  );
}

export default EntryMarkerButton;