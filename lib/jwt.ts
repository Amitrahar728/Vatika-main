import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "vatika_super_secret_jwt_key_12345_nursery_b2b_b2c";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "vatika_super_secret_refresh_key_54321_nursery_b2b_b2c";

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export function signAccessToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "15m" });
}

export function signRefreshToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: "7d" });
}

export function verifyAccessToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}

export function verifyRefreshToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}
