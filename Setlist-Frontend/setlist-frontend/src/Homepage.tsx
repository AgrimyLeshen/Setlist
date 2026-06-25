import HomepageGalleryWidget from "./HomepageGalleryWidget";
import Header from "./Header";
import PageHeadline, { PageHeadlineType } from "./PageHeadline";
import HeaderSpacer from "./HeaderSpacer";
import { useEffect, useState } from "react";
import Footer from "./Footer";

type Entry = {
  id: number,
  title: string,
  type: string,
  cover_medium: string,
  genre: string
}

export default function Homepage() {

  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/base_dataset/fetch")
    .then(response => response.json())
    .then(data => {const values = Object.values(data) as Entry[];
      const filteredEntries = values.filter(entry => entry.genre !== "Hörbücher");
      setEntries(filteredEntries);
    })
    .catch(console.error);
  }, []);

  const alternative = entries.filter(entry => entry.genre === "Alternative");
  const rock = entries.filter(entry => entry.genre === "Rock");
  const pop = entries.filter(entry => entry.genre === "Pop");
  const hiphop = entries.filter(entry => entry.genre == "Rap/Hip Hop")

  return (
    <>
      <Header />
      <HeaderSpacer />
        <HomepageGalleryWidget
          title="Discover music" 
          items={entries}
        />
        <PageHeadline type={PageHeadlineType.TitleSubtitle} headlineText="Welcome to Setlist!" subtext="Discover your next favorite song!" />

        <HomepageGalleryWidget 
          title="Rock" 
          items={rock} 
        />
        <HomepageGalleryWidget 
          title="Pop" 
          items={pop} 
        />
        <HomepageGalleryWidget
          title="Alternative / Punk" 
          items={alternative}
        />
        <HomepageGalleryWidget
          title="Hip Hop / Rap" 
          items={hiphop}
        />
        <Footer />
    </>
  );
}
