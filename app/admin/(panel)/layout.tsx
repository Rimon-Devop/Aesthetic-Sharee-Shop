import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import { AdminNav } from "@/components/admin/AdminNav";
import "../admin.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — THARI" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="adm">
      <aside className="adm-side">
        <Link href="/admin" className="adm-logo">
          THARI <small>admin</small>
        </Link>
        <AdminNav />
        <div className="adm-side__foot">
          <Link href="/" target="_blank">
            View store ↗
          </Link>
          <form action={logout}>
            <button>Sign out</button>
          </form>
        </div>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  );
}
