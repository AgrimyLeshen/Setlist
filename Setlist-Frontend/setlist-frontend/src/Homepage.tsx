import HomepageGalleryWidget from "./HomepageGalleryWidget";
import Header from "./Header";
import PageHeadline, { PageHeadlineType } from "./PageHeadline";
import HeaderSpacer from "./HeaderSpacer";
import { useEffect, useState } from "react";
import Footer from "./Footer";
import ListGalleryWidget from "./ListGalleryWidget";
import { getToken } from "./auth/auth";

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

export default function Homepage() {

  const [entries, setEntries] = useState<Entry[]>([]);
  const [charts, setCharts] = useState<Entry[]>([])
  const [popularLists, setPopularLists] = useState<List[]>([])
  const [newestLists, setNewestLists] = useState<List[]>([])

  const token = getToken();

  useEffect(() => {
    fetch("http://localhost:5000/api/base_dataset/fetch")
    .then(response => response.json())
    .then(data => {const values = Object.values(data) as Entry[];
      const filteredEntries = values.filter(entry => entry.genre !== "Hörbücher");
      setEntries(filteredEntries);
    })
    .catch(console.error);
  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/charts/get_all")
    .then(response => response.json())
    .then(data => {const values = Object.values(data) as Entry[];
      const filteredCharts = values.filter(entry => entry.genre !== "Hörbücher");
      setCharts(filteredCharts);
    })
    .catch(console.error);
  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/list/popular", {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {}
    })
    .then(response => response.json())
    .then(data => {setPopularLists((data))})
    .catch(console.error)

  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/list/newest", {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {}
    })
    .then(response => response.json())
    .then(data => {setNewestLists((data))})
    .catch(console.error)

  }, []);

  return (
    <>
      <Header />
      <HeaderSpacer />
        <HomepageGalleryWidget
          title="Discover popular music" 
          items={entries}
        />
        <PageHeadline type={PageHeadlineType.TitleSubtitle} headlineText="Welcome to Setlist!" subtext="Discover your next favorite song!" />

        <HomepageGalleryWidget 
          title="Charts" 
          items={charts} 
        />
        <ListGalleryWidget 
          title="Popular lists"
          items={popularLists}
        />
        <ListGalleryWidget 
          title="New lists"
          items={newestLists}
        />
        <Footer />
    </>
  );
}
//popular comments