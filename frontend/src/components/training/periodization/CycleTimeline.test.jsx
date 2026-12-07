// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import Timeline from './CycleTimeline.jsx'
vi.mock('../../../lib/i18n.js',()=>({t:value=>value}))
it('uses one proportional scale and a singular final week',()=>{
 globalThis.IS_REACT_ACT_ENVIRONMENT=true
 const host=document.createElement('div'),root=createRoot(host)
 act(()=>root.render(<Timeline rows={[2,4,5,1].map((weeks,index)=>({id:String(index),name:String(index),weeks}))}/>))
 ;[...host.querySelectorAll('.cycle-timeline-track span')].forEach((node,index)=>expect(Number(node.style.flexGrow)).toBeCloseTo([2/12,4/12,5/12,1/12][index],5))
 expect(host.textContent).toContain('Week 12')
 expect(host.textContent).not.toContain('12–12')
 act(()=>root.unmount())
})
