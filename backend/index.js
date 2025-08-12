require("dotenv").config();

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
// for jwt authonetication
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("./model/User");
const SECRET_KEY = "hello i am secret_key";

// middelwares..........

const corsOptions = {
  origin: "http://localhost:3000", // Your frontend URL
  credentials: true, // Allow credentials
};

app.use(cors(corsOptions));

app.use(cookieParser());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

// form model file
const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");

// From env file variables
const PORT = process.env.PORT || 3002;
// const URL = process.env.MONGO_URL;
const URL = "mongodb://127.0.0.1:27017/newDb";

main()
  .then(() => {
    console.log("connected with database");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(URL);
}



app.get("/", (req, res) => {
  res.cookie("token", "tokenworking");
  res.send("working");
});

app.get("/allholdings", async (req, res) => {
  let a = await HoldingsModel.find({});
  const setCookieHeader = res.getHeader("Set-Cookie");

  // Split the header to extract the token
  if (setCookieHeader) {
    const token = setCookieHeader.split(";")[0].split("=")[1];
    console.log(token); // This will print just the token value
  } else {
    console.log("No Set-Cookie header found.");
  }
  res.json(a);
});
app.get("/allposition", async (req, res) => {
  let a = await PositionsModel.find({});
  res.json(a);
});
app.post("/neworder", async (req, res) => {
  let newOrder = new OrdersModel({
    name: req.body.name,
    qty: req.body.qty,
    price: req.body.price,
    mode: req.body.mode,
  });
  // await newOrder.save();
  console.log(newOrder);
  res.send("working");
});

// app.options('/signup', (req, res) => {
//   res.header("Access-Control-Allow-Origin", "http://localhost:3000");
//   res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
//   res.sendStatus(204); // No content
// });

// app.options('/login', (req, res) => {
//   res.header("Access-Control-Allow-Origin", "http://localhost:3000");
//   res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
//   res.sendStatus(204); // No content
// });

// app.post("/signup", async (req, res) => {
//   const { username } = req.body.user;
//   // Check if the user already exists
//   console.log(req.body.user)
//   const existingUser = await User.findOne({ username });
//   if (existingUser) {
//     return res.status(400).send("Username already exists!"); // Return an error if user exists
//   }
//   // Create a new user instance using the user data from the request
//   let user = new User(req.body.user);
//   await user.save();
//   console.log(user);
//   const Token = jwt.sign(
//     { id: user._id, username: user.username },
//     SECRET_KEY,
//     { expiresIn: "1h" }
//   );
//   res.cookie('token', token, {
//     httpOnly: true,   // Helps to prevent client-side scripts from accessing the cookie
//     secure: process.env.NODE_ENV === 'production', // Ensures cookie is sent over HTTPS in production
//     sameSite: 'strict', // Helps protect against CSRF
//     maxAge: 24 * 60 * 60 * 1000 // 1 day expiration
// });
//   res.send("working");
// });

app.post("/signup", async (req, res) => {
  const { username } = req.body.user;

  const existingUser = await User.findOne({ username });
  if (existingUser) {
    return res.status(400).send("Username already exists!");
  }

  let user = new User(req.body.user);
  await user.save();

  const token = jwt.sign(
    { id: user._id, username: user.username },
    SECRET_KEY,
    { expiresIn: "1h" }
  );
console.log("genarated",token)
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000 // 1 day expiration
  });

  res.send("working");
});

app.post("/login", async (req, res) => {
  const { username, password } = req.body; // Ensure you're destructuring correctly
  console.log(username, password);

  try {
    const user = await User.findOne({ username });

    if (!user) {
      return res
        .status(404)
        .json({ message: "User does not exist. Please create an account." });
    }
    console.log("finding", user);
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password." });
    }
    console.log("if password is match", isMatch);
    const token = jwt.sign(
      { id: user._id, username: user.username },
      SECRET_KEY,
      { expiresIn: "1h" }
    );
    console.log("Token..", token);

    res.cookie('token', token, {
      httpOnly: true,   // Helps to prevent client-side scripts from accessing the cookie
      secure: process.env.NODE_ENV === 'production', // Ensures cookie is sent over HTTPS in production
      sameSite: 'strict', // Helps protect against CSRF
      maxAge: 24 * 60 * 60 * 1000 // 1 day expiration
  });
    return res.status(200).json({ message: "Login successful." });
  } catch (error) {
    console.error("Error during login:", error); // Log the error
    return res.status(500).json({ message: "Internal server error." });
  }
});

app.get("/logout", (req, res) => {
  res.clearCookie("token"); // Clear the cookie
  res.status(200).send("Logged out successfully");
});


app.listen(PORT, () => {
  console.log(`app is listening on port ${PORT}`);
  mongoose.connect(URL);
});
