import {describe,it,expect} from 'vitest'
import {parseCycleLocation,cycleSearch} from './training-cycle-navigation.js'
describe('cycle destinations',()=>{
 it('retains a new unsaved block routine and list filters',()=>{
 const state={cycleId:'new',view:'block',blockId:'block-1',routineId:'routine-2',status:'draft',q:'Força'}
 expect(parseCycleLocation(cycleSearch(state))).toMatchObject(state)
 })
 it.each(['cycle=bad%2Fid','cycle=c&view=unknown','cycle=c&view=block','cycle=c&block=bad%2Fid'])('rejects malformed destination %s',search=>expect(parseCycleLocation(search)).toMatchObject({invalid:true,view:'list',cycleId:null}))
 it('preserves the four editor steps and review selection',()=>{
 for(const step of ['info','blocks','plans','review'])expect(parseCycleLocation(cycleSearch({cycleId:'c',view:'edit',step})).step).toBe(step)
 expect(parseCycleLocation(cycleSearch({cycleId:'c',view:'review',blockId:'b'}))).toMatchObject({view:'review',blockId:'b'})
 })
})
