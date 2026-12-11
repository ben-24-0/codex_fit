-- Keep server filters aligned with src/features/run-one-mile/gps-distance.ts
-- and motion-detector.ts. Tune both sides only after physical-device runs.
create schema if not exists run_private;
revoke all on schema run_private from public, anon, authenticated;

create table if not exists public.run_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_slug text not null default 'run-one-mile' check (task_slug = 'run-one-mile'),
  status text not null default 'in_progress' check (status in ('in_progress', 'paused', 'completed', 'discarded', 'rejected')),
  started_at timestamptz not null default clock_timestamp(),
  active_started_at timestamptz,
  ended_at timestamptz,
  active_duration_seconds integer not null default 0 check (active_duration_seconds >= 0),
  distance_meters double precision,
  step_count integer,
  average_cadence_spm double precision,
  gps_accuracy_summary jsonb,
  motion_summary jsonb,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'passed', 'failed')),
  verifier_version text,
  result_message text,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  check ((status in ('completed', 'rejected', 'discarded') and ended_at is not null) or (status in ('in_progress', 'paused') and ended_at is null)),
  check ((status = 'in_progress' and active_started_at is not null) or (status <> 'in_progress' and active_started_at is null))
);

create index if not exists run_sessions_user_created_idx on public.run_sessions(user_id, created_at desc);
create unique index if not exists run_sessions_one_open_per_user_idx on public.run_sessions(user_id) where status in ('in_progress', 'paused');

alter table public.run_sessions enable row level security;
drop policy if exists "Users can read their own run sessions" on public.run_sessions;
create policy "Users can read their own run sessions" on public.run_sessions
  for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.run_sessions from anon, authenticated;
grant select on public.run_sessions to authenticated;

create or replace function run_private.haversine_meters(p_lat_a double precision, p_lon_a double precision, p_lat_b double precision, p_lon_b double precision)
returns double precision language sql immutable strict set search_path = pg_catalog as $$
  select 6371000.0 * 2 * atan2(
    sqrt(
      sin(radians(p_lat_b - p_lat_a) / 2) ^ 2
      + cos(radians(p_lat_a)) * cos(radians(p_lat_b)) * sin(radians(p_lon_b - p_lon_a) / 2) ^ 2
    ),
    sqrt(greatest(0, 1 - (
      sin(radians(p_lat_b - p_lat_a) / 2) ^ 2
      + cos(radians(p_lat_a)) * cos(radians(p_lat_b)) * sin(radians(p_lon_b - p_lon_a) / 2) ^ 2
    )))
  )
$$;
revoke all on function run_private.haversine_meters(double precision, double precision, double precision, double precision) from public, anon, authenticated;

create or replace function public.start_run()
returns public.run_sessions language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare
  v_user_id uuid := auth.uid();
  v_run public.run_sessions;
begin
  if v_user_id is null then raise exception 'Sign in before starting a run.' using errcode = '28000'; end if;
  insert into public.run_sessions (user_id, task_slug, status, active_started_at)
  values (v_user_id, 'run-one-mile', 'in_progress', clock_timestamp())
  returning * into v_run;
  return v_run;
exception when unique_violation then
  raise exception 'You already have an unfinished run. Resume or discard it first.' using errcode = '55000';
end;
$$;

create or replace function public.pause_run(p_run_id uuid)
returns public.run_sessions language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare
  v_run public.run_sessions;
  v_now timestamptz := clock_timestamp();
begin
  if auth.uid() is null then raise exception 'Sign in before pausing a run.' using errcode = '28000'; end if;
  select * into v_run from public.run_sessions where id = p_run_id and user_id = auth.uid() for update;
  if not found or v_run.status <> 'in_progress' then raise exception 'This run cannot be paused.' using errcode = '55000'; end if;
  update public.run_sessions set status = 'paused', active_duration_seconds = active_duration_seconds + greatest(0, floor(extract(epoch from (v_now - active_started_at)))::integer), active_started_at = null, updated_at = v_now
  where id = p_run_id returning * into v_run;
  return v_run;
end;
$$;

create or replace function public.resume_run(p_run_id uuid)
returns public.run_sessions language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare
  v_run public.run_sessions;
  v_now timestamptz := clock_timestamp();
begin
  if auth.uid() is null then raise exception 'Sign in before resuming a run.' using errcode = '28000'; end if;
  select * into v_run from public.run_sessions where id = p_run_id and user_id = auth.uid() for update;
  if not found or v_run.status <> 'paused' then raise exception 'This run cannot be resumed.' using errcode = '55000'; end if;
  update public.run_sessions set status = 'in_progress', active_started_at = v_now, updated_at = v_now
  where id = p_run_id returning * into v_run;
  return v_run;
end;
$$;

create or replace function public.discard_run(p_run_id uuid)
returns public.run_sessions language plpgsql security definer set search_path = pg_catalog, public, auth as $$
declare
  v_run public.run_sessions;
  v_now timestamptz := clock_timestamp();
begin
  if auth.uid() is null then raise exception 'Sign in before discarding a run.' using errcode = '28000'; end if;
  select * into v_run from public.run_sessions where id = p_run_id and user_id = auth.uid() for update;
  if not found or v_run.status not in ('in_progress', 'paused') then raise exception 'This run cannot be discarded.' using errcode = '55000'; end if;
  if v_run.status = 'in_progress' then
    v_run.active_duration_seconds := v_run.active_duration_seconds + greatest(0, floor(extract(epoch from (v_now - v_run.active_started_at)))::integer);
  end if;
  update public.run_sessions set status = 'discarded', ended_at = v_now, active_started_at = null, active_duration_seconds = v_run.active_duration_seconds, verification_status = 'failed', result_message = 'Run discarded by the user.', updated_at = v_now
  where id = p_run_id returning * into v_run;
  return v_run;
end;
$$;

create or replace function public.complete_run(p_run_id uuid, p_gps_samples jsonb, p_motion_summary jsonb)
returns public.run_sessions language plpgsql security definer set search_path = pg_catalog, public, auth, run_private as $$
declare
  v_run public.run_sessions;
  v_now timestamptz := clock_timestamp();
  v_active_seconds integer;
  v_distance double precision := 0;
  v_lat double precision;
  v_lon double precision;
  v_accuracy double precision;
  v_sample_ms bigint;
  v_prev_lat double precision;
  v_prev_lon double precision;
  v_prev_accuracy double precision;
  v_prev_ms bigint;
  v_segment double precision;
  v_sample jsonb;
  v_break boolean;
  v_accepted integer := 0;
  v_accuracy_sum double precision := 0;
  v_accuracy_max double precision := 0;
  v_accuracy_count integer := 0;
  v_motion jsonb := p_motion_summary;
  v_step_count integer;
  v_avg_cadence double precision;
  v_sensor_seconds double precision;
  v_accel_seconds double precision;
  v_gyro_seconds double precision;
  v_gyro_ratio double precision;
  v_cadence jsonb;
  v_window jsonb;
  v_valid_windows integer := 0;
  v_window_cadence double precision;
  v_window_ratio double precision;
  v_window_duration double precision;
  v_window_accel integer;
  v_window_gyro integer;
  v_window_steps integer;
  v_pass boolean := true;
  v_message text := 'Run passed browser-based GPS and run-like movement checks.';
  v_avg_accuracy double precision;
  v_window_step_sum integer := 0;
  v_cadence_sum double precision := 0;
  v_gyro_active_estimate double precision := 0;
  v_gyro_sample_sum integer := 0;
  v_server_cadence double precision;
  v_server_gyro_ratio double precision;
begin
  if auth.uid() is null then raise exception 'Sign in before submitting a run.' using errcode = '28000'; end if;
  select * into v_run from public.run_sessions where id = p_run_id and user_id = auth.uid() for update;
  if not found then raise exception 'Run session not found.' using errcode = 'P0002'; end if;
  if v_run.status in ('completed', 'rejected') then return v_run; end if;
  if v_run.status not in ('in_progress', 'paused') then raise exception 'Only an active run can be completed.' using errcode = '55000'; end if;
  if jsonb_typeof(p_gps_samples) is distinct from 'array' then
    raise exception 'GPS evidence must be a JSON array.' using errcode = '22023';
  end if;
  if jsonb_array_length(p_gps_samples) < 2 or jsonb_array_length(p_gps_samples) > 30000 then
    raise exception 'GPS evidence is missing or outside the accepted size.' using errcode = '22023';
  end if;
  if pg_column_size(p_gps_samples) > 4194304 or pg_column_size(p_motion_summary) > 65536 then
    raise exception 'Run evidence is larger than the accepted limit.' using errcode = '22023';
  end if;
  if jsonb_typeof(v_motion) is distinct from 'object' or v_motion->>'detector_version' is distinct from 'movement-v1' then
    raise exception 'Motion evidence is missing or uses an unsupported detector.' using errcode = '22023';
  end if;

  v_active_seconds := v_run.active_duration_seconds + case when v_run.status = 'in_progress' then greatest(0, floor(extract(epoch from (v_now - v_run.active_started_at)))::integer) else 0 end;

  for v_sample in select value from jsonb_array_elements(p_gps_samples) loop
    begin
      v_lat := (v_sample->>'latitude')::double precision;
      v_lon := (v_sample->>'longitude')::double precision;
      v_accuracy := (v_sample->>'accuracy_m')::double precision;
      v_sample_ms := (v_sample->>'timestamp_ms')::bigint;
      v_break := coalesce((v_sample->>'break_before')::boolean, false);
    exception when others then
      raise exception 'GPS evidence contains an invalid sample.' using errcode = '22023';
    end;
    if v_lat is null or v_lon is null or v_accuracy is null or v_sample_ms is null or v_lat not between -90 and 90 or v_lon not between -180 and 180 or v_accuracy <= 0 or v_accuracy > 100 then
      raise exception 'GPS evidence contains coordinates or accuracy outside accepted ranges.' using errcode = '22023';
    end if;
    if to_timestamp(v_sample_ms / 1000.0) < v_run.started_at - interval '10 seconds' or to_timestamp(v_sample_ms / 1000.0) > v_now + interval '5 seconds' then
      raise exception 'A GPS sample falls outside the run time window.' using errcode = '22023';
    end if;
    if v_prev_ms is not null and v_sample_ms <= v_prev_ms then raise exception 'GPS sample timestamps must be strictly ordered.' using errcode = '22023'; end if;
    v_prev_ms := v_sample_ms;

    if v_accuracy > 35 then
      v_prev_lat := null;
      v_prev_lon := null;
      v_prev_accuracy := null;
      continue;
    end if;

    v_accepted := v_accepted + 1;
    v_accuracy_sum := v_accuracy_sum + v_accuracy;
    v_accuracy_max := greatest(v_accuracy_max, v_accuracy);
    v_accuracy_count := v_accuracy_count + 1;

    if v_prev_lat is null or v_break then
      v_prev_lat := v_lat;
      v_prev_lon := v_lon;
      v_prev_accuracy := v_accuracy;
      v_prev_ms := v_sample_ms;
      continue;
    end if;

    if v_sample_ms - v_prev_ms > 15000 then
      v_prev_lat := v_lat;
      v_prev_lon := v_lon;
      v_prev_accuracy := v_accuracy;
      v_prev_ms := v_sample_ms;
      continue;
    end if;
    v_segment := run_private.haversine_meters(v_prev_lat, v_prev_lon, v_lat, v_lon);
    if v_segment / ((v_sample_ms - v_prev_ms) / 1000.0) > 8 then
      v_prev_lat := v_lat;
      v_prev_lon := v_lon;
      v_prev_accuracy := v_accuracy;
      v_prev_ms := v_sample_ms;
      continue;
    end if;
    if v_segment >= 3 then v_distance := v_distance + v_segment; end if;
    v_prev_lat := v_lat;
    v_prev_lon := v_lon;
    v_prev_accuracy := v_accuracy;
    v_prev_ms := v_sample_ms;
  end loop;

  v_motion := jsonb_set(v_motion, '{server_gps_sample_count}', to_jsonb(v_accepted), true);
  if v_distance < 1609.344 then v_pass := false; v_message := 'The accepted GPS route is shorter than one mile.'; end if;
  if v_active_seconds < 180 or v_active_seconds > 5400 then v_pass := false; v_message := 'The active run time is outside the accepted range.'; end if;
  if v_active_seconds > 0 and v_distance / v_active_seconds > 8 then v_pass := false; v_message := 'The route speed is outside the accepted range.'; end if;
  if v_active_seconds > 0 and v_distance / v_active_seconds < 0.5 then v_pass := false; v_message := 'The route speed is outside the accepted range.'; end if;

  begin
    v_step_count := (v_motion->>'step_count')::integer;
    v_avg_cadence := (v_motion->>'average_cadence_spm')::double precision;
    v_sensor_seconds := (v_motion->>'sensor_active_duration_seconds')::double precision;
    v_accel_seconds := (v_motion->>'accelerometer_active_seconds')::double precision;
    v_gyro_seconds := (v_motion->>'gyroscope_active_seconds')::double precision;
    v_gyro_ratio := (v_motion->>'gyroscope_activity_ratio')::double precision;
    v_cadence := v_motion->'cadence_windows';
  exception when others then
    v_pass := false;
    v_message := 'Motion summary is incomplete.';
  end;
  if v_step_count is null or v_step_count < 80 or v_step_count > 30000 or v_sensor_seconds is null or v_sensor_seconds < 120 or v_accel_seconds is null or v_accel_seconds < 120 or v_gyro_seconds is null or v_gyro_seconds < 120 or v_gyro_ratio is null or v_gyro_ratio < 0.02 or v_avg_cadence is null or v_avg_cadence not between 40 and 250 or jsonb_typeof(v_cadence) is distinct from 'array' then
    v_pass := false;
    v_message := 'The required accelerometer and gyroscope run-like movement signals were not sustained.';
  elsif jsonb_array_length(v_cadence) > 300 then
    v_pass := false;
    v_message := 'The motion summary contains too many sensor windows.';
  else
    for v_window in select value from jsonb_array_elements(v_cadence) loop
      begin
        v_window_duration := (v_window->>'duration_seconds')::double precision;
        v_window_cadence := (v_window->>'cadence_spm')::double precision;
        v_window_accel := (v_window->>'accelerometer_samples')::integer;
        v_window_gyro := (v_window->>'gyroscope_samples')::integer;
        v_window_ratio := (v_window->>'gyroscope_activity_ratio')::double precision;
        v_window_steps := (v_window->>'step_count')::integer;
      exception when others then
        v_valid_windows := -1;
        exit;
      end;
      if v_window_duration is null or v_window_duration <= 0 or v_window_duration > 31 or v_window_steps is null or v_window_steps < 0 or v_window_accel is null or v_window_accel < 0 or v_window_accel > 10000 or v_window_gyro is null or v_window_gyro < 0 or v_window_gyro > 10000 or v_window_ratio is null or v_window_ratio < 0 or v_window_ratio > 1 then
        v_valid_windows := -1;
        exit;
      end if;
      v_window_step_sum := v_window_step_sum + v_window_steps;
      v_gyro_active_estimate := v_gyro_active_estimate + v_window_ratio * v_window_gyro;
      v_gyro_sample_sum := v_gyro_sample_sum + v_window_gyro;
      if v_window_duration between 20 and 31 and v_window_cadence between 40 and 250 and v_window_accel >= 50 and v_window_gyro >= 50 and v_window_ratio >= 0.02 then
        if abs(v_window_cadence - v_window_steps / v_window_duration * 60) > 5 then
          v_valid_windows := -1;
          exit;
        end if;
        v_valid_windows := v_valid_windows + 1;
        v_cadence_sum := v_cadence_sum + v_window_cadence;
      end if;
    end loop;
    if v_valid_windows < 3 or abs(v_window_step_sum - v_step_count) > 2 or v_gyro_sample_sum = 0 then
      v_pass := false;
      v_message := 'The movement signal did not remain usable across enough run windows.';
    else
      v_server_cadence := v_cadence_sum / v_valid_windows;
      v_server_gyro_ratio := v_gyro_active_estimate / v_gyro_sample_sum;
      if abs(v_server_cadence - v_avg_cadence) > 30 or abs(v_server_gyro_ratio - v_gyro_ratio) > 0.1 then
        v_pass := false;
        v_message := 'The motion summary values did not match the reported sensor windows.';
      else
        v_avg_cadence := v_server_cadence;
        v_gyro_ratio := v_server_gyro_ratio;
        v_motion := jsonb_set(v_motion, '{average_cadence_spm}', to_jsonb(round(v_server_cadence::numeric, 1)), true);
        v_motion := jsonb_set(v_motion, '{gyroscope_activity_ratio}', to_jsonb(round(v_server_gyro_ratio::numeric, 3)), true);
      end if;
    end if;
  end if;

  if v_accuracy_count > 0 then v_avg_accuracy := v_accuracy_sum / v_accuracy_count; end if;
  if v_pass then
    update public.run_sessions set status = 'completed', ended_at = v_now, active_started_at = null, active_duration_seconds = v_active_seconds, distance_meters = v_distance, step_count = v_step_count, average_cadence_spm = v_avg_cadence, gps_accuracy_summary = jsonb_build_object('accepted_fixes', v_accepted, 'mean_m', round(v_avg_accuracy::numeric, 1), 'max_m', round(v_accuracy_max::numeric, 1)), motion_summary = v_motion, verification_status = 'passed', verifier_version = 'run-v1', result_message = v_message, updated_at = v_now where id = p_run_id returning * into v_run;
  else
    update public.run_sessions set status = 'rejected', ended_at = v_now, active_started_at = null, active_duration_seconds = v_active_seconds, distance_meters = v_distance, step_count = coalesce(v_step_count, 0), average_cadence_spm = v_avg_cadence, gps_accuracy_summary = jsonb_build_object('accepted_fixes', v_accepted, 'mean_m', case when v_avg_accuracy is null then null else round(v_avg_accuracy::numeric, 1) end, 'max_m', case when v_accuracy_count = 0 then null else round(v_accuracy_max::numeric, 1) end), motion_summary = v_motion, verification_status = 'failed', verifier_version = 'run-v1', result_message = v_message, updated_at = v_now where id = p_run_id returning * into v_run;
  end if;
  return v_run;
end;
$$;

revoke all on function public.start_run() from public, anon;
revoke all on function public.pause_run(uuid) from public, anon;
revoke all on function public.resume_run(uuid) from public, anon;
revoke all on function public.discard_run(uuid) from public, anon;
revoke all on function public.complete_run(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.start_run() to authenticated;
grant execute on function public.pause_run(uuid) to authenticated;
grant execute on function public.resume_run(uuid) to authenticated;
grant execute on function public.discard_run(uuid) to authenticated;
grant execute on function public.complete_run(uuid, jsonb, jsonb) to authenticated;
