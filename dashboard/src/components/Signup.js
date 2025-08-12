import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";


export default function Signup() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ username: "", email: "", password: "" });
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((preUser) => ({
      ...preUser,
      [name]: value,
    }));
  };
  const handleClick = async () => {
    try {
      const response = await fetch("http://localhost:3002/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials:'include',
        body: JSON.stringify({ user }),
      });
      const data = response
      if (!response.ok) {
        alert("Signup is failed",data)
        throw new Error(data.message || 'Network response was not ok');
      }
      navigate('/'); // Redirect on success
    } catch (error) {
        console.error('Error during login:', error);
        alert(error);
    }
  };

  return (
    <div>
      <fieldset>
        <input
          onChange={handleChange}
          value={user.username}
          name="username"
        ></input>
        <input onChange={handleChange} value={user.email} name="email"></input>
        <input
          onChange={handleChange}
          value={user.password}
          name="password"
        ></input>
        <Link to="/" onClick={handleClick}>
          Signup
        </Link>
      </fieldset>
    </div>
  );
}
