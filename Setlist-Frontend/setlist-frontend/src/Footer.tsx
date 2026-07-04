import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";

function Footer() {

  const {user, logoutUser} = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate("/Login");
  }

  return (
    <footer className="mt-8 bottom-full relative left-1/2 -translate-x-1/2 w-screen flex justify-center h-[260px] max-h-[260px] bg-neutral-300 drop-shadow-lg z-50">
      <div className="min-w-1/2 container text-center flex flex-row items-center justify-center h-full">
        <div className="w-1/2 flex flex-col items-center justify-center">
          <Link to="/impressum" className="text-gray-600 hover:text-gray-900">
            Impressum
          </Link>
          {!user ? (
            <Link
              to="/Login"
              className="text-blue-600 hover:text-blue-800"
            >
              Login
            </Link>
          ) : (
            <button
              onClick={handleLogout}
              className="text-red-600 hover:text-red-800"
            >
              Logout
            </button>
          )}
        </div>
        <div className="w-1/2 flex flex-col items-center justify-center">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Deezer_logo%2C_2023.svg/3840px-Deezer_logo%2C_2023.svg.png" alt="Deezer Logo" className="mx-auto mt-4 h-12" />
        </div>
      </div>
    </footer>
  );
}

export default Footer;