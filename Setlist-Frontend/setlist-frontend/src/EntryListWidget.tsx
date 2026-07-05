import { Link } from "react-router-dom";
import EntryInfoReviewLikeButton from "./EntryInfoReviewLikeButton";
import { getToken } from "./auth/auth";
import { useEffect, useState } from "react";
import { Entry } from "./types/entry";

type ListItem = {
  
  id: number;
  name: string;
  creator: string;
  creator_pfp: string | null;
  like_count: number;
  like_status: boolean;
  preview_covers: string[];

  has_entry?: boolean;
};

type ExtendedItem = | ListItem | { id: string; isCreate: true };

export default function EntryListWidget({items, entry_id}: {items: ListItem[], entry_id: string}) {

    const token = getToken();
    const [localItems, setLocalItems] = useState<ListItem[]>(items);
    const [currentIndex, setCurrentIndex] = useState(0);
    const itemsPerPage = 3;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newName, setNewName] = useState("");
    const [newDescription, setNewDescription] = useState("");

    useEffect(() => {
        setLocalItems(items);
    }, [items]);
 
    const extendedItems: ExtendedItem[] = [
        { id: "new", isCreate: true },
        ...localItems,
    ];

    const displayedItems = extendedItems.slice(currentIndex, currentIndex + itemsPerPage);
    const hasMoreItems = currentIndex + itemsPerPage < extendedItems.length;

    const handleNextClick = () => {
        setCurrentIndex(currentIndex + itemsPerPage);
    };

    const handlePrevClick = () => {
        setCurrentIndex(Math.max(0, currentIndex - itemsPerPage));
    };

    const toggleLike = async (listId: number, nextState: boolean) => {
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

    const handleCreateList = () => {
        setIsModalOpen(true);
    }

    const handleSubmitList = async () => {
        if (!token) {
            alert("You must be logged in.");
            return;
        }

        const res = await fetch(`http://localhost:5000/api/list/create`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: newName,
                description: newDescription,
            }),
        }); 
        if(!res.ok) return;

        const data = await res.json();
        console.log(data);
        setLocalItems(prev => [data.list, ...prev]);

        setIsModalOpen(false);
        setNewName("");
        setNewDescription("");
        setCurrentIndex(0);
    };

    const handleAddEntry = async (listId: number) => {
        if (!token) {
            alert("You must be logged in.");
            return;
        }

        setLocalItems(prev =>
            prev.map(l =>
                l.id === listId
                    ? { ...l, has_entry: true }
                    : l
            )
        );
        try {
            const res = await fetch(`http://localhost:5000/api/list/${listId}/entry/${entry_id}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }); 
            if(!res.ok) return;

            window.location.reload();
        }
        catch (err) {
            setLocalItems(prev =>
                prev.map(l =>
                    l.id === listId
                        ? { ...l, has_entry: false }
                        : l
                )
            );
        }
        
    }
        
    return (

    <div className="mb-10">
      <div className="flex justify-between items-center px-5 mb-4">
        <h2 className="font-black text-xl">Add to List</h2>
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
                "isCreate" in list ? (
                    <button
                        key="create"
                        onClick={handleCreateList}
                        className="min-w-[320px] h-[330px] rounded-lg p-3 flex flex-col justify-between hover:scale-[1.02] transition"
                    >
                        <div className="flex items-center mb-4">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div
                                key={i}
                                className="w-[200px] h-[200px] bg-white border shadow rounded-md flex items-center justify-center text-4xl font-bold"
                                style={{
                                    marginLeft: i === 0 ? 0 : -130,
                                    zIndex: 10 - i,
                                }}
                                >
                                +

                            </div>
                        ))}
                        </div>

                        <hr />

                        <h3 className="font-bold truncate text-left text-gray-700">
                        Create new list
                        </h3>
                    </button>
                ) : (

                    <div
                    key={list.id}
                    className="min-w-[320px] h-[330px] rounded-lg p-3 flex flex-col justify-between hover:scale-[1.02] transition"
                    >
                    <button 
                        onClick={() => handleAddEntry(list.id)}
                        disabled={list.has_entry}
                    >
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
                    </button>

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
                )
            ))}
            <button onClick={handleNextClick} disabled={!hasMoreItems} className="w-[60px] text-3xl disabled:opacity-20">
                &gt;
            </button>
        </div>
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white w-[400px] p-6 rounded-lg shadow-lg">
                        <h2 className="text-xl font-bold mb-4">
                            Create new list
                        </h2>
                        <input
                            className="w-full border p-2 mb-3 rounded"
                            placeholder="List name"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                        />
                        <textarea
                            className="w-full border p-2 mb-3 rounded"
                            placeholder="Description"
                            value={newDescription}
                            onChange={(e) => setNewDescription(e.target.value)}
                        />
                        <div className="flex justify-end gap-2">
                            <button
                            onClick={() => setIsModalOpen(false)}
                            className="px-3 py-1 border rounded"
                            >
                            Cancel
                            </button>
                            <button
                            onClick={handleSubmitList}
                            className="px-3 py-1 bg-black text-white rounded"
                            >
                            Create
                            </button>
                        </div>
                    </div>
                </div>
            )}
      </div>
    );
}
