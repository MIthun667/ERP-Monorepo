export type Nullable<T> = T | null;

export interface AuditEnvelope {
  actorId: string;
  occurredAt: string;
  source: string;
}

export interface ServiceHealthSnapshot {
  serviceName: string;
  status: 'ready' | 'degraded' | 'down';
}
