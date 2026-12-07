import {it,expect} from 'vitest'
import {copyCyclePlan} from './training-periodization.js'
it('detaches personal copies without mutating their authorized source',()=>{
 const source={programVersionId:'v',programAssignmentId:'a',week:{1:'r'},routines:[{id:'r',assigned:true,assignmentId:'a',programVersionId:'v',ex:[{id:'0025',sets:3}]}]}
 const personal=copyCyclePlan(source)
 expect(personal.programVersionId).toBeUndefined();expect(personal.routines[0].assigned).toBeUndefined()
 personal.routines[0].ex[0].sets=1;expect(source.routines[0].ex[0].sets).toBe(3)
 const authorized=copyCyclePlan(source,{retainReferences:true});expect(authorized.programAssignmentId).toBe('a');expect(authorized.routines[0].assignmentId).toBe('a')
})
