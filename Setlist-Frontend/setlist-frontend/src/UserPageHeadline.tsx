type UserPageHeadlineProps = {
  UserName: string;
  UserProfileImage?: string;
  UserEntriesRated?: number;
  UserLists?: number;
  UserFriends?: number;
};

function UserPageHeadline({ UserName, UserProfileImage, UserEntriesRated, UserLists, UserFriends }: UserPageHeadlineProps) {
    return (
      <>
        <div className="UserHeadline h-[350px] mb-8 flex flex-row justify-center align-center">    
          <div className="order-0 flex w-3/11 h-full bg-gray-200 align-center justify-center">
            <img className="mx-auto" src="/MusicNote.svg" alt="Music Note" />
          </div> 
          <div className="order-1 w-5/11 h-full flex flex-col items-center justify-center">
            <img className="h-[200px] w-[200px] rounded-full mx-auto" src={UserProfileImage || "https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37"} alt="User Profile" />
            <h1 className="text-6xl font-black text-center">{UserName}</h1>
            <div className="flex flex-row items-center justify-center gap-8">
              <span className="text-lg font-semibold text-slate-700"><span className="font-bold text-black">{UserEntriesRated}</span><span> Entries rated </span></span>
              <span className="text-lg font-semibold text-slate-700"><span className="font-bold text-black">{UserLists}</span><span> Lists </span></span>
              <span className="text-lg font-semibold text-slate-700"><span className="font-bold text-black">{UserFriends}</span><span> Friends </span></span>
            </div>        
          </div>
          <div className="order-2 flex w-3/11  bg-gray-200 align-center justify-center">
            <img className="mx-auto" src="/MusicNote.svg" alt="Music Note" />
          </div>
        </div>
        <hr/>
      </>
  );
}

export default UserPageHeadline;