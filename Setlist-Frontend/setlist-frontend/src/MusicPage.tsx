import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import MusicPageGalleryWidget from "./MusicPageGalleryWidget";
import PageHeadline, { PageHeadlineType } from "./PageHeadline";
import { useEffect, useState } from "react";

type Entry = {
  id: number,
  title: string,
  artist: string,
  cover_medium: string
}

export default function MusicPage() {

  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/base_dataset/fetch")
      .then(response => response.json())
      .then(data => {
        setEntries(Object.values(data));
      })
      .catch(console.error)
  }, []);

  return (
    <>
        <Header />
        <HeaderSpacer />
        <MusicPageGalleryWidget
          title= "Popular this week"
          items= {entries}
        />
        <PageHeadline type={PageHeadlineType.TitleOnly} headlineText="Genres"/>
        <MusicPageGalleryWidget
          title= "Rock"
          items= {entries}
        />
        <MusicPageGalleryWidget
          title= "Metal"
          items= {entries}
        />
    </>
  );
}

