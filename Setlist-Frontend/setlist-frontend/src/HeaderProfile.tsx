import { Link } from "react-router-dom";


function HeaderProfile({imgSrc, linkTo}: {imgSrc?: string; linkTo?: string}) {
  return (
    <button className="h-[50px] pt-[50px] mx-2 font-bold align-top text-white cursor-pointer">
      <div className="flex flex-row items-center justify-center w-full h-full">
        <Link to={linkTo || '/'}>
          <img className="w-[50px] h-[50px] rounded-full object-cover object-center" src={imgSrc || "/UserCircle.svg"} alt="Profile" />
        </Link>
      </div>
    </button>
  );
}

export default HeaderProfile;