import { endpoints, type ApiError, type Health } from "@offscript/shared";
import express from "express";
import { fileURLToPath } from "node:url";
import { DataError } from "./dataError";
import { loadPairings } from "./loadPairings";

const defaultFixtures = fileURLToPath(new URL("../../../fixtures", import.meta.url));

export function createApp(fixtures = defaultFixtures) {
  const app = express();

  app.get(endpoints.health, (_req, res) => {
    const body: Health = { status: "ok" };
    res.json(body);
  });

  // The files are read on every request, so edits to the data show up on reload.
  app.get(endpoints.pairings, async (_req, res) => {
    try {
      res.json(await loadPairings(fixtures));
    } catch (error) {
      console.error(error);
      const body: ApiError =
        error instanceof DataError
          ? { code: error.code, params: error.params }
          : {
              code: "unknown",
              params: { message: error instanceof Error ? error.message : String(error) },
            };
      res.status(500).json(body);
    }
  });

  return app;
}
