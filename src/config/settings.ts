const DEFAULT_SERVER_URL = 'http://localhost:3001';

interface Settings {
  serverUrl: string;
}

// Read literally so that Next.js inlines the value into the client bundle.
const configuredServerUrl = process.env.NEXT_PUBLIC_SERVER_URL;

export const settings: Settings = {
  serverUrl:
    configuredServerUrl === undefined || configuredServerUrl === ''
      ? DEFAULT_SERVER_URL
      : configuredServerUrl,
};
