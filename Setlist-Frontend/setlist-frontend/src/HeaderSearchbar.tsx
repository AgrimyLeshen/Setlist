

function HeaderSearchbar() {
  return (
    <button className="text-base w-8/20 h-full font-bold align-top">
       <form>
          <div className="flex flex-row items-center justify-center w-full h-full bg-neutral-300 rounded-[60px] px-3">
            <input className="w-8/9 h-[40px] text-black" type="text" placeholder="Search..." />
            <div className="w-1/9 h-[40px] justify-center items-center flex">
              <img className="w-[32px] h-[32px]" src="/MagnifyingGlass.svg" alt="Search" />
            </div>   
          </div>
        </form>
      </button>
  );
}

export default HeaderSearchbar;