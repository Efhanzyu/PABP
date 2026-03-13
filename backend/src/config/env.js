const dotenv = require("dotenv");

dotenv.config();

module.exports = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/life_moments",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_me",
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_me",
  accessTokenTtl: process.env.JWT_ACCESS_TTL || "15m",
  refreshTokenTtl: process.env.JWT_REFRESH_TTL || "7d",
};
