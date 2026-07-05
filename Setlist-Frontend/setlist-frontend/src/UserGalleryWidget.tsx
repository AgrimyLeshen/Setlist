import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";
import { useAuth } from './auth/AuthContext';

type GalleryItem = {
  id: number,
  title: string;
  type: string,
  cover_medium: string,
  genre: string;
};

type Props = {
  title: string;
  items: GalleryItem[];
  handlePress?: (interaction: string) => void;
}

function UserGalleryWidget({ title, items, handlePress}: Props) {
  
  const interaction = "rated"

  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 5;
  const displayedItems = items.slice(currentIndex, currentIndex + itemsPerPage);
  const hasMoreItems = currentIndex + itemsPerPage < items.length;

  const handleNextClick = () => {
    setCurrentIndex(currentIndex + itemsPerPage);
  };
  const handlePrevClick = () => {
    setCurrentIndex(Math.max(0, currentIndex - itemsPerPage));
  };


  return (
    <div className="UserGalleryWidget">
      <hr className="my-6" />
      <div className="flex items-center justify-between mb-4">
         <h2 className="text-left font-black px-5">{title}</h2>
          <button 
            className='text-right text-[24px] text-black hover:text-gray-700'
            onClick={() => handlePress?.(interaction)}
          >
          Show More &gt;
          </button>
      </div>
      <div className='mt-8 py-4 mb-8 mx-24 bg-neutral-300 rounded-[20px] flex justify-center'>
        <button onClick={handlePrevClick} disabled={currentIndex === 0} className="w-[100px] h-[200px] my-[3px] object-cover object-center text-3xl disabled:opacity-50">
          &lt;
        </button>
        {displayedItems.map((item, index) => (
          <button className="w-[200px] h-[200px] m-[3px] border border-black overflow-hidden rounded-lg hover:scale-[1.02] transition" key={index}>
            <Link to={`/EntryPage/${item.type}/${item.id}`}>
              <img className="w-[200px] h-[200px] object-cover object-center" src={item.cover_medium} alt={item.title} />
            </Link>
          </button>
        ))}
        <button onClick={handleNextClick} disabled={!hasMoreItems} className="w-[100px] h-[200px] my-[3px] object-cover object-center text-3xl disabled:opacity-50">
          &gt;
        </button>
      </div>
    </div>
  );
}

export default UserGalleryWidget