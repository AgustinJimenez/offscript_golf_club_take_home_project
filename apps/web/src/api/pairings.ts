import { endpoints, type PairingsResponse } from "@offscript/shared";
import { useQuery } from "@tanstack/react-query";
import { getJson } from "./client";

export const usePairings = () =>
  useQuery({
    queryKey: [endpoints.pairings],
    queryFn: () => getJson<PairingsResponse>(endpoints.pairings),
  });
