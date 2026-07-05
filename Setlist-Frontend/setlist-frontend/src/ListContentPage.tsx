import { useParams } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import { useEffect, useMemo, useState } from "react";
import { getToken } from "./auth/auth";
import ListContent from "./ListContent";
import EntryInfoReviews, { EntryReview } from "./EntryInfoReviews";
import CommentCreateButton from "./CommentCreateButton"

type Entry = {
  id: number,
  title: string,
  type: string,
  cover_medium: string,
  genre: string
}

type List = {
    creator: string;
    creator_pfp: string;
    description: string;
    id: number;
    name: string;
    preview_covers: string[];
}

export default function ListContentPage() {

    const { id } = useParams<{ id: string }>();
    const token = getToken();
    const [entries, setEntries] = useState<Entry[]>([]);
    const [list, setList] = useState<List | null>(null);
    const [reviews, setReviews] = useState<EntryReview[]>([]);

    const addComment = (newComment: any) => {
        setReviews(prev => [newComment, ...prev]);
    };

    useEffect(() => {
        if (!id) return;

        fetch(`http://localhost:5000/api/list/content/${id}`, {
            headers: token
                ? { Authorization: `Bearer ${token}` }
                : {}
        })
        .then((res) => res.json())
        .then(data => {
            setList(data.list);
            setEntries(data.content);
        })
        .catch(console.error);

        fetch(`http://localhost:5000/api/entry/${id}/comments`, {
        headers: token
            ? { Authorization: `Bearer ${token}` }
            : {}
        })
        .then((res) => res.json())
        .then((data) => {console.log(data);
            setReviews(data);
        })
        .catch(console.error);

    }, [id]);

    const newestReviews = [...reviews];
    const popularReviews = useMemo(() => [...reviews].sort((a, b) => b.like_count - a.like_count),[reviews]);
    
    const toggleLike = async (reviewId: number, nextState: boolean) => {
    
        if (!token) {
          alert("You must be logged in.");
          return;
        }
    
        const method = nextState ? "PATCH" : "DELETE";
    
        const res = await fetch(`http://localhost:5000/api/entry/${id}/comments/${reviewId}/like`,
          {
            method,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
    
        if (!res.ok) {
          console.error("Like request failed");
          return;
        }
    
        setReviews(prev =>
          prev.map(r =>
            r.id === reviewId
              ? {
                  ...r,
                  like_status: nextState,
                  like_count: r.like_count + (nextState ? 1 : -1),
                }
              : r
          )
        );
    };

    return (
        <>
            <Header />
            <HeaderSpacer />
            <>
                <div className="PageHeadline h-[350px] mb-2 flex flex-row justify-center align-center gap-24">    
                    <div className="order-0 flex w-3/11 h-full align-center justify-center">
                        <img className="mx-auto" src="/deco_l.png" alt="Music Note" />
                    </div> 
                    <div className="flex items-center mb-4">
                    {(list?.preview_covers?.length ? list.preview_covers.slice(0, 3) : []).map((cover, i) => (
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
                    {(!list?.preview_covers || list.preview_covers.length === 0) && Array.from({ length: 3 }).map((_, i) => (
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
                    <div className="order-2 flex w-3/11 align-center justify-center">
                        <img className="mx-auto" src="/deco_r.png" alt="Music Note" />
                    </div>
                </div> 
                <div className="w-full text-center">
                    <h1>{list?.name}</h1>
                
                    <div className="flex justify-center items-center gap-3 mt-3 text-gray-500">
                        <img
                            src={list?.creator_pfp ?? "https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37"}
                            className="w-10 h-10 rounded-full"
                        />
                        <h2>List by {list?.creator}</h2>
                    </div>
                </div>
                <hr className="my-1"/>
                <hr className="mb-4"/>
                <div className="w-full text-center">
                    <h3>{list?.description}</h3>
                </div>
            </>
            <div className="space-y-20">
                <ListContent items={entries}/>
                <div className="space-y-8">
                <CommentCreateButton entry_id={list?.id} onNewComment={addComment}/>
                <EntryInfoReviews
                title="Popular Reviews"
                reviews={popularReviews} 
                onToggleLike={toggleLike}
                />
                <EntryInfoReviews
                title="Newest Reviews"
                reviews={newestReviews} 
                onToggleLike={toggleLike}
                />
                </div>
            </div>
            <Footer />
        </>
    );
}

