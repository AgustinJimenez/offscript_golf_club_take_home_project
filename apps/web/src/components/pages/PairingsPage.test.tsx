import { endpoints, type PairingsResponse } from "@offscript/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RequestError } from "../../api/client";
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

  it("shows why the request failed", async () => {
    // Without this, a static render starts the failed request again and shows "Loading".
    const client = new QueryClient({ defaultOptions: { queries: { retryOnMount: false } } });
    await client.prefetchQuery({
      queryKey: [endpoints.pairings],
      queryFn: () => Promise.reject(new RequestError({ code: "bad_month", params: {} })),
      retry: false,
    });
    expect(render(client)).toContain("must look like");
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
