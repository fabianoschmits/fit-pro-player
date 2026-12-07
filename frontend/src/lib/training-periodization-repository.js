import {normalizeTrainingCycle,validateTrainingCycle} from './training-periodization-core.js'
const prescription=cycle=>Object.fromEntries(Object.entries(cycle).filter(([key])=>!['localOnly','localDraft','archivedAt','actorStateRevision','authorId'].includes(key)))
export function createTrainingCycleRepository(client){
 const rpc=async(name,args)=>{const {data,error}=await client.rpc(name,args);if(error)throw error;return data}
 return {
  async load(studentId=null){return (await rpc('training_cycles_context',{p_student_id:studentId})||[]).map(normalizeTrainingCycle)},
  async save(cycle,studentId=null){const validation=validateTrainingCycle(cycle);if(!validation.valid)throw new Error(validation.errors.join(' · '));return normalizeTrainingCycle(await rpc('save_training_cycle',{p_cycle:prescription(cycle),p_expected_revision:cycle.revision||0,p_operation_id:crypto.randomUUID(),p_student_id:studentId}))},
  archive:(cycle,archived,studentId=null,operationId=crypto.randomUUID())=>rpc('set_training_cycle_archived',{p_cycle_id:cycle.id,p_archived:archived,p_expected_actor_revision:cycle.actorStateRevision||0,p_operation_id:operationId,p_student_id:studentId}),
  deleteDraft:(cycle,studentId=null,operationId=crypto.randomUUID())=>rpc('delete_training_cycle_draft',{p_cycle_id:cycle.id,p_expected_revision:cycle.revision||0,p_operation_id:operationId,p_student_id:studentId}),
 }
}
