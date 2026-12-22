import { defineConfig } from "prisma/config";

// DIRECT_URL is the non-pooled connection string of the ks_migrator role. Only
// migrations and introspection use it; the apps connect with their own roles.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env["DIRECT_URL"] },
});
