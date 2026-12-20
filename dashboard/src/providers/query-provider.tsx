import {
  MutationCache,
  QueryClient,
  QueryClientProvider,
  type QueryKey,
} from "@tanstack/react-query";
import { useRef, type ReactNode } from "react";
import { toast } from "sonner";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      invalidatesQueries?: QueryKey[];
      successMessage?: string;
      errorMessage?: string;
      loadingMessage?: string;
      messageKey?: string;
    };
  }
}

/**
 * User-facing text from a Fastify error body.
 * Empty string when there is nothing safe to show.
 */
export function serverMessage(error: unknown): string {
  const data = (error as { response?: { data?: unknown } })?.response?.data;
  const body =
    typeof data === "string"
      ? parseJsonBody(data)
      : (data as { message?: unknown } | undefined);
  const raw = body?.message;
  const text = Array.isArray(raw) ? raw.join(". ") : raw;
  if (typeof text !== "string") return "";
  return text.replace(/^Request validation error:\s*/i, "").trim();
}

function parseJsonBody(data: string): { message?: unknown } | undefined {
  try {
    return JSON.parse(data) as { message?: unknown };
  } catch {
    return undefined;
  }
}

type QueryProviderProps = {
  children: ReactNode;
};

/** Owns the QueryClient. Mutation toasts and cache invalidation live here. */
export function QueryProvider({ children }: QueryProviderProps) {
  const queryClientRef = useRef<QueryClient | null>(null);

  if (!queryClientRef.current) {
    queryClientRef.current = new QueryClient({
      mutationCache: new MutationCache({
        onMutate: (_variables, mutation) => {
          if (mutation.meta?.loadingMessage) {
            toast.loading(mutation.meta.loadingMessage, {
              id: mutation.meta.messageKey,
            });
          }
        },
        onSuccess: (_data, _variables, _context, mutation) => {
          const key = mutation.meta?.messageKey;
          toast.dismiss(key);

          if (mutation.meta?.successMessage) {
            toast.success(mutation.meta.successMessage, { id: key });
          }
        },
        onError: (error, _variables, _context, mutation) => {
          const key = mutation.meta?.messageKey;
          toast.dismiss(key);

          if (mutation.meta?.errorMessage) {
            const detail = serverMessage(error);
            toast.error(
              detail
                ? `${mutation.meta.errorMessage}\n${detail}`
                : mutation.meta.errorMessage,
              { id: key, duration: 7000 },
            );
          }
        },
        onSettled: (_data, _error, _variables, _context, mutation) => {
          if (mutation.meta?.invalidatesQueries) {
            mutation.meta.invalidatesQueries.forEach((queryKey) => {
              queryClientRef.current?.invalidateQueries({
                queryKey,
                exact: false,
              });
            });
          }
        },
      }),
      defaultOptions: {
        queries: {
          retry: false,
          retryOnMount: false,
          refetchOnMount: true,
          refetchOnWindowFocus: false,
        },
      },
    });
  }

  return (
    <QueryClientProvider client={queryClientRef.current}>
      {children}
    </QueryClientProvider>
  );
}
