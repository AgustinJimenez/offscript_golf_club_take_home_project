import { endpoints, type PairingsResponse } from "@offscript/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PairingsPage } from "./PairingsPage";

const render = (client: QueryClient) =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <PairingsPage />
    </QueryClientProvider>,
  );

describe("PairingsPage", () => {
  it("says it is loading before the answer arrives", () => {
    expect(render(new QueryClient())).toContain("Loading pairings");
  });

  it("shows the pairings once it has them", () => {
    const data: PairingsResponse = { month: "2027-04", regions: [], groups: [], warnings: [] };
    const client = new QueryClient();
    client.setQueryData([endpoints.pairings], data);
    const html = render(client);
    expect(html).toContain("April 2027");
    expect(html).not.toContain("Loading pairings");
  });
});
