
import Header from "./Header";
import PageHeadline, { PageHeadlineType } from "./PageHeadline";
import HeaderSpacer from "./HeaderSpacer";
import { useEffect, useState } from "react";
import Footer from "./Footer";
import ListGalleryWidget from "./ListGalleryWidget";
import { getToken } from "./auth/auth";
import OwnListWidget from "./OwnListWidget";


type List = {
  id: number;
  name: string;
  creator: string;
  creator_pfp: string | null;
  like_count: number;
  like_status: boolean;
  preview_covers: string[];
};

export default function Listpage() {

  const [popularLists, setPopularLists] = useState<List[]>([])
  const [newestLists, setNewestLists] = useState<List[]>([])
  const [ownLists, setOwnLists] = useState<List[]>([])
  const token = getToken();

  useEffect(() => {
    fetch("http://localhost:5000/api/list/popular")
    .then(response => response.json())
    .then(data => {setPopularLists((data))})
    .catch(console.error)

  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/list/newest")
    .then(response => response.json())
    .then(data => {setNewestLists((data))})
    .catch(console.error)

  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/user/me/lists", {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {}
    })
    .then(response => response.json())
    .then(data => {setOwnLists((data))})
    .catch(console.error)

  }, []);

  return (
    <>
      <Header />
      <HeaderSpacer />
        <ListGalleryWidget 
            title="Popular lists"
            items={popularLists}
        />
        <PageHeadline type={PageHeadlineType.TitleSubtitle} headlineText="Lists" subtext="Discover the collections of other Users" />

        <OwnListWidget
            title="Own lists"
            items={ownLists}
        />

        <ListGalleryWidget 
            title="New lists"
            items={newestLists}
        />

        <Footer />
    </>
  );
}
