import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import EntryHeadline from "./EntryHeadline";
import EntryInfo from "./EntryInfo";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import EntryRatingWidget from "./EntryRatingWidget";
import type { Entry } from "./types/entry";


function EntryPage() {

  const { id } = useParams<{ id: string }>();
  const { type } = useParams<{type: string}>();

  const [entry, setEntry] = useState<Entry | null>(null);

  console.log("id:", id);
  console.log("type:", type);

  useEffect(() => {
  console.log("useEffect", { id, type });

    if (!id || !type) return;
    fetch(`http://localhost:5000/api/entry/${type}/${id}`)
    .then(response => response.json())
    .then(data => {setEntry((data))})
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
      <EntryRatingWidget entryId={id} entryType={type} />
      <EntryInfo entry={entry} />
    </>
  );
}

export default EntryPage;
