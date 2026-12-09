import { Request, Response, NextFunction } from "express";

const BLOCKED_LINK_PATTERNS = [
  /https?:\/\/(bit\.ly|tinyurl\.com|is\.gd|cutt\.ly|rb\.gy|ngrok-free\.app|ngrok\.io)\b/i,
  /javascript:/i,
  /data:text\/html/i,
];

/**
 * Automatically blocks known phishing/shortener links and script-injection URIs in POST/PUT bodies.
 */
export function linkSafetyMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "POST" && req.method !== "PUT" && req.method !== "PATCH") {
    return next();
  }
  const bodyStr = JSON.stringify(req.body || {});
  for (const pattern of BLOCKED_LINK_PATTERNS) {
    if (pattern.test(bodyStr)) {
      return res.status(400).json({
        error: "Blocked by Link Safety Scanner: URL shorteners and unsafe script links are not permitted.",
      });
    }
  }
  next();
}
