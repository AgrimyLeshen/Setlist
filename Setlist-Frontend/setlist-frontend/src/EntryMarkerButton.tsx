import { useState } from "react";

enum MarkerType {
  Liked = "Liked",
  Listened = "Listened",
  Backlog = "Backlog",
}

function EntryMarkerButton(){
  return (
    <button className="flex h-[50px] w-[50px] items-center justify-center rounded-none bg-transparent text-5xl transition-colors duration-200 focus:outline-none text-slate-300 hover:text-slate-500">
      <img src="/MusicNote.svg" alt="Marker Icon" className="h-[50px] w-[50px]" />
    </button>
  );
}

export default EntryMarkerButton;