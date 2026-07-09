import { useState } from "react";
import { getToken } from "./auth/auth";

function EntryInfoReviewLikeButton({ reviewId, likes, isLiked, onToggle }: { reviewId: number; likes?: number; isLiked?: boolean; onToggle: (next: boolean) => void; }) {

    return (
        <button
            onClick={() => onToggle(!isLiked)}
            className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wide ${
                isLiked ? "text-blue-600" : "text-slate-500"
            }`}
        >
            <img src={isLiked ? "/Like_active.svg" : "/Heart_inactive.svg"} alt={`${isLiked ? "liked" : "like"}`} className="w-6 h-6" />
            <span>{likes}</span>
        </button>
    );
}

export default EntryInfoReviewLikeButton; 