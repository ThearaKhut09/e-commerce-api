const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { env } = require("./config/env");
const {
  notFoundHandler,
  errorHandler,
} = require("./middleware/error.middleware");
const apiRoutes = require("./routes");

const app = express();

app.set("trust proxy", 1);

const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later",
  },
});

const corsOrigin =
  env.CORS_ORIGIN === "*"
    ? true
    : env.CORS_ORIGIN.split(",").map((origin) => origin.trim());

app.use(helmet());
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(limiter);

app.use(
  `/${env.UPLOAD_DIR}`,
  express.static(path.resolve(process.cwd(), env.UPLOAD_DIR)),
);

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "E-commerce API is healthy",
    timestamp: new Date().toISOString(),
  });
});

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "E-commerce API is running",
    docs: {
      health: "/health",
      apiBase: "/api/v1",
    },
  });
});

app.use("/api/v1", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app };
