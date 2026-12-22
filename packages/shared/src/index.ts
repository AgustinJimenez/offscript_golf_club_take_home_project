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

export interface Warning {
  type: "distant_group" | "small_group" | "missing_handicap" | "lone_region";
  message: string;
  memberIds: string[];
}

export interface Pairings {
  groups: Group[];
  warnings: Warning[];
}

/** Response of `GET /api/pairings`. */
export interface PairingsResponse extends Pairings {
  month: string;
  regions: Region[];
}

/** Body of a failed request. */
export interface ApiError {
  error: string;
}
