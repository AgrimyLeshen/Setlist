import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import UserGalleryWidget from "./UserGaleryWidget";
import UserPageHeadline from "./UserPageHeadline";
import UserRatingWidget from "./UserRatingWidget";
import UserCommentsWidget from "./UserCommentWidget";
import { useParams } from "react-router-dom";
import { useState } from "react";
import UserPageTabs from "./UserPageTabs";
import NotImplementedInfo from "./NotImplementedInfo";

function UserPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("profile");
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
      <UserPageTabs activeTab={activeTab} setActiveTab={setActiveTab} />
    {activeTab === "profile" && (
      <>
        <UserRatingWidget />
        <UserGalleryWidget title="Entries" items={[]} />
        {/* UserListWidget */}
        <UserCommentsWidget userID={id!} />
      </>
    )}
    {activeTab === "activity" && (
      <>
        <NotImplementedInfo PageTitle="Activity" />
      </>
    )}
    {activeTab === "friends" && (
      <>
        <NotImplementedInfo PageTitle="Friends" />
      </>
    )}{activeTab === "diary" && (
      <>
        <NotImplementedInfo PageTitle="Diary" />
      </>
    )}{activeTab === "statistics" && (
      <>
        <NotImplementedInfo PageTitle="Statistics" />
      </>
    )}
      <Footer />
    </>
  );
}

export default UserPage;