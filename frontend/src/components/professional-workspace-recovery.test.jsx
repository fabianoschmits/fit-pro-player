// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,beforeEach,afterEach,vi} from 'vitest'
import {useFormDraft} from './useFormDraft.js'
import usePlanLibrary from './training/usePlanLibrary.js'
import {useStore} from '../store/useStore.js'
vi.mock('./useRelationshipRefresh.js',()=>({default:()=>{}}))
let root,host,form,library
beforeEach(async()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;host=document.createElement('div');document.body.append(host);root=createRoot(host);await act(async()=>useStore.getState().activateLocalScope('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'))})
afterEach(async()=>{await act(async()=>root.unmount());host.remove();await act(async()=>useStore.getState().activateLocalScope(null))})
function Draft({draftKey,relationship='r'}){form=useFormDraft({draftKey,legacyDraftKey:'student:s',canRecoverLegacy:value=>value.saved?.relationship_id===relationship,initialValue:{saved:null,title:'Remote'}});return null}
it('recovers only the eligible relationship draft in the same account generation',async()=>{
 await act(async()=>root.render(<Draft draftKey="student:s"/>))
 await act(async()=>form.setDraft({saved:{relationship_id:'r',revision:1},title:'Private edit'}))
 await act(async()=>root.render(null))
 await act(async()=>root.render(<Draft draftKey="student:s:r" />))
 expect(form.draft.title).toBe('Private edit');expect(form.dirty).toBe(true)
 await act(async()=>root.render(<Draft draftKey="student:s:new" relationship="new"/>))
 expect(form.draft.title).toBe('Remote')
 await act(async()=>useStore.getState().activateLocalScope('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'))
 expect(form.draft.title).toBe('Remote')
})
function Library({repo,accountId}){library=usePlanLibrary({repo,accountId});return null}
it('loads library pages explicitly and rejects an outstanding response after changing account',async()=>{
 let resolve
 const repo={planLibrary:vi.fn().mockResolvedValueOnce({items:[{id:'first'}],total:2}).mockResolvedValueOnce({items:[{id:'second'}],total:2}).mockImplementationOnce(()=>new Promise(done=>{resolve=done})).mockResolvedValue({items:[],total:0})}
 await act(async()=>root.render(<Library repo={repo} accountId="a"/>))
 expect(repo.planLibrary).toHaveBeenCalledTimes(1);expect(library.hasMore).toBe(true)
 await act(async()=>library.loadMore())
 expect(repo.planLibrary).toHaveBeenLastCalledWith(1);expect(library.data.items.map(i=>i.id)).toEqual(['first','second'])
 let pending
 await act(async()=>{pending=library.refresh()})
 await act(async()=>root.render(<Library repo={repo} accountId="b"/>))
 await act(async()=>{resolve({items:[{id:'private-a'}],total:1});await pending})
 expect(library.data.items).toEqual([])
})
