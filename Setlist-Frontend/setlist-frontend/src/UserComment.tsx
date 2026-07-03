import EntryInfoReviewLikeButton from "./EntryInfoReviewLikeButton";
import { ratingToStars } from "./EntryInfoReviews";


type Review = {
  id: number;
  userProfileImage?: string;
  user: string;
  rating: number;
  content: string;
  likes: number;
  liked?: boolean;
  albumCover?: string;
}

function UserComment({ review }: { review: Review }) {
  return (
    <div className="UserCommentWidget max-h-full w-full">
      <article key={review.id} className="grid grid-cols-2 gap-2 rounded-3xl border border-slate-200 bg-slate-50 py-5 pr-5 shadow-sm">
        <div className="flex items-center justify-center">
          <img src={review.albumCover} alt={review.albumCover} className="h-[200px] w-[200px] rounded-[10px]" />
        </div>
        <div className="flex flex-col justify-between">
          <p className="mt-4 text-lg font-medium text-slate-700">
            “{review.content}”
          </p>
          <div className="flex items-center gap-3">
            <img src={review.userProfileImage} alt={review.user} className="h-10 w-10 rounded-full" />
            <p className="text-sm font-semibold text-slate-900">created by {review.user}</p>
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
            <span>{ratingToStars(review.rating)}</span>
            <EntryInfoReviewLikeButton reviewId={review.id} initialLikes={review.likes} liked={review.liked} />
          </div>
        </div>
      </article>
    </div>
  );
}

export default UserComment;