import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import EntryHeadline from "./EntryHeadline";


function EntryPage() {
  return (
    <>
      <Header />
      <HeaderSpacer />
      <EntryHeadline imgSource="/default-album-cover.svg" headlineText="Welcome to SetList" />
    </>
  );
}

export default EntryPage;