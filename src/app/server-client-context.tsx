'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { createHttpClient } from '../client/http-client';
import { createSocketClient } from '../client/socket-client';
import type { ServerClient } from '../client/server-client';
import { settings } from '../config/settings';

const ServerClientContext = createContext<ServerClient>({
  ...createHttpClient({ baseUrl: settings.serverUrl }),
  ...createSocketClient({ url: settings.serverUrl }),
});

export function ServerClientProvider({
  client,
  children,
}: {
  client: ServerClient;
  children: ReactNode;
}) {
  return <ServerClientContext value={client}>{children}</ServerClientContext>;
}

export function useServerClient(): ServerClient {
  return useContext(ServerClientContext);
}
