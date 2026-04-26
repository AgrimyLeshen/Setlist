import React from 'react';

type GalleryItem = {
  src: string;
  alt: string;
  linkTo?: string;
};

function HomepageGalleryWidget({
  title,
  items,
}: {
  title: string;
  items: GalleryItem[];
}) {
  return (
    <div className="HomepageGalleryWidget">
      <h2>{title}</h2>
      {items.map((item, index) => (
        <button className="w-[200px] h-[200px] p-[3px] border border-black overflow-hidden" key={index}>
          <a href={item.linkTo}>
            <img className="w-[200px] h-[200px] object-cover object-center" src={item.src} alt={item.alt} />
          </a>
        </button>
      ))}
    </div>
  );
}

export default HomepageGalleryWidget