export {};

declare global {
  interface Window {
    churchOS?: {
      platform: string;
      openLpRequest: (request: {
        endpoint: string;
        route: string;
        method: "GET" | "POST";
        token?: string;
        body?: unknown;
      }) => Promise<unknown>;
    };
  }
}
