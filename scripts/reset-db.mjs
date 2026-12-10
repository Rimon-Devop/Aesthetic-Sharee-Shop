// Deletes the local SQLite database. The store re-creates and re-seeds it on the next request.
import fs from "node:fs";
import path from "node:path";

const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "thari.db");
for (const f of [file, `${file}-wal`, `${file}-shm`]) fs.rmSync(f, { force: true });
console.log("Database reset. Restart the server and it will be re-seeded.");
