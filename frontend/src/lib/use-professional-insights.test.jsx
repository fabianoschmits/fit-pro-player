// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {it,expect,vi} from 'vitest'
import {useProfessionalInsights} from './use-professional-insights.js'
const mocks=vi.hoisted(()=>({load:vi.fn(),save:vi.fn()}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>({user:{id:'owner'}})}))
vi.mock('./supabase-client.js',()=>({getBrowserSupabaseClient:()=>({})}))
vi.mock('./professional-insights-repository.js',()=>({createProfessionalInsightsRepository:()=>mocks}))
vi.mock('../components/useRelationshipRefresh.js',()=>({default:()=>{}}))
vi.mock('./professional-insights.js',()=>({buildProfessionalInsights:()=>[],applyInsightState:value=>value}))
it('retains loaded pages across a direct student detail without fetching on search',async()=>{
 globalThis.IS_REACT_ACT_ENVIRONMENT=true
 mocks.load.mockImplementation(async({studentId,offset})=>({items:[{student:{id:studentId||String(offset)}}],total:40,hasMore:!offset}))
 const host=document.createElement('div'),root=createRoot(host);let result
 function Probe(props){result=useProfessionalInsights(props);return null}
 const render=async props=>{await act(async()=>{root.render(<Probe {...props}/>);await Promise.resolve()})}
 await render({offset:0});expect(result.data.items).toHaveLength(1)
 await render({offset:20});expect(result.data.items.map(item=>item.student.id)).toEqual(['0','20'])
 await render({studentId:'other',offset:0});expect(result.data.items.map(item=>item.student.id)).toEqual(['other'])
 await render({offset:20});expect(result.data.items.map(item=>item.student.id)).toEqual(['0','20'])
 await render({offset:20,search:'local'});expect(mocks.load).toHaveBeenCalledTimes(4)
 act(()=>root.unmount())
})
