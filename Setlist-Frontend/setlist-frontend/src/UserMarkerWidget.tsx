function UserMarkerWidget() {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-300">
      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center justify-center">
          <div className="flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl text-slate-300">
            <img src="/MusicNoteColored.svg" alt="Liked" className="flex h-[70px] w-[70px] justify-center items-center" />
          </div>
          <div className="flex flex-row items-center justify-center gap-2 text-black font-semibold">
            {576}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center justify-center">
          <div className="flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl text-slate-300">
            <img src="/MusicNoteColored.svg" alt="Listened" className="flex h-[70px] w-[70px] justify-center items-center" />
          </div>
          <div className="flex flex-row items-center justify-center gap-2 text-black font-semibold">
            {403}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <div className="flex flex-col items-center justify-center">
          <div className="flex m-1 rounded-[50px] h-[100px] min-w-[100px] items-center justify-center text-5xl text-slate-300">
            <img src="/MusicNoteColored.svg" alt="Backlog" className="flex h-[70px] w-[70px] justify-center items-center" />
          </div>
          <div className="flex flex-row items-center justify-center gap-2 text-black font-semibold">
            {67}
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserMarkerWidget;
