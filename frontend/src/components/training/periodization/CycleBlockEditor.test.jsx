// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import Editor from './CycleBlockEditor.jsx'
let props
vi.mock('../../../views/RoutineEdit.jsx',()=>({RoutineEditor:value=>{props=value;return <div/>}}))
vi.mock('../../../lib/i18n.js',()=>({t:value=>value,dateLocale:()=> 'en'}))
it('edits a detached block prescription and refuses a protected block',()=>{
 globalThis.IS_REACT_ACT_ENVIRONMENT=true
 const host=document.createElement('div'),root=createRoot(host),updateBlock=vi.fn()
 const S={routines:[{id:'global',name:'Original'}]},row={id:'b',plan:{routines:[{id:'copy',name:'Frozen',ex:[]}],week:{1:'copy'}}}
 const render=editable=>act(()=>root.render(<Editor row={row} S={S} routineId="copy" editable={()=>editable} updateBlock={updateBlock}/>))
 render(true)
 props.onUpdate(state=>{state.routines[0].name='Changed'})
 expect(updateBlock).toHaveBeenCalledWith('b',{plan:{...row.plan,routines:[{id:'copy',name:'Changed',ex:[],assigned:false}],week:{1:'copy'}}})
 expect(S.routines[0].name).toBe('Original');expect(row.plan.routines[0].name).toBe('Frozen')
 updateBlock.mockClear();render(false);props.onUpdate(state=>{state.routines=[]})
 expect(updateBlock).not.toHaveBeenCalled();expect(props.readOnly).toBe(true)
 act(()=>root.unmount())
})
