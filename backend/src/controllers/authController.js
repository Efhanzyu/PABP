const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { createAccessToken, createRefreshToken } = require("../utils/tokens");

function setRefreshCookie(res, refreshToken, nodeEnv) {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: nodeEnv === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res, nodeEnv) {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: nodeEnv === "production",
    sameSite: "lax",
    path: "/api/auth",
  });
}

function buildTokens(user, env) {
  const payload = { sub: String(user._id), email: user.email };
  const accessToken = createAccessToken(
    payload,
    env.jwtAccessSecret,
    env.accessTokenTtl,
  );
  const refreshToken = createRefreshToken(
    payload,
    env.jwtRefreshSecret,
    env.refreshTokenTtl,
  );
  return { accessToken, refreshToken };
}

function authController(env) {
  async function register(req, res, next) {
    try {
      const { name, email, password } = req.body;

      if (!name || !email || !password) {
        return res
          .status(400)
          .json({ message: "name, email and password are required" });
      }

      if (password.length < 8) {
        return res
          .status(400)
          .json({ message: "password must be at least 8 characters" });
      }

      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(409).json({ message: "Email already registered" });
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        passwordHash,
      });

      const { accessToken, refreshToken } = buildTokens(user, env);
      user.refreshTokenHash = await bcrypt.hash(refreshToken, 12);
      await user.save();

      setRefreshCookie(res, refreshToken, env.nodeEnv);
      return res.status(201).json({
        user: { id: user._id, name: user.name, email: user.email },
        accessToken,
      });
    } catch (error) {
      return next(error);
    }
  }

  async function login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res
          .status(400)
          .json({ message: "email and password are required" });
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { accessToken, refreshToken } = buildTokens(user, env);
      user.refreshTokenHash = await bcrypt.hash(refreshToken, 12);
      await user.save();

      setRefreshCookie(res, refreshToken, env.nodeEnv);
      return res.json({
        user: { id: user._id, name: user.name, email: user.email },
        accessToken,
      });
    } catch (error) {
      return next(error);
    }
  }

  async function refresh(req, res, next) {
    try {
      const tokenFromCookie = req.cookies.refreshToken;
      const tokenFromBody = req.body.refreshToken;
      const refreshToken = tokenFromCookie || tokenFromBody;

      if (!refreshToken) {
        return res.status(401).json({ message: "Missing refresh token" });
      }

      let payload;
      try {
        payload = require("jsonwebtoken").verify(
          refreshToken,
          env.jwtRefreshSecret,
        );
      } catch (error) {
        return res
          .status(401)
          .json({ message: "Invalid or expired refresh token" });
      }

      const user = await User.findById(payload.sub);
      if (!user || !user.refreshTokenHash) {
        return res.status(401).json({ message: "Refresh denied" });
      }

      const validStoredToken = await bcrypt.compare(
        refreshToken,
        user.refreshTokenHash,
      );
      if (!validStoredToken) {
        return res.status(401).json({ message: "Refresh denied" });
      }

      const tokens = buildTokens(user, env);
      user.refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 12);
      await user.save();

      setRefreshCookie(res, tokens.refreshToken, env.nodeEnv);
      return res.json({
        user: { id: user._id, name: user.name, email: user.email },
        accessToken: tokens.accessToken,
      });
    } catch (error) {
      return next(error);
    }
  }

  async function logout(req, res, next) {
    try {
      const tokenFromCookie = req.cookies.refreshToken;
      const tokenFromBody = req.body.refreshToken;
      const refreshToken = tokenFromCookie || tokenFromBody;

      if (refreshToken) {
        let payload;
        try {
          payload = require("jsonwebtoken").verify(
            refreshToken,
            env.jwtRefreshSecret,
          );
        } catch (_error) {
          payload = null;
        }

        if (payload?.sub) {
          const user = await User.findById(payload.sub);
          if (user) {
            user.refreshTokenHash = null;
            await user.save();
          }
        }
      }

      clearRefreshCookie(res, env.nodeEnv);
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  }

  return {
    register,
    login,
    refresh,
    logout,
  };
}

module.exports = authController;
