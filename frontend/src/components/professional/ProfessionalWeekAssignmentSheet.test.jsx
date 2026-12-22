// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, it, expect, vi } from 'vitest'
import ProfessionalWeekAssignmentSheet from './ProfessionalWeekAssignmentSheet.jsx'
let root,host
beforeEach(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;host=document.createElement('div');root=createRoot(host)})
afterEach(async()=>{await act(async()=>root.unmount())})
it('identifies the current routine and assigns a different routine only after selection',async()=>{
 const assign=vi.fn(),close=vi.fn(),state={routines:[{id:'a',name:'Rotina atual',ex:[{}]},{id:'b',name:'Rotina alternativa',ex:[{},{}]}],week:{1:'a'}}
 await act(async()=>root.render(<ProfessionalWeekAssignmentSheet day={1} state={state} onAssign={assign} onClose={close}/>))
 expect(host.querySelector('h2').textContent).toBe('Segunda-feira')
 const options=host.querySelectorAll('.fpp-choice-row')
 expect(options[1].getAttribute('aria-pressed')).toBe('true')
 expect(options[2].getAttribute('aria-pressed')).toBe('false')
 expect(options[2].textContent).toContain('2 exercícios')
 expect(assign).not.toHaveBeenCalled()
 await act(async()=>options[2].click());expect(assign).toHaveBeenCalledWith('b');expect(close).toHaveBeenCalledTimes(1)
})
