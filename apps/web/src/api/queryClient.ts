import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Show an error right away. Reloading the page is how to try again.
      retry: false,
      refetchOnWindowFocus: false,
      // The API is local, so ask it even if the browser thinks it is offline.
      networkMode: "always",
    },
  },
});
