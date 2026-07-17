import { QueryClientProvider } from "@tanstack/react-query";
import { useMemo } from "react";
import { ApiProvider } from "@/api/ApiProvider";
import { AuthProvider } from "@/auth/AuthProvider";
import { createNightOwlQueryClient } from "@/queryClient";
import { AppRouter } from "./AppRouter";
import { NavigationProvider } from "./navigation";

export function NightOwlApp() {
  const queryClient = useMemo(() => createNightOwlQueryClient(), []);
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
