import { resolveRequestUser } from "../utils/clerkUserSync.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const user = await resolveRequestUser(req);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized", error });
  }
};

export { authMiddleware as protect };
export default authMiddleware;
