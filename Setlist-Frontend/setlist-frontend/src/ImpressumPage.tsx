import Footer from "./Footer";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";


function ImpressumPage() {
  return (
    <>
      <Header />
      <HeaderSpacer />
      <div className="min-h-screen flex flex-col border-2 bg-red-500 rounded-[50px] items-center justify-center text-white">
        <h1 className="!text-white"> [零] </h1>
        <p>THIS SPACE</p>
        <p>INTENTIONALLY</p>
        <p>LEFT BLANK.</p>
      </div>
      <Footer />
    </>
  );
}

export default ImpressumPage;