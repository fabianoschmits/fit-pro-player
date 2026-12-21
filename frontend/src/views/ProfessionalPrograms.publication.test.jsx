// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter,Routes,Route} from 'react-router-dom'
import {beforeEach,afterEach,it,expect,vi} from 'vitest'
const mocks=vi.hoisted(()=>({editor:null,repo:{program:vi.fn(),versions:vi.fn(),updateProgramMetadata:vi.fn(),publishProgramDraft:vi.fn()}}))
vi.mock('../components/ProfessionalProgramEditor.jsx',()=>({default:props=>{mocks.editor=props;return <div/>}}))
vi.mock('../lib/professional-workflow.js',()=>({createProfessionalWorkflowRepository:()=>mocks.repo,programMuscleRoutine:()=>({ex:[]})}))
import ProfessionalPrograms from './ProfessionalPrograms.jsx'
import {useStore,DEF} from '../store/useStore.js'
import {useUI} from '../store/useUI.js'
import {connectActiveSessionWriter} from '../lib/active-session-writer.js'
import {storageKeyForScope} from '../lib/local-state-scope.js'
let writer
let root,container,current,versions
const plan={monday:[{exerciseId:'0025',sets:3,reps:8,load:0}]},titles={monday:'A'},metadata={title:'Updated',description:'Description',objective:'Strength'}
const intended=()=>({id:'v2',weekly_plan:structuredClone(plan),workout_titles:structuredClone(titles)})
beforeEach(async()=>{
 vi.useFakeTimers();vi.resetAllMocks();useStore.setState({S:structuredClone(DEF)});globalThis.IS_REACT_ACT_ENVIRONMENT=true
 localStorage.clear()
 await act(async()=>useStore.getState().activateLocalScope('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'))
 // Mounting this view alone does not mount the app shell that grants writer authority.
 writer=connectActiveSessionWriter({scope:storageKeyForScope(useStore.getState().getActiveLocalScope()),native:true,changed:()=>{}})
 useUI.setState({sessionReadOnly:false})
 current={id:'p',title:'Original',description:'',objective:'Strength',archived:false};versions=[{id:'v1',weekly_plan:{},workout_titles:{}}]
 mocks.repo.program.mockImplementation(async()=>structuredClone(current));mocks.repo.versions.mockImplementation(async()=>structuredClone(versions))
 mocks.repo.updateProgramMetadata.mockImplementation(async value=>{current={...current,...value};return current})
 mocks.repo.publishProgramDraft.mockImplementation(async()=>{const published=intended();versions.unshift(published);return published})
 container=document.createElement('div');root=createRoot(container)
})
afterEach(async()=>{writer?.dispose();writer=null;await act(async()=>root.unmount());await act(async()=>useStore.getState().activateLocalScope(null));vi.useRealTimers()})
const render=async()=>{await act(async()=>root.render(<MemoryRouter initialEntries={['/professional/templates/p/edit']}><Routes><Route path="/professional/templates/:programId/edit" element={<ProfessionalPrograms/>}/></Routes></MemoryRouter>));await act(async()=>vi.advanceTimersByTimeAsync(200))}
const publish=()=>mocks.editor.onPublish(plan,metadata,titles)
it.each(['read-only','lock-follower','lost-after-read','lost-after-metadata'])('final release blocks publication when authority is %s',async mode=>{
 await render()
 if(mode==='read-only')useUI.setState({sessionReadOnly:true})
 if(mode==='lock-follower'){
  writer.dispose()
  writer=connectActiveSessionWriter({scope:storageKeyForScope(useStore.getState().getActiveLocalScope()),locks:{request:async(_name,_options,callback)=>callback(null)},changed:()=>{}})
  await Promise.resolve()
 }
 if(mode==='lost-after-read')mocks.repo.program.mockImplementationOnce(async()=>{useUI.setState({sessionReadOnly:true});return current})
 if(mode==='lost-after-metadata')mocks.repo.updateProgramMetadata.mockImplementationOnce(async value=>{useUI.setState({sessionReadOnly:true});return {...current,...value}})
 await expect(publish()).rejects.toMatchObject({code:'revision-conflict'})
 expect(mocks.repo.publishProgramDraft).not.toHaveBeenCalled()
 if(mode!=='lost-after-metadata')expect(mocks.repo.updateProgramMetadata).not.toHaveBeenCalled()
})
it.each(['title','description','legacy'])('final release preserves external metadata after reload (%s)',async field=>{
 const baseMetadata={title:'Original',description:'',objective:'Strength'}
 useStore.setState({S:{...structuredClone(DEF),professionalProgramDrafts:{'model:p:v1':{title:metadata.title,description:metadata.description,workspace:{routines:[],week:{}},...(field==='legacy'?{}:{baseMetadata})}}}})
 if(field!=='legacy')current={...current,[field]:'External change'}
 await render()
 await expect(publish()).rejects.toMatchObject({code:'revision-conflict'})
 expect(mocks.repo.updateProgramMetadata).not.toHaveBeenCalled()
 expect(mocks.repo.publishProgramDraft).not.toHaveBeenCalled()
 expect(useStore.getState().S.professionalProgramDrafts['model:p:v1']).toBeDefined()
})
it('publication safety confirms an ambiguous committed version before retry without duplicating it',async()=>{
 await render()
 mocks.repo.publishProgramDraft.mockImplementationOnce(async()=>{versions.unshift(intended());throw new Error('timeout')})
 await expect(publish()).rejects.toThrow('timeout')
 await expect(publish()).resolves.toBe('p')
 expect(mocks.repo.publishProgramDraft).toHaveBeenCalledTimes(1)
 expect(mocks.repo.updateProgramMetadata).toHaveBeenCalledTimes(1)
 expect(mocks.repo.versions.mock.calls.length).toBeGreaterThanOrEqual(3)
})
it('publication safety preserves a newer version instead of overwriting it on retry',async()=>{
 await render()
 mocks.repo.publishProgramDraft.mockRejectedValueOnce(new Error('timeout'))
 await expect(publish()).rejects.toThrow('timeout')
 versions.unshift({...intended(),id:'v3',workout_titles:{monday:'Newer author title'}})
 await expect(publish()).rejects.toMatchObject({code:'revision-conflict'})
 expect(mocks.repo.publishProgramDraft).toHaveBeenCalledTimes(1)
 expect(mocks.repo.updateProgramMetadata).toHaveBeenCalledTimes(1)
})
it('publication safety recovers a metadata-only ambiguous commit before publishing once',async()=>{
 await render()
 mocks.repo.updateProgramMetadata.mockImplementationOnce(async value=>{current={...current,...value};throw new Error('timeout')})
 await expect(publish()).rejects.toThrow('timeout')
 await expect(publish()).resolves.toBe('p')
 expect(mocks.repo.publishProgramDraft).toHaveBeenCalledTimes(1)
 expect(mocks.repo.updateProgramMetadata).toHaveBeenCalledTimes(1)
})
it('publication safety does not accept matching prescription when newer metadata differs',async()=>{
 await render()
 versions.unshift(intended());current={...current,...metadata,description:'Newer description'}
 await expect(publish()).rejects.toMatchObject({code:'revision-conflict'})
 expect(mocks.repo.publishProgramDraft).not.toHaveBeenCalled()
 expect(mocks.repo.updateProgramMetadata).not.toHaveBeenCalled()
})

it('publication safety recovers the latest older-version draft after reload without overwriting a newer version',async()=>{
 useStore.setState({S:{...structuredClone(DEF),professionalProgramDrafts:{
  'model:p:v0':{title:'Old draft',workspace:{routines:[],week:{}},updatedAt:'2026-12-10T00:00:00Z'},
  'model:p:v1':{title:'Latest draft',workspace:{routines:[],week:{}},updatedAt:'2026-12-12T00:00:00Z'}
 }}})
 versions=[{id:'v3',weekly_plan:{},workout_titles:{}}]
 await render()
 expect(mocks.editor.draftKey).toBe('model:p:v1')
 expect(mocks.editor.publicationWarning).toBeTruthy()
 await expect(publish()).rejects.toMatchObject({code:'revision-conflict'})
 expect(mocks.repo.updateProgramMetadata).not.toHaveBeenCalled()
 expect(mocks.repo.publishProgramDraft).not.toHaveBeenCalled()
 expect(useStore.getState().S.professionalProgramDrafts['model:p:v1']).toBeDefined()
})
it('publication safety confirms a committed payload after reload with its older recovered draft',async()=>{
 useStore.setState({S:{...structuredClone(DEF),professionalProgramDrafts:{'model:p:v1':{title:'Latest draft',workspace:{routines:[],week:{}}}}}})
 versions=[intended()];current={...current,...metadata}
 await render()
 await expect(publish()).resolves.toBe('p')
 expect(mocks.repo.updateProgramMetadata).not.toHaveBeenCalled()
 expect(mocks.repo.publishProgramDraft).not.toHaveBeenCalled()
})
it('publication safety stops if another version appears during the metadata write',async()=>{
 await render()
 mocks.repo.updateProgramMetadata.mockImplementationOnce(async value=>{current={...current,...value};versions.unshift({...intended(),id:'other',weekly_plan:{friday:plan.monday}})})
 await expect(publish()).rejects.toMatchObject({code:'revision-conflict'})
 expect(mocks.repo.publishProgramDraft).not.toHaveBeenCalled()
})

it('publication safety stops after an account switch during its initial refetch',async()=>{
 await render()
 mocks.repo.program.mockImplementationOnce(async()=>{await useStore.getState().activateLocalScope('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee');return current})
 await expect(publish()).rejects.toMatchObject({code:'revision-conflict'})
 expect(mocks.repo.updateProgramMetadata).not.toHaveBeenCalled()
 expect(mocks.repo.publishProgramDraft).not.toHaveBeenCalled()
})
it('publication safety stops after an account switch during metadata persistence',async()=>{
 await render()
 mocks.repo.updateProgramMetadata.mockImplementationOnce(async value=>{await useStore.getState().activateLocalScope('ffffffff-ffff-4fff-8fff-ffffffffffff');return {...current,...value}})
 await expect(publish()).rejects.toMatchObject({code:'revision-conflict'})
 expect(mocks.repo.publishProgramDraft).not.toHaveBeenCalled()
})
