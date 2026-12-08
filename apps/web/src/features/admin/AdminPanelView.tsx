import React, { useEffect, useState } from "react";
import { ShieldAlert, Trash2, Users, RefreshCw, ArrowLeft } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";

interface AdminUser {
  id: string;
  email?: string;
  created_at?: string;
  createdAt?: string;
}

export const AdminPanelView: React.FC = () => {
  const { session, isLoading: isAuthLoading } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [storageMode, setStorageMode] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const apiBase =
    typeof window !== "undefined" && window.location.hostname === "localhost"
      ? ""
      : "https://balaga-online.onrender.com";

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = session?.access_token || sessionData?.session?.access_token;
      if (!token) {
        setError("Please sign in on Chill2Build with your owner email first, then refresh this page.");
        setLoading(false);
        return;
      }
      const res = await fetch(`${apiBase}/api/admin/overview`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setUsers(data.users || []);
      setStorageMode(data.storageMode || "unknown");
    } catch (err: any) {
      setError(err.message || "Access Denied");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthLoading) return;
    if (!session?.access_token) {
      setLoading(false);
      setError("Please sign in on Chill2Build with your owner email first, then refresh this page.");
      return;
    }
    loadOverview();
  }, [isAuthLoading, session?.access_token]);

  const handleDeleteUser = async (id: string, email?: string) => {
    if (!window.confirm(`Permanently delete user ${email || id}?`)) return;
    const token = session?.access_token;
    const res = await fetch(`${apiBase}/api/admin/users/${id}`, {
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-[#060709] text-slate-100 p-6 sm:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <img src="/icon.svg" alt="Chill2Build" className="w-8 h-8 rounded-lg" />
            <div>
              <h1 className="text-xl font-bold text-white">Chill2Build Owner Admin</h1>
              <p className="text-xs text-slate-400">Private control panel • Storage: {storageMode || "checking..."}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={loadOverview}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <a
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-200 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to App
            </a>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-400">Verifying owner credentials...</div>
        ) : error ? (
          <div className="p-6 rounded-2xl bg-red-950/30 border border-red-500/30 flex items-center gap-3 text-red-300 text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
              <Users className="w-5 h-5 text-amber-400" />
              <div>
                <div className="text-xs text-slate-400">Total Registered Users</div>
                <div className="text-2xl font-bold text-white">{users.length}</div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 text-slate-300">
                  <tr>
                    <th className="p-3">Email</th>
                    <th className="p-3">User ID</th>
                    <th className="p-3">Created</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02]">
                      <td className="p-3 font-medium text-white">{u.email || "—"}</td>
                      <td className="p-3 font-mono text-slate-400">{u.id}</td>
                      <td className="p-3 text-slate-400">
                        {u.created_at || u.createdAt ? new Date(u.created_at || u.createdAt!).toLocaleDateString() : "—"}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteUser(u.id, u.email)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
