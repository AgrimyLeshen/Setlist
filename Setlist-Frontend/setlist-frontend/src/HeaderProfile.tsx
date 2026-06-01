

function HeaderProfile({imgSrc}: {imgSrc?: string}) {
  return (
    <button className="h-[50px] pt-[50px] mx-2 font-bold align-top text-white cursor-pointer">
      <div className="flex flex-row items-center justify-center w-full h-full">
        <img className="w-[50px] h-[50px] rounded-full object-cover object-center" src={imgSrc || "/UserCircle.svg"} alt="Profile" />
      </div>
    </button>
  );
}

export default HeaderProfile;