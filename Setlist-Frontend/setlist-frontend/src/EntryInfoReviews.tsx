import { EntryInfoComment } from "./EntryInfoComment";
import EntryInfoReviewLikeButton from "./EntryInfoReviewLikeButton";


export type EntryReview = {
    creator: string;
    creator_backlog: boolean;
    creator_liked: boolean;
    creator_listened: boolean;
    creator_pfp: string;
    creator_rating: number;
    id: number;
    like_count: number;
    like_status: boolean;
    text: string;
}

export function ratingToStars(rating: number): string {
    const fullStars = "★".repeat(rating);
    const emptyStars = "☆".repeat(5 - rating);
    return fullStars + emptyStars;
}

function EntryInfoReviews({ title, reviews, onToggleLike }: { title: string, reviews: EntryReview[], onToggleLike: (reviewId: number, next: boolean) => void; }) {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
              <button className="text-sm font-semibold text-slate-600 hover:text-slate-900">Show more &rarr;</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {reviews.map((review) => (
                <article key={review.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <img src={"https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37"/*review.userProfileImage*/} alt={review.creator} className="h-10 w-10 rounded-full" />
                    <p className="text-sm font-semibold text-slate-900">Review by {review.creator}</p>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                    <span>{ratingToStars(review.creator_rating)}</span>
                    <span>•</span>
                    <img
                      src={review.creator_listened ? "/CommentEar_active.svg" : "/Ear_inactive.svg"}
                      className="w-4 h-4"
                      alt="listened"
                    />
                    <img
                      src={review.creator_liked ? "/CommentHeart_active.svg" : "/Heart_inactive.svg"}
                      className="w-4 h-4"
                      alt="liked"
                    />
                    <img
                      src={review.creator_backlog ? "/CommentClock_active.svg" : "/Clock_inactive.svg"}
                      className="w-4 h-4"
                      alt="backlog"
                    />
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-700">
                    “{review.text}”
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <EntryInfoReviewLikeButton reviewId={review.id} likes={review.like_count ?? 0} isLiked={review.like_status} onToggle={(next) => onToggleLike(review.id, next)} />
                  </div>
                </article>
              ))}
            </div>
          </div>
    );
}

export default EntryInfoReviews;