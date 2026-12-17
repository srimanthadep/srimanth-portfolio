/* eslint-disable @typescript-eslint/no-explicit-any */
import "dotenv/config";
import { Hono } from "hono";
import { handle } from "@hono/node-server/vercel";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { db } from "./firebase.js";

const app = new Hono();

// Middlewares
app.use("*", logger());
app.use("*", cors({
  origin: (origin) => origin,
  credentials: true,
}));

// API Routes
app.get("/api/health", (c) => c.text("OK"));

// Helper to get all docs from a collection
async function getCollectionDocs(collectionName: string) {
  const snapshot = await db.collection(collectionName).get();
  return snapshot.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));
}

// PUBLIC: Get all portfolio data
app.get("/api/portfolio", async (c) => {
  try {
    const [exp, edu, proj, sk, settingsSnapshot] = await Promise.all([
      getCollectionDocs("experiences"),
      getCollectionDocs("education"),
      getCollectionDocs("projects"),
      getCollectionDocs("skills"),
      db.collection("site_settings").get(),
    ]);

    const settingsObj = settingsSnapshot.docs.reduce((acc: Record<string, string>, doc: any) => {
      const data = doc.data();
      acc[data.key] = data.value;
      return acc;
    }, {});

    return c.json({
      experiences: exp.filter(({ company }) => !/^Kriya(?:,|$)/i.test(company)),
      education: edu,
      projects: proj,
      skills: sk,
      settings: settingsObj,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return c.json({ error: message }, 500);
  }
});

// Vercel Handler
export const GET = handle(app);
export const OPTIONS = handle(app);

// RUN SERVER (For local dev)
if (process.env.NODE_ENV !== "production") {
  const port = parseInt(process.env.PORT || "3001");
  console.log(`Server is running on port ${port}`);
  serve({
    fetch: app.fetch,
    port
  });
}

export default app;
