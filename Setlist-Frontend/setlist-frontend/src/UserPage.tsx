import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import UserGalleryWidget from "./UserGaleryWidget";
import UserPageHeadline from "./UserPageHeadline";
import UserRatingWidget from "./UserRatingWidget";
import UserCommentsWidget from "./UserCommentWidget";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import UserPageTabs from "./UserPageTabs";
import NotImplementedInfo from "./NotImplementedInfo";
import { getToken } from "./auth/auth";
import { UserStats } from "./types/userStats";
import { useAuth } from "./auth/AuthContext";

console.log("UserPage rendered");

type Entry = {
  id: number,
  title: string,
  type: string,
  cover_medium: string,
  genre: string
}

type User = {
  user_id: number;
  username: string;
  profile_picture: string;
}

function UserPage() {

  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState("profile");

  const { user } = useAuth();

  const [stats, setStatistics] = useState<UserStats | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    fetch(`http://localhost:5000/api/user/me/statistics`, {
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
    })
    .then(res => res.json())
    .then(setStatistics);

  }, []);

  console.log(stats)

  useEffect(() => {
    fetch("http://localhost:5000/api/user/me/rated", {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    })
    .then(response => response.json())
    .then(data => {const values = Object.values(data) as Entry[];
      const filteredEntries = values.filter(entry => entry.genre !== "Hörbücher");
      setEntries(filteredEntries);
    })
    .catch(console.error);
  }, []);

  return (
    <>
      <Header />
      <HeaderSpacer />
      <UserPageHeadline 
        UserName={user?.username}
        UserProfileImage={ user?.profile_picture ?? "https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37"}
        UserEntriesRated={stats?.ratings.total_rated}
        UserLists={stats?.lists}
        UserFriends={89}
      />
      <UserPageTabs activeTab={activeTab} setActiveTab={setActiveTab} />
    {activeTab === "profile" && (
      <>
        <UserRatingWidget stats={stats}/>
        <UserGalleryWidget title="Entries" items={entries} />
        {/* UserListWidget */}
        {/*<UserCommentsWidget userID={id!} />*/}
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