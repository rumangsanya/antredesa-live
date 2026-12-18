import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("tickets").order("desc").take(50);
    return all.sort((a, b) => a.number - b.number);
  },
});

export const takeNumber = mutation({
  args: { name: v.string(), service: v.string() },
  handler: async (ctx, args) => {
    const today = await ctx.db.query("tickets").collect();
    const number = today.length + 1;
    const id = await ctx.db.insert("tickets", {
      number,
      name: args.name.slice(0, 60),
      service: args.service,
      status: "waiting",
      createdAt: Date.now(),
    });
    return { id, number };
  },
});

export const callNext = mutation({
  args: {},
  handler: async (ctx) => {
    const serving = await ctx.db
      .query("tickets")
      .withIndex("by_status", (q) => q.eq("status", "serving"))
      .collect();
    for (const t of serving) await ctx.db.patch(t._id, { status: "done" });
    const waiting = await ctx.db
      .query("tickets")
      .withIndex("by_status", (q) => q.eq("status", "waiting"))
      .collect();
    waiting.sort((a, b) => a.number - b.number);
    if (waiting.length === 0) return null;
    await ctx.db.patch(waiting[0]._id, { status: "serving" });
    return waiting[0].number;
  },
});

export const resetDay = mutation({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("tickets").collect();
    for (const t of all) await ctx.db.delete(t._id);
    return all.length;
  },
});
