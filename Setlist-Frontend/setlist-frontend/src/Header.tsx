'use client';

import { Link } from "react-router-dom";
import HeaderButton from "./HeaderButton";
import HeaderProfile from "./HeaderProfile";
import HeaderSearchbar from "./HeaderSearchbar";
import { useAuth } from "./auth/AuthContext";

function Header() {

  const {user} = useAuth();
  const defaultPicture = "https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37"

  return (
    <div className="Header mb-8 flex flex-row h-[100px] h-max-[100px] w-screen justify-center fixed top-0 left-0 bg-white drop-shadow-lg z-50">
      <div className="Header mb-8 flex flex-row h-[100px] w-771/1000 ">
        <div className="order-0 w-1/4 h-full items-center justify-center">
          <button className="w-full h-full">
            <Link to="/" className="w-full h-full">
              <img className="w-full h-full items-left justify-left" src="/Header_logo.svg" alt="Logo" />
            </Link>
          </button>
        </div>
        <div className="order-1 w-1/4 h-full"/>
        <div className="order-2 w-1/2 h-full flex">

          <HeaderButton text="Music" imageSrc="/MusicNote.svg" linkTo="/MusicPage" />
          <HeaderButton text="Lists" imageSrc="/Notepad.svg" linkTo="/Homepage" />

          <HeaderSearchbar />
          
          <HeaderProfile linkTo={user ? `/UserPage/${user?.user_id}` : `/Login`} imgSrc={user?.profile_picture ?? defaultPicture} />
        </div>
      </div>
    </div>
  );
}

export default Header;
