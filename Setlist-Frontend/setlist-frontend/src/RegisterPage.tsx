import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import HeaderSpacer from "./HeaderSpacer";
import Footer from "./Footer";

export default function RegisterPage() {
    
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();


  const handleRegister = async () => {
    const res = await fetch("http://localhost:5000/api/user/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, email, password }),
    });


    const data = await res.json();

    //navigate to login page
    if (res.ok) {
      navigate("/Login");
    } else {
      alert(data.message);
    }
  };

  return (
    <>
      <Header />
      <HeaderSpacer />
      <div className="flex min-h-screen flex-col">
        <div className="flex-1">
          <h1>Register</h1>
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button onClick={handleRegister}>Create Account</button>
        </div>
        <Footer />
      </div>
    </>
  );
}