export type ApiRequest<T> = {
  items: T[];
  loading: boolean;
  hasMore: boolean;
  error: unknown;
  loadMore: () => Promise<unknown>;
  retry: () => Promise<unknown>;
};
