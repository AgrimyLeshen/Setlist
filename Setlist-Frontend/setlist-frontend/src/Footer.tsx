

function Footer() {
  return (
    <footer className="mt-8 bottom-full relative left-1/2 -translate-x-1/2 w-screen flex justify-center h-[260px] max-h-[260px] bg-neutral-300 drop-shadow-lg z-50">
      <div className="min-w-1/2 container text-center flex flex-row items-center justify-center h-full">
        <div className="w-1/2 flex flex-col items-center justify-center">
          <a href="/impressum" className="text-gray-600 hover:text-gray-900">
            Impressum
          </a>
        </div>
        <div className="w-1/2 flex flex-col items-center justify-center">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Deezer_logo%2C_2023.svg/3840px-Deezer_logo%2C_2023.svg.png" alt="Deezer Logo" className="mx-auto mt-4 h-12" />
        </div>
      </div>
    </footer>
  );
}

export default Footer;