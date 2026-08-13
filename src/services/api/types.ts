export type RequestConfig = {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  timeout?: number;
};

export type ApiResponse<T> = {
  data: T;
  status: number;
};
