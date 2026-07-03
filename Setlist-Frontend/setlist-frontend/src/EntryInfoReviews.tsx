import { EntryInfoComment } from "./EntryInfoComment";
import EntryInfoReviewLikeButton from "./EntryInfoReviewLikeButton";


export type EntryReview = {
    id: number;
    user: string;
    userProfileImage: string;
    rating: number;
    content: string;
    likes: number;
    liked?: boolean;
}

export function ratingToStars(rating: number): string {
    const fullStars = "★".repeat(rating);
    const emptyStars = "☆".repeat(5 - rating);
    return fullStars + emptyStars;
}

function EntryInfoReviews({ reviews }: { reviews: EntryReview[] }) {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-slate-900">Popular reviews</h2>
              <button className="text-sm font-semibold text-slate-600 hover:text-slate-900">Show more &rarr;</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {reviews.map((review) => (
                <EntryInfoComment key={review.id} review={review} />
              ))}
            </div>
          </div>
    );
}

export default EntryInfoReviews;