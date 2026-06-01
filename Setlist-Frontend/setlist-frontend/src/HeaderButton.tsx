

import { Link } from 'react-router-dom'

function HeaderButton({ text, imageSrc, linkTo }: { text: string; imageSrc: string; linkTo?: string }) {
  return (
    <button className="text-2xl w-5/20 h-full font-bold align-top text-white hover:bg-gray-200">
      <Link to={linkTo || '/'}>
        <div className="flex flex-row items-center justify-center w-full h-full">
          <img className="w-[50px] h-[50px]" src={imageSrc} alt={text} />
          <p className='px-1 w-[335px] text-2xl text-black'>{text}</p>
        </div>
      </Link>
    </button>
  );
}

export default HeaderButton;