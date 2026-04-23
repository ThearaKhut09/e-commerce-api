const { prisma } = require("../../config/prisma");
const { ApiError } = require("../../utils/api-error");
const { sanitizeUser } = require("../../utils/sanitize-user");

async function getProfile(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return sanitizeUser(user);
}

async function updateProfile(userId, input) {
  const updates = {};

  if (input.name !== undefined) {
    updates.name = input.name;
  }

  if (input.email !== undefined) {
    const email = input.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== userId) {
      throw new ApiError(409, "Email is already in use");
    }

    updates.email = email;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: updates,
  });

  return sanitizeUser(user);
}

async function updateUserAvatar(userId, avatarUrl) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { avatarUrl },
  });

  return sanitizeUser(user);
}

module.exports = {
  getProfile,
  updateProfile,
  updateUserAvatar,
};
