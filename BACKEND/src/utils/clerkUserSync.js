import { clerkClient, getAuth } from "@clerk/express";
import User from "../models/user.model.js";
import { findUserById } from "../dao/user.dao.js";
import { verifyToken } from "./helper.js";

export const isClerkConfigured = () => Boolean(process.env.CLERK_SECRET_KEY);

const getLegacyAccessToken = (req) => {
  const cookieToken = req.cookies?.accessToken;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (typeof authHeader !== "string") return null;
  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;
  return authHeader.slice(7).trim() || null;
};

/**
 * Finds or provisions a MongoDB User document for an authenticated Clerk userId.
 * Links legacy accounts by verified email so existing short links remain intact.
 */
export const syncClerkUser = async (clerkUserId) => {
  const existingByClerk = await User.findOne({ clerkId: clerkUserId });
  if (existingByClerk) return existingByClerk;

  const clerkUser = await clerkClient.users.getUser(clerkUserId);
  const primaryEmail =
    clerkUser.emailAddresses?.find(
      (entry) => entry.id === clerkUser.primaryEmailAddressId,
    )?.emailAddress ||
    clerkUser.emailAddresses?.[0]?.emailAddress ||
    `${clerkUserId}@users.clerk.local`;

  const displayName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim() ||
    clerkUser.username ||
    primaryEmail.split("@")[0] ||
    "User";

  const existingByEmail = await User.findOne({ email: primaryEmail });
  if (existingByEmail) {
    existingByEmail.clerkId = clerkUserId;
    if (clerkUser.imageUrl) {
      existingByEmail.avatar = clerkUser.imageUrl;
    }
    await existingByEmail.save();
    return existingByEmail;
  }

  try {
    return await User.create({
      clerkId: clerkUserId,
      name: displayName,
      email: primaryEmail,
      ...(clerkUser.imageUrl ? { avatar: clerkUser.imageUrl } : {}),
    });
  } catch (error) {
    if (error?.code === 11000) {
      const racedUser = await User.findOne({
        $or: [{ clerkId: clerkUserId }, { email: primaryEmail }],
      });
      if (racedUser) return racedUser;
    }
    throw error;
  }
};

export const resolveRequestUser = async (req) => {
  if (req.user) return req.user;

  if (isClerkConfigured()) {
    const auth = getAuth(req);
    if (auth?.userId) {
      const user = await syncClerkUser(auth.userId);
      req.user = user;
      return user;
    }
  }

  const legacyToken = getLegacyAccessToken(req);
  if (!legacyToken) return null;

  try {
    const decoded = verifyToken(legacyToken);
    const user = await findUserById(decoded);
    if (user) req.user = user;
    return user || null;
  } catch {
    return null;
  }
};
