
import Header from "./Header";
import PageHeadline, { PageHeadlineType } from "./PageHeadline";
import HeaderSpacer from "./HeaderSpacer";
import { useEffect, useState } from "react";
import Footer from "./Footer";
import ListGalleryWidget from "./ListGalleryWidget";
import { getToken } from "./auth/auth";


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

  useEffect(() => {
    fetch("http://localhost:5000/api/list/popular", {
      headers: {
              Authorization: `Bearer ${getToken()}`
      }
    })
    .then(response => response.json())
    .then(data => {setPopularLists((data))})
    .catch(console.error)

  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/list/newest", {
      headers: {
              Authorization: `Bearer ${getToken()}`
      }
    })
    .then(response => response.json())
    .then(data => {setNewestLists((data))})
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

        <ListGalleryWidget 
          title="New lists"
          items={newestLists}
        />

        <Footer />
    </>
  );
}
