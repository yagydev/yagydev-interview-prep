export interface Citation {
  document_name: string | null;
  excerpt?: string;
  section: string | null;
  page_number: number | null;
  version: string | null;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "error";
  content: string;
  preferences?: import("./study").Preferences;
  evaluation?:
    "reviewed" | "excerpt" | "blocked" | "unsupported" | "insufficient";
  rating?: number;
  model?: string;
  usage?: { input: number; output: number };
  citations?: Citation[];
  createdAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}
