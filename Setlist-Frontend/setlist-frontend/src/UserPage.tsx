import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import UserGalleryWidget from "./UserGalleryWidget";
import UserPageHeadline from "./UserPageHeadline";
import UserRatingWidget from "./UserRatingWidget";
import UserCommentsWidget from "./UserCommentWidget";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import UserPageTabs from "./UserPageTabs";
import NotImplementedInfo from "./NotImplementedInfo";
import { getToken } from "./auth/auth";
import { UserStats } from "./types/userStats";
import { useAuth } from "./auth/AuthContext";
import OwnListWidget from "./OwnListWidget";
import ListGalleryWidget from "./ListGalleryWidget";


type Entry = {
  id: number,
  title: string,
  type: string,
  cover_medium: string,
  genre: string
}

type List = {
  id: number;
  name: string;
  creator: string;
  creator_pfp: string | null;
  like_count: number;
  like_status: boolean;
  preview_covers: string[];
};

function UserPage() {

  const { id } = useParams<{ id: string }>();
  const token = getToken();
  const [activeTab, setActiveTab] = useState("profile");
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStatistics] = useState<UserStats | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ownLists, setOwnLists] = useState<List[]>([])
  const [likedLists, setLikedLists] = useState<List[]>([])

  useEffect(() => {
    fetch(`http://localhost:5000/api/user/me/statistics`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
    })
    .then(res => res.json())
    .then(setStatistics);


    fetch("http://localhost:5000/api/user/me/rated", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(response => response.json())
    .then(data => {setEntries((data))})
    .catch(console.error);


    fetch("http://localhost:5000/api/user/me/lists", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(response => response.json())
    .then(data => {setOwnLists((data))})
    .catch(console.error)

    
    fetch("http://localhost:5000/api/user/me/lists/like", {
          headers: {
            Authorization: `Bearer ${token}`
          }
    })
    .then(response => response.json())
    .then(data => {setLikedLists((data))})
    .catch(console.error)

  }, []);

  const handlePress = (interaction: string) => {
    navigate(`/UserContentPage/${user?.user_id}/${interaction}`);
  }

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
        <UserRatingWidget stats={stats} handlePress={handlePress}/>
        <UserGalleryWidget title="Rated Entries" items={entries} handlePress={handlePress}/>
        <OwnListWidget title="Own Lists" items={ownLists} />
        <ListGalleryWidget title="Liked Lists" items={likedLists} />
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