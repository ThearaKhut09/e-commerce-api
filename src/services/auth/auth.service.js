const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const { prisma } = require("../../config/prisma");
const { env } = require("../../config/env");
const { ApiError } = require("../../utils/api-error");
const { assertStrongPassword } = require("../../utils/password");
const { hashValue, compareValue } = require("../../utils/hash");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require("../../utils/jwt");
const { sanitizeUser } = require("../../utils/sanitize-user");

const oauthClient = new OAuth2Client(env.GOOGLE_CLIENT_ID || undefined);

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function getTokenExpiryDate(jwtToken) {
  const payload = verifyRefreshToken(jwtToken);
  if (!payload.exp) {
    throw new ApiError(500, "Failed to resolve token expiry");
  }
  return new Date(payload.exp * 1000);
}

async function issueTokensForUser(userId, role, tx = prisma) {
  const tokenPayload = { sub: userId, role };
  const accessToken = signAccessToken(tokenPayload);
  const refreshToken = signRefreshToken(tokenPayload);

  await tx.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: getTokenExpiryDate(refreshToken),
    },
  });

  return { accessToken, refreshToken };
}

async function registerUser(input) {
  const email = input.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new ApiError(409, "Email already registered");
  }

  assertStrongPassword(input.password);
  const passwordHash = await hashValue(input.password);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: input.name,
    },
  });

  const tokens = await issueTokensForUser(user.id, user.role);

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
}

async function loginUser(input) {
  const email = input.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.passwordHash) {
    throw new ApiError(401, "Invalid email or password");
  }

  const matches = await compareValue(input.password, user.passwordHash);
  if (!matches) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "User account is inactive");
  }

  const tokens = await issueTokensForUser(user.id, user.role);
  return {
    user: sanitizeUser(user),
    ...tokens,
  };
}

async function loginWithGoogle(idToken) {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new ApiError(500, "Google OAuth is not configured");
  }

  const ticket = await oauthClient.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email || !payload.sub) {
    throw new ApiError(400, "Invalid Google token payload");
  }

  const email = payload.email.toLowerCase();
  const googleId = payload.sub;
  const name = payload.name || email.split("@")[0];
  const avatarUrl = payload.picture || null;

  let user = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { googleId }],
    },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        googleId,
        name,
        avatarUrl,
      },
    });
  } else {
    const updates = {};
    if (!user.googleId) {
      updates.googleId = googleId;
    }
    if (!user.avatarUrl && avatarUrl) {
      updates.avatarUrl = avatarUrl;
    }
    if (!user.name && name) {
      updates.name = name;
    }

    if (Object.keys(updates).length > 0) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: updates,
      });
    }
  }

  if (!user.isActive) {
    throw new ApiError(403, "User account is inactive");
  }

  const tokens = await issueTokensForUser(user.id, user.role);

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
}

async function rotateRefreshToken(refreshToken) {
  const payload = verifyRefreshToken(refreshToken);
  const userId = payload.sub;

  const existingRecord = await prisma.refreshToken.findFirst({
    where: {
      userId,
      tokenHash: hashToken(refreshToken),
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    include: {
      user: true,
    },
  });

  if (!existingRecord) {
    throw new ApiError(401, "Refresh token is invalid or revoked");
  }

  if (!existingRecord.user.isActive) {
    throw new ApiError(401, "User account is inactive");
  }

  const result = await prisma.$transaction(async (tx) => {
    const tokenPayload = {
      sub: existingRecord.user.id,
      role: existingRecord.user.role,
    };
    const newAccessToken = signAccessToken(tokenPayload);
    const newRefreshToken = signRefreshToken(tokenPayload);

    const createdToken = await tx.refreshToken.create({
      data: {
        userId: existingRecord.user.id,
        tokenHash: hashToken(newRefreshToken),
        expiresAt: getTokenExpiryDate(newRefreshToken),
      },
    });

    await tx.refreshToken.update({
      where: { id: existingRecord.id },
      data: {
        revokedAt: new Date(),
        replacedByTokenId: createdToken.id,
      },
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user: sanitizeUser(existingRecord.user),
    };
  });

  return result;
}

async function logoutUser(refreshToken) {
  await prisma.refreshToken.updateMany({
    where: {
      tokenHash: hashToken(refreshToken),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  return { loggedOut: true };
}

module.exports = {
  registerUser,
  loginUser,
  loginWithGoogle,
  rotateRefreshToken,
  logoutUser,
};
