import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";
import superjson from "superjson";
import * as db from "./db";
import { ELO, ERRORS } from "../shared/const";

export interface Context {
  userId: number | null;
}

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.userId) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: ERRORS.UNAUTHORIZED });
  }
  return next({ ctx: { ...ctx, userId: ctx.userId } });
});

// Price cache for Yahoo Finance
const priceCache: Record<string, { price: number; timestamp: number }> = {};
const CACHE_TTL = 10_000; // 10 seconds

const YAHOO_SYMBOLS: Record<string, string> = {
  SP500: "^GSPC",
  NASDAQ: "^IXIC",
  NIKKEI: "^N225",
  NVDA: "NVDA",
  TSLA: "TSLA",
  AAPL: "AAPL",
  AMZN: "AMZN",
  GOLD: "GC=F",
  SILVER: "SI=F",
  COPPER: "HG=F",
  OIL: "CL=F",
};

const FALLBACK_PRICES: Record<string, number> = {
  SP500: 5950,
  NASDAQ: 19200,
  NIKKEI: 38500,
  NVDA: 140,
  TSLA: 250,
  AAPL: 230,
  AMZN: 205,
  GOLD: 2650,
  SILVER: 31.5,
  COPPER: 4.25,
  OIL: 72,
  EURUSD: 1.085,
  GBPUSD: 1.272,
  USDJPY: 149.5,
  AUDUSD: 0.655,
};

async function fetchYahooPrice(symbol: string): Promise<number | null> {
  const yahooSymbol = YAHOO_SYMBOLS[symbol];
  if (!yahooSymbol) return null;

  const cached = priceCache[symbol];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.price;
  }

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?interval=1m&range=1d`;
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) return FALLBACK_PRICES[symbol] || null;

    const data = await response.json();
    const price = data?.chart?.result?.[0]?.meta?.regularMarketPrice;
    if (typeof price === "number") {
      priceCache[symbol] = { price, timestamp: Date.now() };
      return price;
    }
    return FALLBACK_PRICES[symbol] || null;
  } catch {
    return FALLBACK_PRICES[symbol] || null;
  }
}

export const appRouter = t.router({
  // Auth
  auth: t.router({
    me: publicProcedure.query(({ ctx }) => {
      if (!ctx.userId) return null;
      const user = db.findUserById(ctx.userId);
      if (!user) return null;
      return {
        ...user,
        rank: db.getRank(user.elo),
      };
    }),

    login: publicProcedure
      .input(z.object({ username: z.string().min(1), displayName: z.string().min(1) }))
      .mutation(({ input }) => {
        let user = db.findUserByUsername(input.username);
        if (!user) {
          user = db.createUser({
            username: input.username,
            displayName: input.displayName,
          });
        }
        return { ...user, rank: db.getRank(user.elo) };
      }),

    logout: publicProcedure.mutation(() => {
      return { success: true };
    }),
  }),

  // Prices
  prices: t.router({
    getStockPrice: publicProcedure
      .input(z.object({ symbol: z.string() }))
      .query(async ({ input }) => {
        const price = await fetchYahooPrice(input.symbol);
        return { symbol: input.symbol, price: price || FALLBACK_PRICES[input.symbol] || 0 };
      }),

    getBatchPrices: publicProcedure
      .input(z.object({ symbols: z.array(z.string()) }))
      .query(async ({ input }) => {
        const results: Record<string, number> = {};
        await Promise.all(
          input.symbols.map(async (symbol) => {
            const price = await fetchYahooPrice(symbol);
            results[symbol] = price || FALLBACK_PRICES[symbol] || 0;
          })
        );
        return results;
      }),
  }),

  // Games
  games: t.router({
    saveResult: protectedProcedure
      .input(
        z.object({
          mode: z.string(),
          market: z.string(),
          pair: z.string(),
          entryType: z.string(),
          rank: z.number().min(1).max(3),
          pnl: z.number(),
          pnlPercent: z.number(),
          multiplier: z.number(),
          prize: z.number(),
          duration: z.number(),
          positionsCount: z.number(),
          opponentData: z.any().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        const user = db.findUserById(ctx.userId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND" });

        const eloChange = input.rank === 1 ? ELO.WIN : ELO.LOSS;
        const result = db.saveGameResult({
          userId: ctx.userId,
          ...input,
          eloChange,
          opponentData: input.opponentData || null,
        });

        db.updateUser(ctx.userId, {
          elo: Math.max(0, user.elo + eloChange),
          gamesPlayed: user.gamesPlayed + 1,
          gamesWon: user.gamesWon + (input.rank === 1 ? 1 : 0),
          totalPnl: user.totalPnl + input.pnl,
        });

        return result;
      }),

    history: protectedProcedure
      .input(z.object({ limit: z.number().min(1).max(100).optional() }).optional())
      .query(({ ctx, input }) => {
        return db.getGameHistory(ctx.userId, input?.limit ?? 20);
      }),

    stats: protectedProcedure.query(({ ctx }) => {
      return db.getGameStats(ctx.userId);
    }),
  }),

  // Leaderboard
  leaderboard: t.router({
    top: publicProcedure
      .input(z.object({ limit: z.number().min(1).max(100).optional() }).optional())
      .query(({ input }) => {
        return db.getLeaderboard(input?.limit ?? 50).map((u) => ({
          ...u,
          rank: db.getRank(u.elo),
        }));
      }),
  }),

  // Clans
  clans: t.router({
    list: publicProcedure.query(() => db.getAllClans()),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(3).max(50),
          tag: z.string().min(2).max(6),
          description: z.string().max(500).optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        const user = db.findUserById(ctx.userId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND" });
        if (user.clanId) throw new TRPCError({ code: "BAD_REQUEST", message: ERRORS.ALREADY_IN_CLAN });
        if (db.findClanByName(input.name)) throw new TRPCError({ code: "CONFLICT", message: ERRORS.CLAN_NAME_TAKEN });

        return db.createClan({
          name: input.name,
          tag: input.tag,
          description: input.description || "",
          leaderId: ctx.userId,
        });
      }),

    join: protectedProcedure
      .input(z.object({ clanId: z.number() }))
      .mutation(({ ctx, input }) => {
        const user = db.findUserById(ctx.userId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND" });
        if (user.clanId) throw new TRPCError({ code: "BAD_REQUEST", message: ERRORS.ALREADY_IN_CLAN });

        const success = db.joinClan(ctx.userId, input.clanId);
        if (!success) throw new TRPCError({ code: "BAD_REQUEST" });
        return { success: true };
      }),

    leave: protectedProcedure.mutation(({ ctx }) => {
      const success = db.leaveClan(ctx.userId);
      if (!success) throw new TRPCError({ code: "BAD_REQUEST" });
      return { success: true };
    }),

    members: publicProcedure
      .input(z.object({ clanId: z.number() }))
      .query(({ input }) => {
        return db.getClanMembers(input.clanId).map((u) => ({
          ...u,
          rank: db.getRank(u.elo),
        }));
      }),
  }),

  // Preferences
  preferences: t.router({
    get: protectedProcedure.query(({ ctx }) => {
      return db.getPreferences(ctx.userId);
    }),

    update: protectedProcedure
      .input(
        z.object({
          soundEnabled: z.boolean().optional(),
          chartType: z.enum(["tradingview", "linechart"]).optional(),
          defaultLeverage: z.number().min(1).max(1000).optional(),
          showOnboarding: z.boolean().optional(),
          notifications: z.boolean().optional(),
        })
      )
      .mutation(({ ctx, input }) => {
        return db.updatePreferences(ctx.userId, input);
      }),
  }),

  // Academy
  academy: t.router({
    progress: protectedProcedure.query(({ ctx }) => {
      return db.getAcademyProgress(ctx.userId);
    }),

    complete: protectedProcedure
      .input(z.object({ lessonId: z.number().min(1).max(10) }))
      .mutation(({ ctx, input }) => {
        db.completeLesson(ctx.userId, input.lessonId);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
