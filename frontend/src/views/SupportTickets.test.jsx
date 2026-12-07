// @vitest-environment happy-dom
import {act} from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter} from 'react-router-dom'
import {it,expect,vi} from 'vitest'
import Tickets from './SupportTickets.jsx'
const mocks=vi.hoisted(()=>({list:vi.fn()}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>({user:{id:'synthetic'}})}))
vi.mock('../lib/supabase-client.js',()=>({getBrowserSupabaseClient:()=>null}))
vi.mock('../lib/support.js',()=>({createSupportRepository:()=>({listMyTickets:mocks.list})}))
it('reaches ticket 51 and retries only the failed next page',async()=>{
 globalThis.IS_REACT_ACT_ENVIRONMENT=true
 const ticket=index=>({ticketId:String(index),subject:`Ticket ${index}`,status:'pending'})
 mocks.list.mockResolvedValueOnce(Array.from({length:50},(_,index)=>ticket(index+1))).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([ticket(51)])
 const host=document.createElement('div'),root=createRoot(host)
 await act(async()=>root.render(<MemoryRouter><Tickets/></MemoryRouter>))
 expect(host.querySelectorAll('.ticket-chat-row')).toHaveLength(50)
 await act(async()=>[...host.querySelectorAll('button')].find(node=>node.textContent==='Carregar mais').click())
 expect(host.querySelectorAll('.ticket-chat-row')).toHaveLength(50)
 await act(async()=>[...host.querySelectorAll('button')].find(node=>node.textContent==='Tentar novamente').click())
 expect(host.querySelectorAll('.ticket-chat-row')).toHaveLength(51)
 expect(mocks.list.mock.calls.map(([args])=>args.offset)).toEqual([0,50,50])
 expect(host.textContent).toContain('Todos os chamados foram carregados.')
 act(()=>root.unmount())
})
