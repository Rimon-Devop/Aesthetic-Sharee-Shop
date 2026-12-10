// Builds the storefront as static files in ./out for GitHub Pages.
// GitHub Pages can't run a server, so this build leaves out checkout, payments,
// the admin panel and the API, and reads products from the seed catalogue.
// Usage: PAGES_BASE_PATH=/Repo-Name node scripts/build-pages.mjs
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const stash = path.join(root, ".pages-stash");
const serverOnly = ["app/api", "app/admin", "app/checkout", "app/pay", "app/order"];
const page = path.join(root, "app/page.tsx");

fs.rmSync(stash, { recursive: true, force: true });
fs.mkdirSync(stash, { recursive: true });
const originalPage = fs.readFileSync(page, "utf8");

try {
  for (const dir of serverOnly) {
    const from = path.join(root, dir);
    if (fs.existsSync(from)) fs.renameSync(from, path.join(stash, dir.replace("/", "__")));
  }
  const staticPage = originalPage
    .replace('import { listProducts } from "@/lib/db";', 'import { staticProducts } from "@/lib/static-catalog";')
    .replace('export const dynamic = "force-dynamic";\n', "")
    .replace("listProducts()", "staticProducts()");
  fs.writeFileSync(page, staticPage);

  fs.rmSync(path.join(root, ".next"), { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_STATIC: "1" },
  });
  fs.writeFileSync(path.join(root, "out", ".nojekyll"), "");
  console.log("\nStatic site ready in ./out");
} finally {
  fs.writeFileSync(page, originalPage);
  for (const dir of serverOnly) {
    const saved = path.join(stash, dir.replace("/", "__"));
    if (fs.existsSync(saved)) fs.renameSync(saved, path.join(root, dir));
  }
  fs.rmSync(stash, { recursive: true, force: true });
}
