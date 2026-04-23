const { ApiError } = require("./api-error");

function assertStrongPassword(password) {
  const validLength = password.length >= 8;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);

  if (!validLength || !hasLower || !hasUpper || !hasDigit) {
    throw new ApiError(
      400,
      "Password must be at least 8 characters and include uppercase, lowercase, and a number",
    );
  }
}

module.exports = { assertStrongPassword };
