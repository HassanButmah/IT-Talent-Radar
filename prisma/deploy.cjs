const { execSync } = require("node:child_process");

// Only migrate the connected production database. Never reset or seed it.
if (process.env.VERCEL_ENV === "production") {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url || !process.env.JWT_SECRET) throw Error("Missing production settings");
  execSync("prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: url },
    stdio: "inherit",
  });
}
