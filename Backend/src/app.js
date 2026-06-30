const express = require("express");
const cors = require("cors");

const authRoute = require("./routes/authRoute");
const messageRoute = require("./routes/messageRoute");

const app = express();

// middlewares
console.log("CLIENT_URL =", process.env.CLIENT_URL);
app.use(cors({
  origin: process.env.CLIENT_URL,

  origin: process.env.CLIENT_URL2,

  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// routes
app.use("/api/v1", authRoute);
app.use("/api/v1", messageRoute);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server Running"
  });
});

module.exports = app;