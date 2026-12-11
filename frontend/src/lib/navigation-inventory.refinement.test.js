// @vitest-environment node
import {readFileSync} from 'node:fs'
import {it,expect} from 'vitest'
it('records every App route and its new analysis routes in the inventory',()=>{
 const app=readFileSync(new URL('../App.jsx',import.meta.url),'utf8'),inventory=readFileSync(new URL('../../../docs/superpowers/plans/fpp-screen-inventory.md',import.meta.url),'utf8')
 const routes=[...app.matchAll(/<Route\s+path="([^"]+)"/g)].map(match=>match[1])
 expect(routes).toHaveLength(83)
 expect(routes.filter(route=>!inventory.includes('`'+route+'`'))).toEqual([])
})
