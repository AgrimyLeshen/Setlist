import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import MusicPageGalleryWidget from "./MusicPageGalleryWidget";
import PageHeadline, { PageHeadlineType } from "./PageHeadline";
import { useEffect, useState } from "react";

type Entry = {
  id: number,
  title: string,
  type: string,
  cover_medium: string,
  genre: string
}

export default function MusicPage() {

  const [entries, setEntries] = useState<Entry[]>([]);
  const [charts, setCharts] = useState<Entry[]>([])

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


  const alternative = entries.filter(entry => entry.genre === "Alternative");
  const rock = entries.filter(entry => entry.genre === "Rock");
  const pop = entries.filter(entry => entry.genre === "Pop");
  const metal = entries.filter(entry => entry.genre === "Heavy Metal");
  const hiphop = entries.filter(entry => entry.genre == "Rap/Hip Hop")

  return (
    <>
        <Header />
        <HeaderSpacer />
        <MusicPageGalleryWidget
          title= "Discover popular music"
          items= {entries}
        />
        <PageHeadline type={PageHeadlineType.TitleOnly} headlineText="Genres"/>
        <MusicPageGalleryWidget
          title= "Charts"
          items= {charts}
        />
        <MusicPageGalleryWidget
          title= "Rock"
          items= {rock}
        />
        <MusicPageGalleryWidget
          title= "Pop"
          items= {pop}
        />
        <MusicPageGalleryWidget
          title= "Alternative/Punk"
          items= {alternative}
        />
        <MusicPageGalleryWidget
          title= "Metal"
          items= {metal}
        />
        <MusicPageGalleryWidget
          title= "Hip Hop/Rap"
          items= {hiphop}
        />
        <Footer />
    </>
  );
}
//jederzeit auf weitere Genres erweiterbar
