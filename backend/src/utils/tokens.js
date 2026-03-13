const jwt = require("jsonwebtoken");

function createAccessToken(payload, secret, expiresIn) {
  return jwt.sign(payload, secret, { expiresIn });
}

function createRefreshToken(payload, secret, expiresIn) {
  return jwt.sign(payload, secret, { expiresIn });
}

module.exports = {
  createAccessToken,
  createRefreshToken,
};
