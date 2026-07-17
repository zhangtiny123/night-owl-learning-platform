import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { ApiProvider } from "@/api/ApiProvider";
import { AuthProvider } from "@/auth/AuthProvider";
import { createNightOwlQueryClient } from "@/queryClient";
import { AppRouter } from "./AppRouter";
import { NavigationProvider } from "./navigation";

export function NightOwlApp({ client: suppliedClient }: { client?: QueryClient } = {}) {
  const ownedClient = useMemo(() => createNightOwlQueryClient(), []);
  const queryClient = suppliedClient ?? ownedClient;
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationProvider>
        <AuthProvider>
          <ApiProvider>
            <AppRouter />
          </ApiProvider>
        </AuthProvider>
      </NavigationProvider>
    </QueryClientProvider>
  );
}
