// ===============================================
// BioPunk IMS -- Agent-to-Agent Communication Types
// ===============================================

export interface AgentQuery {
  query: string;
  context?: Record<string, any>;
}

export interface AgentResponse {
  answer: string;
  data: any;
  suggestions?: string[];
}

export interface AgentHandshake {
  agent_name: string;
  agent_type: string;
  capabilities: string[];
}

export interface AgentSession {
  id: string;
  agent_name: string;
  api_key: string;
  endpoints: string[];
  welcome: string;
}

export interface WebhookRegistration {
  url: string;
  events: string[];
  agent_name: string;
}

export interface AgentStatus {
  total_items: number;
  active_alerts: number;
  compliance_score: number;
  last_updated: string;
}

export interface AgentMessage {
  id: string;
  session_id: string;
  direction: 'inbound' | 'outbound';
  query: string | null;
  response: string | null;
  timestamp: string;
}
