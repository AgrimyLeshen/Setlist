import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import EntryHeadline from "./EntryHeadline";
import EntryInfo from "./EntryInfo";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import EntryRatingWidget from "./EntryRatingWidget";

function EntryPage() {

  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <>
        <Header />
        <HeaderSpacer />
        <div>This entry does not exist.</div>
      </>
    );
  }

  return (
    <>
      <Header />
      <HeaderSpacer />
      <EntryHeadline pageID={id} />
      <EntryRatingWidget />
      <EntryInfo APIRoute={`/api/entry/album/${id}`} />
    </>
  );
}

export default EntryPage;
