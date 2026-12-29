/** Every API path, so that the API and the web app cannot disagree on one. */
export const endpoints = {
  health: "/api/health",
  pairings: "/api/pairings",
} as const;

/** Response of `GET /api/health`. */
export interface Health {
  status: "ok";
}

export interface Member {
  id: string;
  name: string;
  region: string;
  handicap: number | null;
  gender: "male" | "female";
  groupPreference: "any" | "women_only";
}

export interface Region {
  id: string;
  name: string;
  neighbors: string[];
}

export interface Group {
  members: Member[];
}

/** Two members of a group who do not live in neighboring regions. Regions are display names. */
export interface DistantPair {
  first: string;
  firstRegion: string;
  second: string;
  secondRegion: string;
}

/** What an organizer should check. The page turns the values into a sentence. */
export type Warning = { memberIds: string[] } & (
  | { type: "distant_group"; group: number; pairs: DistantPair[] }
  | { type: "small_group"; group: number; count: number }
  | { type: "missing_handicap"; name: string }
  | { type: "lone_region"; name: string; region: string }
);

export interface Pairings {
  groups: Group[];
  warnings: Warning[];
}

/** Response of `GET /api/pairings`. */
export interface PairingsResponse extends Pairings {
  month: string;
  regions: Region[];
}

export type ErrorCode =
  | "unreadable_file"
  | "invalid_json"
  | "missing_members"
  | "missing_regions"
  | "bad_month"
  | "bad_region"
  | "bad_member"
  | "duplicate_region"
  | "no_neighbors"
  | "bad_neighbor"
  | "bad_id"
  | "duplicate_id"
  | "bad_name"
  | "unknown_region"
  | "unknown_gender"
  | "unknown_preference"
  | "bad_handicap"
  | "women_only_gender"
  | "unknown";

/** Body of a failed request: what went wrong, and the values to put in the message. */
export interface ApiError {
  code: ErrorCode;
  params: Record<string, string>;
}
