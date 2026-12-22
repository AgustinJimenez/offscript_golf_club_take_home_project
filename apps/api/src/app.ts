import express from "express";
import type { Health } from "@offscript/shared";

export const app = express();

app.get("/api/health", (_req, res) => {
  const body: Health = { status: "ok" };
  res.json(body);
});
