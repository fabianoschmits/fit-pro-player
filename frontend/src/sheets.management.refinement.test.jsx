// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
import {DEF,useStore} from './store/useStore.js'
import {useUI} from './store/useUI.js'
import {MeasurementCorrection} from './views/BodyProgress.jsx'
import {EXIDX} from './lib/exercises.js'
import {addToRoutineSheet,deleteCustomEx,importFromApp} from './sheets.jsx'
vi.mock('./components/Media.jsx',()=>({default:()=>null,Thumb:()=>null}))
let root,host
const mount=()=>{const sheet=useUI.getState().sheets.at(-1);act(()=>root.render(sheet.render(()=>useUI.getState().closeSheet(sheet.id),{id:sheet.id})))}
beforeEach(async()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;await useStore.getState().activateLocalScope(null);useStore.setState({ready:true,S:{...structuredClone(DEF),routines:[{id:'personal',name:'Personal',ex:[]},{id:'assigned',name:'Assigned',assigned:true,ex:[]}]}});useUI.setState({sheets:[],toastMsg:''});host=document.createElement('div');root=createRoot(host)})
afterEach(()=>{act(()=>root.unmount());vi.restoreAllMocks()})
it('rechecks a personal destination that became assigned while configuring',async()=>{
 addToRoutineSheet(EXIDX['0025']);mount();expect(host.textContent).not.toContain('Assigned')
 act(()=>host.querySelector('.item').click());mount()
 act(()=>useStore.getState().update(state=>{state.routines[0].assigned=true}))
 await act(async()=>host.querySelector('button.primary').click())
 expect(useStore.getState().S.routines[0].ex).toHaveLength(0)
 expect(useUI.getState().sheets).toHaveLength(1)
})
it('adds to an authorized personal routine and never offers official deletion',async()=>{
 addToRoutineSheet(EXIDX['0025']);mount();act(()=>host.querySelector('.item').click());mount()
 await act(async()=>host.querySelector('button.primary').click())
 expect(useStore.getState().S.routines[0].ex).toHaveLength(1)
 const count=useUI.getState().sheets.length;deleteCustomEx(EXIDX['0025']);expect(useUI.getState().sheets).toHaveLength(count)
})

it('retains an import preview after failed persistence and retries without duplicating the workout',async()=>{
 const fail=vi.spyOn(localStorage,'setItem').mockImplementation(()=>{throw new Error('quota')})
 let reader
 vi.stubGlobal('FileReader',class {constructor(){reader=this}readAsText(){this.result='Date,Exercise,Weight,Reps\n2026-08-08,Bench Press,80,5';this.onload()}})
 importFromApp({});expect(reader).toBeDefined();mount()
 await act(async()=>host.querySelector('button.primary').click())
 expect(useStore.getState().S.workouts).toHaveLength(1);expect(useUI.getState().sheets).toHaveLength(1);expect(useUI.getState().toastMsg).toBe('')
 const id=useStore.getState().S.workouts[0].id;fail.mockRestore()
 await act(async()=>host.querySelector('button.primary').click())
 expect(useStore.getState().S.workouts.map(workout=>workout.id)).toEqual([id]);expect(useUI.getState().sheets).toHaveLength(0)
 vi.unstubAllGlobals()
})

it('corrects an old body measurement on its original date and retries the same write',async()=>{
 act(()=>useStore.getState().update(state=>{state.bodyMeasurements=[{date:'2026-08-08',values:{chest:100,abdomen:90}},{date:'2026-09-09',values:{chest:102}}]}))
 const close=vi.fn(),fail=vi.spyOn(localStorage,'setItem').mockImplementation(()=>{throw new Error('quota')})
 act(()=>root.render(<MeasurementCorrection point={{date:'2026-08-08',value:100}} partId="chest" close={close}/>))
 const input=host.querySelector('input')
 act(()=>{Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(input,'99');input.dispatchEvent(new Event('input',{bubbles:true}))})
 await act(async()=>host.querySelector('button').click())
 expect(close).not.toHaveBeenCalled();expect(useStore.getState().S.bodyMeasurements).toHaveLength(2)
 expect(useStore.getState().S.bodyMeasurements.find(point=>point.date==='2026-08-08').values).toEqual({chest:99,abdomen:90})
 fail.mockRestore();await act(async()=>host.querySelector('button').click())
 expect(close).toHaveBeenCalledTimes(1);expect(useStore.getState().S.bodyMeasurements).toHaveLength(2)
})
