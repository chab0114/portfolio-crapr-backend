require("dotenv-flow").config({ path: "../" });
//read .env from upper folder
const express = require("express");
const mongoose = require("mongoose");
const expressMongoSanitize = require("express-mongo-sanitize");
const sanitizeBody = require("./middleware/sanitizeBody");
const morgan = require("morgan");
const { connect } = require("./models/db");
const crapRouter = require("./routers/crapRouter");
const cors = require("cors");
const { errorHandler } = require("./middleware/errors");
//add auth middleware
const isAuthenticated = require("./middleware/isAuthenticated");
const authRouter = require("./routers/authRouter");
//register passport globally
require("./util/passport");

const app = express();
//set cors
// Set CORS
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);

      // You could add additional origin checks here if needed
      // For now, we'll allow all origins
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"], // Allowed methods
    allowedHeaders: ["Content-Type", "Authorization"], // Allowed headers
  })
);
//use env variables
const PORT = process.env.PORT || 7000;

// Middleware
app.use(express.json());
//log out tiny mode
app.use(morgan("tiny"));
// Connect to MongoDB

connect();
//sanitization
app.use(expressMongoSanitize());
app.use(sanitizeBody);

// Routes
app.use("/auth", authRouter);

app.use("/api/crap", isAuthenticated, crapRouter);

//error handler
app.use(errorHandler);

// Start the server
app.listen(PORT, (err) => {
  if (err) {
    console.error("Something went wrong", err);
    return;
  }
  console.log(`Server is running on port ${PORT}`);
});
