import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import UserGalleryWidget from "./UserGaleryWidget";
import UserPageHeadline from "./UserPageHeadline";
import UserRatingWidget from "./UserRatingWidget";

function UserPage() {
  return (
    <>
      <Header />
      <HeaderSpacer />
      <UserPageHeadline 
        UserName="Matichn.Mamb0" 
        UserProfileImage="https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37"
        UserEntriesRated={123}
        UserLists={456}
        UserFriends={789}
      />
      <UserRatingWidget />
      <UserGalleryWidget title="Entries" items={[]} />
      {/* UserListWidget */}
      {/* UserCommentsWidget */}
      <Footer />
    </>
  );
}

export default UserPage;