// Device-local phase record. Never part of a workout DTO or a remote preference.
export const timerRemaining = (timer, now = Date.now()) => Math.max(0, Math.ceil((timer.endsAt - now) / 1000))
export function validTimerContext(timer, context) {
  const active = context?.active
  if (!timer || timer.version !== 1 || !['rest', 'timed_set', 'work_rest'].includes(timer.kind) || !Number.isSafeInteger(timer.revision) || timer.revision < 1 || !active || active.end || ['completed', 'discarded'].includes(active.status)) return false
  if (timer.scopeKey !== context.scopeKey || timer.deviceId !== context.deviceId || timer.sessionId !== active.id || timer.sessionStart !== active.start) return false
  if (timer.entriesKey && timer.entriesKey !== JSON.stringify(active.entries?.map(entry => [entry.id, entry.sets?.length]))) return false
  if (timer.entryIdx != null) {
    const entry = active.entries?.[timer.entryIdx]
    if (!entry || entry.id !== timer.exerciseId || !entry.sets?.[timer.setIdx]) return false
    if (timer.entryId && timer.entryId !== entry.entryId) return false
    if (timer.setId && timer.setId !== entry.sets[timer.setIdx].id) return false
  }
  return Number.isFinite(timer.endsAt) && Number.isFinite(timer.startedAt) && timer.totalSeconds > 0 && timer.totalSeconds <= 86400 && timer.endsAt > timer.startedAt
}

export function createLiveTimerController({ context, read, peek = read, commit, now = Date.now, id = () => crypto.randomUUID(), effect = _event => {}, lock = fn => fn(), monotonic = null }) {
  let queue = Promise.resolve(), anchor = null
  const clockChanged = timer => {
    if (!monotonic) return false
    if (!anchor || anchor.timerId !== timer.timerId) { anchor = { timerId: timer.timerId, wall: now(), mono: monotonic() }; return false }
    return Math.abs(now() - anchor.wall - (monotonic() - anchor.mono)) > 5000
  }
  const run = fn => {
    const expected = context()
    const result = queue.catch(() => {}).then(() => lock(() => {
      const actual = context()
      if (expected.scopeKey !== actual.scopeKey || expected.deviceId !== actual.deviceId || expected.active?.id !== actual.active?.id || expected.active?.start !== actual.active?.start) return null
      return fn()
    }))
    queue = result
    return result
  }
  const current = token => {
    const timer = read()
    return validTimerContext(timer, context()) && (!token || (token.timerId === timer.timerId && token.revision === timer.revision)) ? timer : null
  }
  const elapsed = timer => Math.max(0, Math.min(timer.totalSeconds * 1000, now() - timer.startedAt))
  const save = async (timer, ms, event) => {
    if (!validTimerContext(timer, context()) || await commit(timer, ms) === false) return null
    if (!validTimerContext(timer, context())) return null
    if (timer.phase === 'running') clockChanged(timer)
    if (event) await effect({ ...event, timer })
    return timer
  }
  const finish = async (reason, token, recovered = false) => {
    const timer = current(token)
    if (!timer || !['running', 'confirmation'].includes(timer.phase)) return timer
    const work = timer.kind === 'timed_set'
    if (clockChanged(timer)) return save({ ...timer, phase: work ? 'confirmation' : 'cancelled', revision: timer.revision + 1 }, 0, { type: 'recover' })
    if (work && timer.phase === 'confirmation') return timer
    const complete = reason === 'complete'
    const seconds = work && complete ? timer.totalSeconds : 0
    return save({ ...timer, revision: timer.revision + 1, phase: work && complete ? 'done' : 'finished', accountedSeconds: seconds }, work ? seconds * 1000 : elapsed(timer),
      { type: work && complete ? 'work-complete' : complete ? 'complete' : 'skip', seconds, recovered })
  }
  return {
    start: (kind, seconds, descriptor = {}) => run(async () => {
      if (!context()?.active || !Number.isFinite(seconds) || seconds <= 0) return null
      const old = current(), c = context(), entry = c.active.entries?.[descriptor.entryIdx]
      const totalSeconds = Math.min(86400, Math.max(1, Math.round(seconds)))
      return save({ version: 1, timerId: id(), sessionId: c.active.id, sessionStart: c.active.start, scopeKey: c.scopeKey, deviceId: c.deviceId,
        kind, phase: 'running', startedAt: now(), endsAt: now() + totalSeconds * 1000, totalSeconds, revision: 1,
        ...descriptor, entriesKey: JSON.stringify(c.active.entries?.map(item => [item.id, item.sets?.length])), exerciseId: entry?.id, entryId: entry?.entryId, setId: entry?.sets?.[descriptor.setIdx]?.id },
      old?.phase === 'running' && old.kind !== 'timed_set' ? elapsed(old) : 0, { type: 'start' })
    }),
    adjust: (seconds, token) => run(async () => {
      const timer = current(token)
      if (!timer || timer.phase !== 'running' || timer.kind === 'timed_set' || !Number.isFinite(seconds)) return timer
      if (clockChanged(timer)) return save({ ...timer, phase: 'cancelled', revision: timer.revision + 1 }, 0, { type: 'recover' })
      seconds = Math.min(seconds, 86400 - timer.totalSeconds)
      if (timerRemaining(timer, now()) + seconds <= 0) return finish('skip', token)
      return save({ ...timer, endsAt: timer.endsAt + seconds * 1000, totalSeconds: Math.max(1, timer.totalSeconds + seconds), revision: timer.revision + 1 }, 0, { type: 'adjust' })
    }),
    pulse: () => {
      const visible = peek()
      // A normal render tick reads only the small in-memory phase. Storage/locks are
      // needed at phase boundaries, never to parse the entire history every second.
      if (!validTimerContext(visible, context()) || visible.phase !== 'running' || !clockChanged(visible) && timerRemaining(visible, now())) return Promise.resolve(visible)
      return run(async () => {
        const timer = current()
        if (!timer || timer.phase !== 'running') return timer
        if (clockChanged(timer)) return save({ ...timer, phase: timer.kind === 'timed_set' ? 'confirmation' : 'cancelled', revision: timer.revision + 1 }, 0, { type: 'recover' })
        return timerRemaining(timer, now()) ? timer : finish('complete')
      })
    },
    finish: (reason = 'skip', token) => run(() => finish(reason, token)),
    confirm: (seconds, token) => run(async () => {
      const timer = current(token)
      if (!timer || !['running', 'confirmation'].includes(timer.phase) || timer.kind !== 'timed_set' || !Number.isFinite(seconds) || seconds <= 0) return timer
      const confirmed = Math.max(1, Math.min(timer.totalSeconds, Math.round(seconds)))
      return save({ ...timer, phase: 'done', accountedSeconds: confirmed, revision: timer.revision + 1 }, (confirmed - (timer.accountedSeconds || 0)) * 1000, { type: 'work-complete', seconds: confirmed, confirmed: true })
    }),
    cancel: token => run(async () => {
      const timer = current(token)
      if (!timer || ['cancelled', 'finished'].includes(timer.phase)) return timer
      return save({ ...timer, phase: 'cancelled', revision: timer.revision + 1 }, timer.phase === 'running' && timer.kind !== 'timed_set' && !clockChanged(timer) ? elapsed(timer) : 0, { type: 'cancel' })
    }),
    recover: () => run(async () => {
      const timer = current()
      if (!timer) return timer
      if (timer.kind === 'timed_set' && timer.phase === 'done' && !context().active.entries?.[timer.entryIdx]?.sets?.[timer.setIdx]?.done) return save({ ...timer, phase: 'confirmation', revision: timer.revision + 1 }, 0, { type: 'recover' })
      if (timer.phase !== 'running') return timer
      if (timer.kind === 'timed_set') return save({ ...timer, phase: 'confirmation', revision: timer.revision + 1 }, 0, { type: 'recover' })
      if (now() < timer.startedAt - 5000 || clockChanged(timer)) return save({ ...timer, phase: 'cancelled', revision: timer.revision + 1 }, 0, { type: 'cancel' })
      if (!timerRemaining(timer, now())) return finish('complete', null, true)
      return timer
    }),
  }
}
