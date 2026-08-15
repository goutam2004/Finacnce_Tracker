import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authenticate = async (req, res, next) => {
  const SECRET_KEY =
    process.env.JWT_SECRET_KEY || "your-secret-key-change-in-production";

  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        detail: "Authorization header missing",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, SECRET_KEY);

    const user = await User.findOne({ id: decoded.sub });

    if (!user) {
      return res.status(401).json({
        detail: "User not found",
      });
    }

    req.user = user;

    next();
  } catch (err) {
    console.error("AUTH ERROR:", err);

    return res.status(401).json({
      detail: err.message,
    });
  }
};