import type { Express } from "express";
import type { Server } from "node:http";

export interface IRunningApp {
  baseUrl: string;
  server: Server;
  close(): Promise<void>;
}

export async function startHttpApp(app: Express): Promise<IRunningApp> {
  const server = await new Promise<Server>((resolve) => {
    const listeningServer = app.listen(0, "127.0.0.1", () => {
      resolve(listeningServer);
    });
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Não foi possível obter a porta da aplicação de teste.");
  }

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    server,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }
          resolve();
        });
      }),
  };
}

export async function jsonRequest(
  baseUrl: string,
  path: string,
  init: RequestInit = {},
): Promise<{ response: Response; body: unknown }> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
  });

  const text = await response.text();
  const contentType = response.headers.get("Content-Type") ?? "";
  const body = text.length === 0
    ? null
    : contentType.includes("application/json")
    ? JSON.parse(text)
    : text;

  return { response, body };
}
