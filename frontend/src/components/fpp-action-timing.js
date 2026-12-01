export const FPP_ACTIVATION_MS = 100
export const FPP_CONFIRM_MS = 160

export function fppActionInput(event) {
  if (event?.fppInput) return event.fppInput
  if (event?.type === 'submit') {
    const submitter = event.nativeEvent?.submitter || event.submitter
    return submitter?.dataset.input || 'keyboard'
  }
  if (event?.type === 'click') return event.detail > 0 ? 'pointer' : 'keyboard'
  return 'pointer'
}

export function shouldAnimateFppAction(event) {
  return fppActionInput(event) !== 'keyboard' && !(
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  )
}

// Compatibility for legacy callers: feedback never delays their continuation.
export function waitForFppConfirmation(_event, { signal = undefined } = {}) {
  return Promise.resolve(!signal?.aborted)
}
