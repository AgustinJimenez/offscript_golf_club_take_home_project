import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./api/queryClient";
import { PairingsPage } from "./components/pages/PairingsPage";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <PairingsPage />
    </QueryClientProvider>
  );
}
