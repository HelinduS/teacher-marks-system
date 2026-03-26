import { useState } from "react";
import Login from "./Login";
import Marks from "./Marks";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const handleLogin = (nextToken) => {
    localStorage.setItem("token", nextToken);
    setToken(nextToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
  };

  return token
    ? <Marks token={token} onLogout={handleLogout} />
    : <Login setToken={handleLogin} />;
}

export default App;