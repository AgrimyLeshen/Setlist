import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import EntryHeadline from "./EntryHeadline";
import EntryInfo from "./EntryInfo";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import EntryRatingWidget from "./EntryRatingWidget";
import type { Entry } from "./types/entry";
import { EntryInteraction } from "./types/interaction";
import { getToken } from "./auth/auth";
import Footer from "./Footer";
import EntryListWidget from "./EntryListWidget";

type List = {
  id: number;
  name: string;
  creator: string;
  creator_pfp: string | null;
  like_count: number;
  like_status: boolean;
  preview_covers: string[];
};

function EntryPage() {

  const { id } = useParams<{ id: string }>();
  const { type } = useParams<{type: string}>();

  const [entry, setEntry] = useState<Entry | null>(null);
  const [interaction, setInteraction] = useState<EntryInteraction | null>(null);
  const [lists, setLists] = useState<List[]>([])

  const token = getToken();

  console.log("id:", id);
  console.log("type:", type);

  useEffect(() => {

    console.log("useEffect", { id, type });

    if (!id || !type) return;

    fetch(`http://localhost:5000/api/entry/${type}/${id}`)
    .then(response => response.json())
    .then(data => {setEntry((data))})
    .catch(console.error)

    fetch(`http://localhost:5000/api/entry/${id}/statistics`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(res => res.json())
    .then(setInteraction);

    fetch("http://localhost:5000/api/user/me/lists", {
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : {}
    })
    .then(response => response.json())
    .then(data => {setLists((data))})
    .catch(console.error)

  }, [id, type]);


  if (!id) {
    return (
      <>
        <Header />
        <HeaderSpacer />
        <div>This entry does not exist.</div>
      </>
    );
  }

  if (!entry) {
    return (
      <>
        <Header />
        <HeaderSpacer />
        <div>Loading...</div>
      </>
    );
  }

  return (
    <>
      <Header />
      <HeaderSpacer />
      <EntryHeadline entry={entry} />
      <EntryRatingWidget entryId={id} entryType={type} interaction={interaction} setInteraction={setInteraction} threshold={0.5} />
      <EntryListWidget entry_id={id} items={lists}/>
      <EntryInfo entry={entry} />
      <Footer />
    </>
  );
}

export default EntryPage;
