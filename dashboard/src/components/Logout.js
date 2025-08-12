import React from "react";
import { useNavigate } from "react-router-dom";
export default function Logout() {
  const navigate = useNavigate();
  const handleClick = async () => {
    try {
      const response = await fetch("http://localhost:3002/logout", {
        method: "GET",
        credentials: "include",
      });
      if (response.ok) {
        console.log("logged out");
        navigate("/");
      } else {
        console.error("Logout failed");
      }
    } catch (err) {
     console.log(err);
    }
  };
  return <button onClick={handleClick}>Logout</button>;
}
