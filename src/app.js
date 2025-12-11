const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");

const { adminRoutes, shopRoutes, dbRoutes } = require("./routes");
const { notFound } = require("./controllers");
const { paths } = require("./config");
const { env } = require("./helpers");

const app = express();

// View engine setup
app.set("view engine", "ejs");
app.set("views", paths.views);

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(paths.public));

// Session middleware
app.use(
  session({
    secret: env("SESSION_SECRET", null),
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
      secure: env("NODE_ENV") === "production",
    },
  })
);

// Routes
app.use(shopRoutes);
app.use("/admin", adminRoutes);
app.use("/db", dbRoutes);

// 404 handler
app.use(notFound);

module.exports = app;
