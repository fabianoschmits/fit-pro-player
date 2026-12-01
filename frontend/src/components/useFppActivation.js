// Presentation never delays native submission, links, or writes.
/** @param {{onActivate?:Function,disabled?:boolean,intent?:string,activation?:string}} options */
export function useFppActivation({ onActivate, disabled = false }) {
  const run = event => {
    if (disabled) { event.preventDefault(); return }
    if (event.defaultPrevented) return
    return onActivate?.(event, false)
  }
  return { pressed: false, run }
}
