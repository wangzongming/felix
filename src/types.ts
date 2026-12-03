export type TaskStatus =
  | "pending"
  | "routed"
  | "analyzing"
  | "analyzed"
  | "fixing"
  | "mr_created"
  | "awaiting_review"
  | "failed";

export interface IncomingMessage {
  messageId: string;
  /** 消息来源飞书群；回复必须回到此群 */
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  createTime: number;
  mentions: string[];
  isBot: boolean;
}

export interface AnalysisResult {
  summary: string;
  rootCause: string;
  needFix: boolean;
  risk: "low" | "medium" | "high";
  /** 对数据是否存在影响及说明 */
  dataImpact: { affected: boolean; detail: string };
  plan: string[];
}

export interface TaskRow {
  id: string;
  message_id: string;
  project_id: string | null;
  status: TaskStatus;
  analysis_json: string | null;
  mr_url: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}
