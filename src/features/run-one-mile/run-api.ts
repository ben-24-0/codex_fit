import { supabase } from '../../lib/supabase'
import type { GpsSample } from './gps-distance'
import type { MotionSummary } from './motion-detector'
import type { RunSession } from './types'

function client() {
  if (!supabase) throw new Error('Run tracking is not configured yet. Add the Supabase URL and anon key.')
  return supabase
}

function parseRun(data: unknown): RunSession {
  const value = Array.isArray(data) ? data[0] : data
  if (!value || typeof value !== 'object' || !('id' in value) || !('status' in value)) throw new Error('The server returned an invalid run session.')
  return value as RunSession
}

async function rpc(name: string, args?: Record<string, unknown>) {
  const { data, error } = await client().rpc(name, args)
  if (error) throw error
  return parseRun(data)
}

export function startRun() { return rpc('start_run') }
export function pauseRun(runId: string) { return rpc('pause_run', { p_run_id: runId }) }
export function resumeRun(runId: string) { return rpc('resume_run', { p_run_id: runId }) }
export function discardRun(runId: string) { return rpc('discard_run', { p_run_id: runId }) }
export function completeRun(runId: string, samples: GpsSample[], motion: MotionSummary) {
  return rpc('complete_run', { p_run_id: runId, p_gps_samples: samples, p_motion_summary: motion })
}

export async function getOpenRun(): Promise<RunSession | null> {
  const { data, error } = await client().from('run_sessions').select('*').in('status', ['in_progress', 'paused']).order('created_at', { ascending: false }).limit(1)
  if (error) throw error
  return (data as unknown as RunSession[])[0] ?? null
}

export async function getRunHistory(): Promise<RunSession[]> {
  const { data, error } = await client().from('run_sessions').select('*').in('status', ['completed', 'rejected', 'discarded']).order('created_at', { ascending: false }).limit(30)
  if (error) throw error
  return (data as unknown as RunSession[]) ?? []
}
