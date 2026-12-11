import { useCallback, useEffect, useRef, useState } from 'react'
import { useOptionalAuth } from '../auth/auth-context.js'
import { useUI } from '../store/useUI.js'
import { useStore } from '../store/useStore.js'
import { checkinScopeKey } from './training-checkin-state.js'
import { getBrowserSupabaseClient } from './supabase-client.js'
import { createTrainingCycleRepository } from './training-periodization-repository.js'
import { normalizeTrainingCycle, validateTrainingCycle, validateCycleChange, cyclePeriodsOverlap, buildCycleTimeline, isCycleBlockStarted } from './training-periodization-core.js'
export function useTrainingCycles({studentId=null,professional=false}={}){
 const readOnly=useUI(s=>s.sessionReadOnly)
 const auth=useOptionalAuth(),state=useStore(s=>s.S),ready=useStore(s=>s.ready),scopeKey=useStore(checkinScopeKey),expected=auth?.status==='authenticated'?auth.user?.id:auth?.status==='initializing'?null:'visitor',authorized=ready&&scopeKey===expected
 const [remote,setRemote]=useState({scope:null,cycles:[]}),[loading,setLoading]=useState(false),[error,setError]=useState(null),[online,setOnline]=useState(typeof navigator==='undefined'||navigator.onLine)
 const refresh=useCallback(async()=>{if(!authorized||readOnly||scopeKey==='visitor'||!navigator.onLine)return;setLoading(true);try{const cycles=await createTrainingCycleRepository(getBrowserSupabaseClient()).load(studentId);if(useUI.getState().sessionReadOnly||checkinScopeKey(useStore.getState())!==scopeKey)return;if(studentId)setRemote({scope:scopeKey+studentId,cycles});else useStore.getState().update(s=>{s.trainingCycles=[...cycles.filter(c=>!s.trainingCycles?.some(d=>d.localDraft&&d.id===c.id)),...(s.trainingCycles||[]).filter(c=>c.localDraft)]});setError(null)}catch(e){setError(e)}finally{setLoading(false)}},[authorized,scopeKey,studentId,readOnly])
 useEffect(()=>{void refresh();const update=()=>{setOnline(navigator.onLine);if(navigator.onLine)void refresh()};window.addEventListener('online',update);window.addEventListener('offline',update);window.addEventListener('focus',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);window.removeEventListener('focus',update)}},[refresh])
 const operations=useRef(new Map()),localDeletes=useRef(new Map())
 const save=async value=>{if(useUI.getState().sessionReadOnly)throw new Error('local-write-unavailable');if(!authorized||checkinScopeKey(useStore.getState())!==scopeKey)throw new Error('account-scope-changed');const cycle=normalizeTrainingCycle(value);if(professional&&!navigator.onLine)throw new Error('connection-required');if(professional&&!studentId&&cycle.status!=='draft')throw new Error('template-activation-not-allowed');if(!validateTrainingCycle(cycle).valid)throw new Error('invalid-cycle');if(!online&&cycle.status!=='draft'&&scopeKey!=='visitor')throw new Error('connection-required');if(scopeKey==='visitor'||!online){const store=useStore.getState();if(!validateCycleChange(store.S.trainingCycles?.find(c=>c.id===cycle.id),cycle).valid)throw new Error('historical-cycle-is-frozen');if(store.S.trainingCycles?.some(c=>c.id!==cycle.id&&cyclePeriodsOverlap({...cycle,confirmed:cycle.status!=='draft'},c)))throw new Error('overlapping-cycle');const previous=store.S.trainingCycles?.find(c=>c.id===cycle.id);const startedBlockIds=previous?buildCycleTimeline(previous).filter(b=>isCycleBlockStarted(previous,b)).map(b=>b.id):[];const saved={...cycle,startedBlockIds,versionId:crypto.randomUUID(),confirmed:cycle.status!=='draft',revision:scopeKey==='visitor'?cycle.revision+1:cycle.revision,localDraft:scopeKey!=='visitor',localOnly:value.localOnly===true,authorId:value.authorId||scopeKey};if(!store.replaceState({...store.S,trainingCycles:[...(store.S.trainingCycles||[]).filter(c=>c.id!==cycle.id),saved]}))throw new Error('local-write-failed');return saved}const ack=await createTrainingCycleRepository(getBrowserSupabaseClient()).save(cycle,studentId);const saved={...ack,localOnly:false,localDraft:false,authorId:value.authorId||scopeKey};if(checkinScopeKey(useStore.getState())!==scopeKey)throw new Error('account-scope-changed');if(!studentId)useStore.getState().update(s=>{s.trainingCycles=[...(s.trainingCycles||[]).filter(c=>c.id!==saved.id),saved]});await refresh();return saved}
 const lifecycle=async(cycle,command,archived=false)=>{
  const store=useStore.getState(),token=store.getScopeToken()
  if(readOnly||useUI.getState().sessionReadOnly||!authorized||!store.isScopeCurrent(token)||checkinScopeKey(store)!==scopeKey)throw new Error('account-scope-changed')
  if(command==='delete'&&cycle.localOnly===true){
   const key=`${scopeKey}:${cycle.id}`,pending=localDeletes.current.get(key)
   if(pending){if(!await store.flushPersistence())throw new Error('local-write-failed');if(!useStore.getState().isScopeCurrent(token))throw new Error('account-scope-changed');localDeletes.current.delete(key);return pending}
   const current=store.S.trainingCycles?.find(item=>item.id===cycle.id)
   if(!current||current.localOnly!==true||current.status!=='draft'||current.confirmed)throw new Error('only-local-draft-can-be-discarded')
   store.update(state=>{state.trainingCycles=state.trainingCycles.filter(item=>item.id!==cycle.id)})
   const result={cycleId:cycle.id,deletedAt:new Date().toISOString()};localDeletes.current.set(key,result)
   if(!await useStore.getState().flushPersistence())throw new Error('local-write-failed')
   if(!useStore.getState().isScopeCurrent(token))throw new Error('account-scope-changed')
   localDeletes.current.delete(key);return result
  }
  if(!navigator.onLine||scopeKey==='visitor')throw new Error('connection-required')
  const revision=command==='archive'?cycle.actorStateRevision||0:cycle.revision||0,key=`${scopeKey}:${studentId}:${cycle.id}:${command}:${archived}:${revision}`
  if(!operations.current.has(key))operations.current.set(key,crypto.randomUUID())
  const repo=createTrainingCycleRepository(getBrowserSupabaseClient())
  try{
   const result=await(command==='archive'?repo.archive(cycle,archived,studentId,operations.current.get(key)):repo.deleteDraft(cycle,studentId,operations.current.get(key)))
   if(!useStore.getState().isScopeCurrent(token))throw new Error('account-scope-changed')
   const reconcile=cycles=>command==='delete'?cycles.filter(item=>item.id!==cycle.id):cycles.map(item=>item.id===cycle.id?{...item,archivedAt:result.archivedAt,actorStateRevision:result.actorStateRevision}:item)
   if(studentId)setRemote(current=>current.scope===scopeKey+studentId?{...current,cycles:reconcile(current.cycles)}:current)
   else useStore.getState().update(state=>{state.trainingCycles=reconcile(state.trainingCycles||[])})
   operations.current.delete(key);await refresh();return result
  }catch(failure){if(useStore.getState().isScopeCurrent(token))setError(failure);throw failure}
 }
 const archive=(cycle,value)=>lifecycle(cycle,'archive',value)
 const deleteDraft=cycle=>lifecycle(cycle,'delete')
 return {cycles:!authorized||professional&&!online?[]:studentId?(remote.scope===scopeKey+studentId?remote.cycles:[]):state.trainingCycles||[],loading,error,online,save,archive,deleteDraft,refresh,scopeKey:authorized?scopeKey:null}
}
