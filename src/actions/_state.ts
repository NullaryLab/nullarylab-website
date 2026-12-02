export interface ActionState {
  ok: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export const IDLE: ActionState = { ok: true, message: "" };