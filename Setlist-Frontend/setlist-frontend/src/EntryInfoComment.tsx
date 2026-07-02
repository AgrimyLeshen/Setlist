import EntryInfoReviewLikeButton from "./EntryInfoReviewLikeButton";
import { EntryReview, ratingToStars } from "./EntryInfoReviews";

export function EntryInfoComment({ review }: { review: EntryReview }) {
    return (
        <article key={review.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <img src={review.userProfileImage} alt={review.user} className="h-10 w-10 rounded-full" />
            <p className="text-sm font-semibold text-slate-900">Review by {review.user}</p>
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
            <span>{ratingToStars(review.rating)}</span>
            <span>•</span>
            <span>{review.genre}</span>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-700">
            “{review.content}”
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <EntryInfoReviewLikeButton reviewId={review.id} initialLikes={review.likes} />
          </div>
        </article>
    );
}

export default EntryInfoComment;