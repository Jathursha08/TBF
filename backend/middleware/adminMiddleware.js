import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const adminMiddleware = (req, res, next) => {
  const token = req.header("Authorization");

  if (!token) {
    return res.status(401).send("Access denied. No token provided.");
  }

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    if (!verified.admin) {
      return res.status(403).send("Access denied. Admins only.");
    }
    req.admin = verified;
    next();
  } catch (error) {
    res.status(400).send("Invalid token");
  }
};

export default adminMiddleware;
