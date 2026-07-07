import { QueryClient } from "@tanstack/react-query";

export function createNightOwlQueryClient() {
  return new QueryClient({
    defaultOptions: {
      mutations: {
        retry: 1
      },
      queries: {
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 2,
        staleTime: 60 * 1000
      }
    }
  });
}
