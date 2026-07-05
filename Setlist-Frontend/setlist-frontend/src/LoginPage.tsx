import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setToken } from "./auth/auth";
import { Link } from "react-router-dom";
import HeaderSpacer from "./HeaderSpacer";
import Header from "./Header";
import Footer from "./Footer";
import { useAuth } from "./auth/AuthContext";
import { apiFetch } from "./api/clients";

export default function LoginPage() {

  const {refreshUser} = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:5000/api/user/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }

      setToken(data.token);
      console.log(data.token);

      await refreshUser();
      console.log("Current user:", await apiFetch("/api/user/me"));
      
      //navigate to the Homepage after login
      navigate("/");
    } catch (err) {
      setError("Server error. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <HeaderSpacer />
      <div className="flex items-center justify-center min-h-screen">
        <form
          onSubmit={handleLogin}
          className="w-[350px] p-6 border rounded-xl shadow-md flex flex-col gap-4"
        >
          <h1 className="text-2xl font-bold text-center">Login</h1>

          {error && (
            <div className="text-red-500 text-sm text-center">
              {error}
            </div>
          )}

          <input
            className="border p-2 rounded"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="border p-2 rounded"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-black text-white p-2 rounded disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
          <div className="text-center text-sm text-gray-600 mt-4">
              Don't have an account?{" "}
              <Link to="/Register" className="text-blue-600 hover:underline">
                  Register here
              </Link>
          </div>
        </form>
      </div>
      <Footer />
    </>
  );
}