import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tickets: defineTable({
    number: v.number(),
    name: v.string(),
    service: v.string(),
    status: v.union(v.literal("waiting"), v.literal("serving"), v.literal("done")),
    createdAt: v.number(),
  }).index("by_status", ["status"]),
});
