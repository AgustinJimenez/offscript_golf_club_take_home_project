import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ErrorMessage } from "./ErrorMessage";

describe("ErrorMessage", () => {
  it("gives the reason the API sent", () => {
    const html = renderToStaticMarkup(
      <ErrorMessage error={{ code: "unreadable_file", params: { file: "members.json" } }} />,
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain("Could not load the pairings: Could not read members.json");
  });

  it("says the API could not be reached when it sent nothing", () => {
    const html = renderToStaticMarkup(<ErrorMessage error={null} />);
    expect(html).toContain("Could not load the pairings: Could not reach the API.");
  });
});
