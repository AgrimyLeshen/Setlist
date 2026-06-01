import { PageHeadlineType } from "./PageHeadline";

function EntryHeadline({imgSource, headlineText}: {imgSource: string, headlineText: string}) {
    return (
      <>
        <div className="PageHeadline h-[350px] mb-2 flex flex-row justify-center align-center">    
          <div className="order-0 flex w-3/11 h-full bg-gray-200 align-center justify-center">
            <img className="mx-auto" src="/MusicNote.svg" alt="Music Note" />
          </div> 
          <div className="order-1 w-5/11 h-full flex flex-col items-center justify-center">
            <img className="mx-auto w-[300px] h-[300px] border-2 border-gray-300 rounded-[10px]" src={imgSource} alt="Album Cover" />
          </div>
          <div className="order-2 flex w-3/11  bg-gray-200 align-center justify-center">
            <img className="mx-auto" src="/MusicNote.svg" alt="Music Note" />
          </div>
        </div> 
        <div className="w-full text-center">
            <h1>{headlineText}</h1>
        </div>
        <hr className="my-1"/>
        <hr className="mb-4"/>
      </>
    );
}

export default EntryHeadline;