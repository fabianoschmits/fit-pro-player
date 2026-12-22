// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
const mocks=vi.hoisted(()=>({auth:{status:'authenticated',user:{id:'student'}},library:vi.fn()}))
vi.mock('../auth/AuthProvider.jsx',()=>({useAuth:()=>mocks.auth}))
vi.mock('../components/training/PlanLibrary.jsx',()=>({default:props=>{mocks.library(props);return <section data-library={props.variant}>Received library</section>}}))
import StudentProfessionalMaterials from './StudentProfessionalMaterials.jsx'
let root,container
beforeEach(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;vi.clearAllMocks();mocks.auth={status:'authenticated',user:{id:'student'}};container=document.createElement('div');root=createRoot(container)})
afterEach(async()=>{await act(async()=>root.unmount())})
const render=()=>act(async()=>root.render(<MemoryRouter><StudentProfessionalMaterials/></MemoryRouter>))
it('opens the shared library in received mode with a route back to professionals',async()=>{
 await render()
 expect(container.querySelector('[data-library="received"]')).not.toBeNull()
 expect(mocks.library).toHaveBeenCalledWith(expect.objectContaining({variant:'received'}))
 expect(container.querySelector('a[href="/student/professionals"]')).not.toBeNull()
 expect(container.textContent).toContain('Programas e prescrições dos seus profissionais')
})
it('removes received content when the account becomes anonymous',async()=>{
 await render()
 mocks.auth={status:'anonymous',user:null}
 await render()
 expect(container.querySelector('[data-library]')).toBeNull()
 expect(container.textContent).toContain('Entre na sua conta para acessar seus profissionais.')
})
it('waits for account initialization before loading received content',async()=>{
 mocks.auth={status:'initializing',user:null}
 await render()
 expect(container.querySelector('[role="status"][aria-busy="true"]')).not.toBeNull()
 expect(mocks.library).not.toHaveBeenCalled()
})
