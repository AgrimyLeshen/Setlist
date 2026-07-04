import React, { useState } from 'react';
import { Link } from 'react-router-dom';

type GalleryItem = {
  id: number,
  title: string,
  type: string,
  cover_medium: string,
  genre: string
};

export default function MusicPageGalleryWidget({ title, items}: { title: string; items: GalleryItem[]}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 10;
  const displayedItems = items.slice(currentIndex, currentIndex + itemsPerPage);
  const hasMoreItems = currentIndex + itemsPerPage < items.length;
  let indexCounter = 0;

  const handleNextClick = () => {
    setCurrentIndex(currentIndex + itemsPerPage);
  };
  const handlePrevClick = () => {
    setCurrentIndex(Math.max(0, currentIndex - itemsPerPage));
  };

  return (
    <div className="HomepageGalleryWidget">
      <div className="flex items-center justify-between mb-4">
         <h2 className="text-left font-black px-5">{title}</h2>
         <button className='text-right text-[24px] text-black hover:text-gray-700'>Show More &gt;</button>
      </div>
      <hr></hr>
      <div className='mt-8 py-4 mb-8 mx-24 h-[500px] w-[1200px] bg-neutral-300 rounded-[20px] flex flex-wrap items-center justify-center'>
        {displayedItems.map((item, index) => {
            indexCounter++;
          if (indexCounter === 6) {
            index--;
            return (
              <>
                <button onClick={handlePrevClick} disabled={currentIndex === 0} className="w-[100px] h-[200px] my-[3px] object-cover object-center text-3xl disabled:opacity-20" key={index}>
                  &lt;
                </button>
                <button className="w-[200px] h-[200px] m-[3px] border border-black overflow-hidden rounded-lg hover:scale-[1.02] transition" key={index}>
                  <Link to={`/EntryPage/${item.type}/${item.id}`}>
                    <img 
                      className="w-[200px] h-[200px] object-cover object-center"
                      src={item.cover_medium}
                      alt={item.title}
                    />
                  </Link>
                </button>
              </>
            );
          } else if (indexCounter === 5) {
            index--;
            return (
              <>
                <button className="w-[200px] h-[200px] m-[3px] border border-black overflow-hidden rounded-lg hover:scale-[1.02] transition" key={index}>
                  <Link to={`/EntryPage/${item.type}/${item.id}`}>
                    <img 
                      className="w-[200px] h-[200px] object-cover object-center"
                      src={item.cover_medium}
                      alt={item.title}
                    />
                  </Link>
                </button>
                <button onClick={handleNextClick} disabled={!hasMoreItems} className="w-[100px] h-[200px] my-[3px] object-cover object-center text-3xl disabled:opacity-20" key={index}>
                    &gt;
                </button>
              </>
            );
        } else {
              return (
              <button className="w-[200px] h-[200px] m-[3px] border border-black overflow-hidden rounded-lg hover:scale-[1.02] transition" key={index}>
                <Link to={`/EntryPage/${item.type}/${item.id}`}>
                  <img
                    className="w-[200px] h-[200px] object-cover object-center"
                    src={item.cover_medium}
                    alt={item.title}
                  />
                </Link>
              </button>
            );
          }
        })}
      </div>
    </div>
  );
}
