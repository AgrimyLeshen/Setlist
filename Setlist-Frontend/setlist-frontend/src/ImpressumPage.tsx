import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";


function ImpressumPage() {
  return (
    <>
      <Header />
      <HeaderSpacer />
      <div className="min-h-screen flex flex-col bg-red-400 border-2 border-red-500 rounded-[50px] items-center justify-center">
        <h1> [零] </h1>
        <p>[This space intentionally left blank]</p>
      </div>
      <Footer />
    </>
  );
}

export default ImpressumPage;