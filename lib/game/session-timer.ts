export type SessionClockStatus = 'ready' | 'running' | 'paused' | 'finished';
export type SessionClock = { status: SessionClockStatus; remainingSeconds: number; elapsedActiveSeconds: number };

export const MAX_GAMEPLAY_MINUTES = 20;

export function clampGameplayMinutes(minutes: number) {
  return Math.min(MAX_GAMEPLAY_MINUTES, Math.max(1, Math.floor(minutes)));
}

export function createSessionClock(minutes: number): SessionClock {
  return { status: 'ready', remainingSeconds: clampGameplayMinutes(minutes) * 60, elapsedActiveSeconds: 0 };
}

export function startSessionClock(clock: SessionClock): SessionClock {
  return clock.status === 'ready' ? { ...clock, status: 'running' } : clock;
}

export function pauseSessionClock(clock: SessionClock): SessionClock {
  return clock.status === 'running' ? { ...clock, status: 'paused' } : clock;
}

export function resumeSessionClock(clock: SessionClock): SessionClock {
  return clock.status === 'paused' ? { ...clock, status: 'running' } : clock;
}

export function tickSessionClock(clock: SessionClock, seconds = 1): SessionClock {
  if (clock.status !== 'running') return clock;
  const tick = Math.max(0, Math.floor(seconds));
  const remainingSeconds = Math.max(0, clock.remainingSeconds - tick);
  return { ...clock, remainingSeconds, elapsedActiveSeconds: clock.elapsedActiveSeconds + tick, status: remainingSeconds === 0 ? 'finished' : 'running' };
}
