import { QueryClient, type QueryKey } from "@tanstack/react-query";

const identityQueryRoot = "identity";
const protectedQueryRoot = "protected";

export const identityQueryKeys = {
  principal: [identityQueryRoot, "principal"] as const
};

export function protectedQueryKey(actorId: string, ...parts: QueryKey): QueryKey {
  return [protectedQueryRoot, actorId, ...parts];
}

export function clearIdentityQueryData(queryClient: QueryClient) {
  const matchesIdentityBoundary = ({ queryKey }: { queryKey: QueryKey }) =>
    queryKey[0] === identityQueryRoot || queryKey[0] === protectedQueryRoot;
  const cancellation = queryClient.cancelQueries({ predicate: matchesIdentityBoundary });
  queryClient.removeQueries({ predicate: matchesIdentityBoundary });
  return cancellation.finally(() => queryClient.removeQueries({ predicate: matchesIdentityBoundary }));
}

export function clearProtectedActorData(queryClient: QueryClient, actorId: string) {
  const queryKey = [protectedQueryRoot, actorId];
  const cancellation = queryClient.cancelQueries({ queryKey });
  queryClient.removeQueries({ queryKey });
  return cancellation.finally(() => queryClient.removeQueries({ queryKey }));
}

export function clearAllProtectedQueryData(queryClient: QueryClient) {
  const matchesProtectedBoundary = ({ queryKey }: { queryKey: QueryKey }) =>
    queryKey[0] === protectedQueryRoot;
  const cancellation = queryClient.cancelQueries({ predicate: matchesProtectedBoundary });
  queryClient.removeQueries({ predicate: matchesProtectedBoundary });
  return cancellation.finally(() => queryClient.removeQueries({ predicate: matchesProtectedBoundary }));
}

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
