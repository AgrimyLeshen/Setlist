import { Link } from "react-router-dom";
import EntryInfoReviewLikeButton from "./EntryInfoReviewLikeButton";
import { getToken } from "./auth/auth";
import { useEffect, useState } from "react";

type ListItem = {
  
  id: number;
  name: string;
  creator: string;
  creator_pfp: string | null;
  like_count: number;
  like_status: boolean;
  preview_covers: string[];
};

export default function ListGalleryWidget({title,items,}: {title: string; items: ListItem[]}) {

  const [localItems, setLocalItems] = useState<ListItem[]>([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const itemsPerPage = 3;
  const displayedItems = localItems.slice(currentIndex, currentIndex + itemsPerPage);
  const hasMoreItems = currentIndex + itemsPerPage < items.length;

  const handleNextClick = () => {
    setCurrentIndex(currentIndex + itemsPerPage);
  };

  const handlePrevClick = () => {
    setCurrentIndex(Math.max(0, currentIndex - itemsPerPage));
  };

  useEffect(() => {
    setLocalItems(items);
  }, [items]);
  
  const toggleLike = async (listId: number, nextState: boolean) => {
    const token = getToken();
    if (!token) {
      alert("You must be logged in.");
      return;
    }

    const method = nextState ? "PATCH" : "DELETE";

    const res = await fetch(`http://localhost:5000/api/list/${listId}/like`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) return;

    setLocalItems((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              like_status: nextState,
              like_count: l.like_count + (nextState ? 1 : -1),
            }
          : l
      )
    );
  };
     
  return (

    <div className="mb-10">
      <div className="flex justify-between items-center px-5 mb-4">
        <h2 className="font-black text-xl">{title}</h2>
        <button className="text-[18px] hover:text-gray-600">
          Show More &gt;
        </button>
      </div>
      <hr />

      <div className="mt-6 mx-24 h-[390px] bg-neutral-300 rounded-[20px] flex items-center gap-6 px-6">
          <button onClick={handlePrevClick} disabled={currentIndex === 0} className="w-[60px] text-3xl disabled:opacity-20">
            &lt;
          </button>
          {displayedItems.map((list) => (
            <div
              key={list.id}
              className="min-w-[320px] h-[330px] rounded-lg p-3 flex flex-col justify-between hover:scale-[1.02] transition"
            >
              <Link to={`/ListContentPage/${list.id}`}>
                <div className="flex items-center mb-4">
                  {(list.preview_covers?.length ? list.preview_covers.slice(0, 3) : []).map((cover, i) => (
                    <img
                      key={i}
                      src={cover}
                      className="w-[200px] h-[200px] rounded-md object-cover border shadow"
                      style={{
                        marginLeft: i === 0 ? 0 : -130,
                        zIndex: 10 - i,
                      }}
                    />
                  ))}
                  {(!list.preview_covers || list.preview_covers.length === 0) && Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-[200px] h-[200px] bg-white border shadow rounded-md"
                      style={{
                        marginLeft: i === 0 ? 0 : -130,
                        zIndex: 10 - i,
                      }}
                    />
                  ))}
                </div>

                <hr />

                <h3 className="font-bold truncate text-left">{list.name}</h3>
              </Link>

              <div className="text-sm text-gray-500 flex items-center gap-2">
                <img
                  src={list.creator_pfp ?? "https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37"
                  }
                  className="w-6 h-6 rounded-full"
                />
                <span>{list.creator}</span>
              </div>

              <div className="mt-2">
                <EntryInfoReviewLikeButton
                  reviewId={list.id}
                  likes={list.like_count}
                  isLiked={list.like_status}
                  onToggle={(next) => toggleLike(list.id, next)}
                />
              </div>
            </div>
          ))}
          <button onClick={handleNextClick} disabled={!hasMoreItems} className="w-[60px] text-3xl disabled:opacity-20">
            &gt;
          </button>
        </div>
      </div>
  );
}
