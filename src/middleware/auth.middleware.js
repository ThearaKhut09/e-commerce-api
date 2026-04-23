const { prisma } = require("../config/prisma");
const { ApiError } = require("../utils/api-error");
const { verifyAccessToken } = require("../utils/jwt");

async function requireAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError(401, "Authorization token missing"));
  }

  const token = authHeader.slice("Bearer ".length);

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    return next(error);
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      avatarUrl: true,
    },
  });

  if (!user || !user.isActive) {
    return next(new ApiError(401, "User account is not active"));
  }

  req.user = user;
  return next();
}

module.exports = { requireAuth };
