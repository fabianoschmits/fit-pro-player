import {it,expect,vi} from 'vitest'
import {createTrainingCycleRepository} from './training-periodization-repository.js'
it('separates actor revisions from cycle revisions and retains retry operation IDs',async()=>{
 const client={rpc:vi.fn().mockResolvedValue({data:{cycleId:'cycle',actorStateRevision:4},error:null})},repo=createTrainingCycleRepository(client)
 const cycle={id:'cycle',revision:9,actorStateRevision:3}
 await repo.archive(cycle,true,'student','operation')
 expect(client.rpc).toHaveBeenLastCalledWith('set_training_cycle_archived',{p_cycle_id:'cycle',p_archived:true,p_expected_actor_revision:3,p_operation_id:'operation',p_student_id:'student'})
 await repo.deleteDraft(cycle,'student','retry')
 expect(client.rpc).toHaveBeenLastCalledWith('delete_training_cycle_draft',{p_cycle_id:'cycle',p_expected_revision:9,p_operation_id:'retry',p_student_id:'student'})
})
