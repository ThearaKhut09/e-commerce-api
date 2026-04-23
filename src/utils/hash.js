const bcrypt = require("bcrypt");
const { env } = require("../config/env");

async function hashValue(value) {
  return bcrypt.hash(value, env.BCRYPT_SALT_ROUNDS);
}

async function compareValue(value, hash) {
  return bcrypt.compare(value, hash);
}

module.exports = { hashValue, compareValue };
