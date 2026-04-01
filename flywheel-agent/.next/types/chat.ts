// types/chat.ts

// ==========================================
// TDD 8.3 & 8.4: ACP 协议核心数据结构
// ==========================================

export type UIMessageStatus = 
  | 'idle' 
  | 'sending' 
  | 'thinking' 
  | 'calling_tool' 
  | 'rendering_result' 
  | 'done' 
  | 'error';

// 细化的业务实体 (对应 TDD 6.x & 8.4)
export interface CareerRecommendation {
  roleId: string;
  roleName: string;
  matchScore: number;
  reason: string;
}

export interface GapAnalysisItem {
  skill: string;
  status: 'acquired' | 'missing' | 'learning';
  importance: 'high' | 'medium' | 'low';
}

export interface ActionPlan {
  phase: string; // e.g., "0-30天"
  objective: string;
  tasks: string[];
}

export interface ToolEvent {
  step: string;
  status: 'pending' | 'success' | 'error';
}

// 严格受控的 ResultBlock 联合类型
export type ResultBlock =
  | { type: 'text'; content: string }
  | { type: 'career_recommendations'; items: CareerRecommendation[] }
  | { type: 'gap_analysis'; items: GapAnalysisItem[] }
  | { type: 'action_plan'; plan: ActionPlan[] }
  | { type: 'tool_status'; events: ToolEvent[] };

// 前端 UI 消息模型
export interface UIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text?: string;
  status?: UIMessageStatus;
  blocks?: ResultBlock[];
  createdAt: string;
}

// TDD 6.2: 简化的用户画像快照 (存储在前端用于本地展示)
export interface UserProfileSnapshot {
  major?: string;
  targetRoles?: string[];
  currentSkills?: string[];
  isComplete: boolean;
}