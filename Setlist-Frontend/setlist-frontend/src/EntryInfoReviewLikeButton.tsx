import { useState } from "react";

function EntryInfoReviewLikeButton({ reviewId, initialLikes, liked }: { reviewId: number; initialLikes: number; liked?: boolean }) {
    const [likes, setLikes] = useState(initialLikes);
    const [likedState, setLikedState] = useState(liked || false);

    return (
        <button
            onClick={() => {
                if (!likedState) {
                    setLikes(likes + 1);
                    setLikedState(true);
                }
                else if (likedState) {
                    setLikes(likes - 1);
                    setLikedState(false);
                }
            }}
            className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wide ${
                likedState ? "text-blue-600" : "text-slate-500"
            }`}
        >
            <span><img src="/MusicNfote.svg" alt={`${liked ? "liked" : "like"}`} className="w-8 h-8" /></span>
            <span>({likes.toLocaleString()})</span>
        </button>
    );
}

export default EntryInfoReviewLikeButton; 