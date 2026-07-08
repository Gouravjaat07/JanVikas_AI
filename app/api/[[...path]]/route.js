import { NextResponse } from "next/server";
import { route } from "@/backend/router";

const err = (msg, status = 500) =>
  NextResponse.json({ error: msg }, { status });

export async function GET(req, ctx) {
  try {
    const { path = [] } = await ctx.params;
    return await route(req, "GET", path);
  } catch (e) {
    console.error("========== GET ERROR ==========");
    console.error(e);
    console.error(e.stack);
    console.error("==============================");
    return err(e.message || "Unknown Error");
  }
}

export async function POST(req, ctx) {
  try {
    const { path = [] } = await ctx.params;
    return await route(req, "POST", path);
  } catch (e) {
    console.error("========== POST ERROR ==========");
    console.error(e);
    console.error(e.stack);
    console.error("==============================");
    return err(e.message || "Unknown Error");
  }
}

export async function PATCH(req, ctx) {
  try {
    const { path = [] } = await ctx.params;
    return await route(req, "PATCH", path);
  } catch (e) {
    console.error("========== PATCH ERROR ==========");
    console.error(e);
    console.error(e.stack);
    console.error("==============================");
    return err(e.message || "Unknown Error");
  }
}

export async function DELETE(req, ctx) {
  try {
    const { path = [] } = await ctx.params;
    return await route(req, "DELETE", path);
  } catch (e) {
    console.error("========== DELETE ERROR ==========");
    console.error(e);
    console.error(e.stack);
    console.error("==============================");
    return err(e.message || "Unknown Error");
  }
}