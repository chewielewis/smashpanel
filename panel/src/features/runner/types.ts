export type Snippet = {
  id: string;
  name: string;
  category: string;
  body: string;
  keybinding?: string;
  isBuiltin?: boolean;
};

export type ConsoleEntry = {
  id: string;
  timestamp: number;
  code: string;
  output: string;
  error: string | null;
  durationMs: number;
};
