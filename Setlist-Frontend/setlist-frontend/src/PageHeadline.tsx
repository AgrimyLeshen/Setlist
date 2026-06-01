export enum PageHeadlineType {
  TitleSubtitle = "TitleSubtitle",
  TitleOnly = "TitleOnly"
}

function PageHeadline({type, headlineText, subtext }: {type: PageHeadlineType; headlineText: string; subtext?: string}) {
  if(type === PageHeadlineType.TitleSubtitle) {
    return (
      <>
        <hr className="my-1"/>
        <hr className="mb-4"/>
        <div className="PageHeadline h-[350px] mb-8 flex flex-row justify-center align-center">    
          <div className="order-0 flex w-3/11 h-full bg-gray-200 align-center justify-center">
            <img className="mx-auto" src="/MusicNote.svg" alt="Music Note" />
          </div> 
          <div className="order-1 w-5/11 h-full flex flex-col items-center justify-center">
            <h1 className="text-6xl font-black text-center">{headlineText}</h1>
            <p className="text-2xl text-gray-600 text-center">{subtext}</p>
          </div>
          <div className="order-2 flex w-3/11  bg-gray-200 align-center justify-center">
            <img className="mx-auto" src="/MusicNote.svg" alt="Music Note" />
          </div>
        </div>
    </>
    );}
    else if (type === PageHeadlineType.TitleOnly) {
      return (
        <>
          <hr className="my-1"/>
          <hr className="mb-4"/>
          <div className="PageHeadline h-[350px] mb-8 flex flex-row justify-center align-center">    
            <div className="order-0 flex w-3/11 h-full bg-gray-200 align-center justify-center">
              <img className="mx-auto" src="/MusicNote.svg" alt="Music Note" />
            </div> 
            <div className="order-1 w-5/11 h-full flex items-center justify-center text-5xl font-black text-center">
              <h1>{headlineText}</h1>
            </div>
            <div className="order-2 flex w-3/11  bg-gray-200 align-center justify-center">
              <img className="mx-auto" src="/MusicNote.svg" alt="Music Note" />
            </div>
          </div>
        </>
    );}
}

export default PageHeadline;