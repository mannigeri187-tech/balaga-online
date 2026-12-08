import { Router, Request, Response, NextFunction } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { accountsStore } from "../services/store.js";
import { supabase, supabaseServiceKey } from "../lib/supabase.js";

const router = Router();

const DEFAULT_ADMIN_EMAILS = [
  "manjunathannigeri120@gmail.com",
  "supporthackverse.ai@gmail.com",
];

function getAllowedAdminEmails(): Set<string> {
  const envEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set(envEmails.length > 0 ? envEmails : DEFAULT_ADMIN_EMAILS);
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const email = req.user?.email?.toLowerCase();
  if (!email || !getAllowedAdminEmails().has(email)) {
    return res.status(403).json({ error: "Forbidden: Owner access only." });
  }
  next();
}

router.use(authMiddleware, requireAdmin);

router.get("/overview", async (_req: Request, res: Response) => {
  const accounts = Array.from(accountsStore.values()).map((acc) => ({
    id: acc.id,
    email: acc.email,
    subscriptionTier: acc.subscriptionTier,
    is18PlusVerified: acc.is18PlusVerified,
    createdAt: acc.createdAt,
  }));

  const isSupabaseConfigured = Boolean(supabaseServiceKey);
  let supabaseUsers: Array<{ id: string; email?: string; created_at?: string }> = [];
  if (isSupabaseConfigured) {
    try {
      const { data } = await supabase.auth.admin.listUsers({ page: 1, perPage: 100 });
      supabaseUsers = (data?.users || []).map((u: { id: string; email?: string; created_at?: string }) => ({
        id: u.id,
        email: u.email,
        created_at: u.created_at,
      }));
    } catch {
      // Fallback to in-memory accountsStore list
    }
  }

  return res.json({
    status: "ok",
    storageMode: isSupabaseConfigured ? "supabase_postgresql" : "in_memory",
    totalUsers: supabaseUsers.length || accounts.length,
    users: supabaseUsers.length > 0 ? supabaseUsers : accounts,
  });
});

router.delete("/users/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  accountsStore.delete(id);

  if (supabaseServiceKey) {
    const { error } = await supabase.auth.admin.deleteUser(id);
    if (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  return res.json({ deleted: true, id });
});

export default router;
