export type RunStatus = 'in_progress' | 'paused' | 'completed' | 'discarded' | 'rejected'

export interface RunSession {
  id: string
  user_id: string
  task_slug: 'run-one-mile'
  status: RunStatus
  started_at: string
  active_started_at: string | null
  ended_at: string | null
  active_duration_seconds: number
  distance_meters: number | null
  step_count: number | null
  average_cadence_spm: number | null
  gps_accuracy_summary: { accepted_fixes: number; mean_m: number | null; max_m: number | null } | null
  motion_summary: Record<string, unknown> | null
  verification_status: 'pending' | 'passed' | 'failed'
  verifier_version: string | null
  result_message: string | null
  created_at: string
  updated_at: string
}
