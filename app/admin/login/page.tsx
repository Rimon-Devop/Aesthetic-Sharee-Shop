import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import "../admin.css";

export const metadata = { title: "Admin — THARI" };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="adm-login">
      <div className="adm-login__card">
        <span className="adm-logo">THARI</span>
        <h1>Store admin</h1>
        <p>Sign in to manage pieces, stock and orders.</p>
        <LoginForm />
        {process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD && (
          <small className="adm-hint">
            Dev password: <code>thari-admin</code> (set ADMIN_PASSWORD in .env)
          </small>
        )}
      </div>
    </div>
  );
}
