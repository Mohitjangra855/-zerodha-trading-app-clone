import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate for navigation

import "./BuyActionWindow.css";

export default function Login() {
  const [user, setUser] = useState({ username: '', password: '' });
  const navigate = useNavigate(); // Hook for navigation

  const handleChange = (e) => {
      const { name, value } = e.target;
      setUser((prevUser) => ({
          ...prevUser,
          [name]: value,
      }));
  };

const handleClick = async () => {
    try {
        const response = await fetch('http://localhost:3002/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include', // Important to include credentials
            body: JSON.stringify(user),
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Login error:', data); // Log error details
            throw new Error(data.message || 'Network response was not ok');
        }

        navigate('/'); // Redirect on success
    } catch (error) {
        console.error('Error during login:', error);
        alert(error);
    }
};

  

  return (
    <fieldset method="POST">
      <input 
        value={user.username} 
        onChange={handleChange} 
        name="username" 
        placeholder="Enter your username"
      />
      <input 
        type="text" // Ensure password is hidden
        value={user.password} 
        onChange={handleChange} 
        name="password" 
        placeholder="Enter your Password"
      />

      <button className="btn btn-grey" onClick={handleClick}>
        Login
      </button>
    </fieldset>
  );
}
