import { resolveRequestUser } from "./clerkUserSync.js";

export const attachUser = async (req, res, next) => {
  try {
    await resolveRequestUser(req);
  } catch (error) {
    console.error("Attach user error:", error.message);
  }
  next();
};
