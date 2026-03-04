import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter, type Context } from "./routers";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json());

// tRPC middleware
app.use(
  "/api/trpc",
  createExpressMiddleware({
    router: appRouter,
    createContext: ({ req }): Context => {
      // Simple auth: check cookie or header for user ID
      const userIdStr = req.cookies?.trade_arena_uid || req.headers["x-user-id"];
      const userId = userIdStr ? parseInt(String(userIdStr), 10) : null;
      return { userId: userId && !isNaN(userId) ? userId : null };
    },
  })
);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🏟️  Trade Arena server running on port ${PORT}`);
});

export type { AppRouter } from "./routers";
