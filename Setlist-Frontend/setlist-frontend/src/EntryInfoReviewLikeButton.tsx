import { useState } from "react";

function EntryInfoReviewLikeButton({ reviewId, initialLikes }: { reviewId: number; initialLikes: number }) {
    const [likes, setLikes] = useState(initialLikes);
    const [liked, setLiked] = useState(false);

    return (
        <button
            onClick={() => {
                if (!liked) {
                    setLikes(likes + 1);
                    setLiked(true);
                }
                else if (liked) {
                    setLikes(likes - 1);
                    setLiked(false);
                }
            }}
            className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wide ${
                liked ? "text-blue-600" : "text-slate-500"
            }`}
        >
            <span><img src="/MusicNfote.svg" alt={`${liked ? "liked" : "like"}`} className="w-8 h-8" /></span>
            <span>({likes.toLocaleString()})</span>
        </button>
    );
}

export default EntryInfoReviewLikeButton; 