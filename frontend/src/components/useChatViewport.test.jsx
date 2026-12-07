// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import useChatViewport from './useChatViewport.js'
it('tracks keyboard viewport changes and removes listeners on unmount',()=>{
 globalThis.IS_REACT_ACT_ENVIRONMENT=true
 const viewport=new EventTarget();viewport.height=700;viewport.offsetTop=0
 Object.defineProperty(window,'visualViewport',{value:viewport,configurable:true})
 const remove=vi.spyOn(viewport,'removeEventListener'),host=document.createElement('div'),root=createRoot(host)
 function Chat(){const ref=useChatViewport();return <div ref={ref}/>}
 act(()=>root.render(<Chat/>));expect(host.firstChild.style.getPropertyValue('--chat-viewport-height')).toBe('700px')
 act(()=>{viewport.height=380;viewport.offsetTop=12;viewport.dispatchEvent(new Event('resize'))})
 expect(host.firstChild.style.getPropertyValue('--chat-viewport-height')).toBe('380px');expect(host.firstChild.style.getPropertyValue('--chat-viewport-top')).toBe('12px')
 act(()=>root.unmount());expect(remove).toHaveBeenCalledTimes(2)
 Object.defineProperty(window,'visualViewport',{value:undefined,configurable:true})
})
