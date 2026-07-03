import { EntryReview } from "./EntryInfoReviews";
import UserComment from "./UserComment";


function UserCommentWidget({userID}: {userID: string}) {
  const review: EntryReview[] = [{
    id: 1,
    user: "John Doe",
    userProfileImage: "https://via.placeholder.com/150",
    rating: 4,
    content: "This is a great Album! I really enjoyed it. a<wvuogziupva r fuehui huochr uohc ough ufspog4uowhuosfpghpc <sh ouhou rou  ghuh g ufkjjhs uohu hsfljjsd kgdf s hdhjlfdjlhsfdlj d  fjds  jsdjln fljsf h jagj lj AHGFU HUGYHDHG JL HGY ",
    likes: 10,
  },
  {
    id: 2,
    user: "Jane Smith",
    userProfileImage: "https://via.placeholder.com/150",
    rating: 5,
    content: "Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.",
    likes: 15,
  },
  {
    id: 3,
    user: "Bob Johnson",
    userProfileImage: "https://via.placeholder.com/150",
    rating: 3,
    content: "It was okay, nothing special.",
    likes: 5,
  },
  {
    id: 4,
    user: "Alice Brown",
    userProfileImage: "https://via.placeholder.com/150",
    rating: 2,
    content: "I didn't like it at all, it was too hard for me.",
    likes: 2,
  }
];
  return (
    <div>
      <hr className="my-6" />
      <div className="flex items-center justify-between mb-4">
         <h2 className="text-left font-black px-5">Comments</h2>
      </div>
      <div className="UserCommentWidget grid gap-4 grid-flow-row grid-cols-2">
        {review.map((review) => (
          <UserComment key={review.id} review={review} />
        ))}
      </div>
    </div>
  );
}

export default UserCommentWidget;