import { useCallback, useEffect, useRef, useState } from 'react'
import useRelationshipRefresh from '../useRelationshipRefresh.js'
import { appErrorMessage } from '../../lib/app-errors.js'
const invalidate=ref=>{ref.current+=1}
/** The existing plan library, loaded one server page at a time. No extra store. */
export default function usePlanLibrary({repo,accountId}) {
 const [data,setData]=useState({items:[],total:0,selectedId:null,nextOffset:0}),[error,setError]=useState(''),[loading,setLoading]=useState(false)
 const generation=useRef(0),pending=useRef(false)
 const refresh=useCallback(async(offset=0)=>{
  if(!accountId)return
  offset=typeof offset==='number'?offset:0
  const request=++generation.current;pending.current=true;setLoading(true)
  try{const result=await repo.planLibrary(offset)
   if(!result||!Array.isArray(result.items)||!Number.isSafeInteger(result.total)||result.total<0)throw new Error('invalid-library-page')
   if(request===generation.current){setData(old=>({...result,items:[...new Map([...(offset?old.items:[]),...result.items].map(item=>[item.id,item])).values()],nextOffset:offset+result.items.length}));setError('')}
  }catch(failure){if(request===generation.current)setError(appErrorMessage(failure,'Não foi possível carregar seus planos.'))}
  finally{if(request===generation.current){pending.current=false;setLoading(false)}}
 },[repo,accountId])
 useRelationshipRefresh(refresh)
 useEffect(()=>{setData({items:[],total:0,selectedId:null,nextOffset:0});if(accountId)void refresh();return()=>{invalidate(generation);pending.current=false}},[accountId,refresh])
 const loadMore=()=>{if(!pending.current&&data.nextOffset<data.total)return refresh(data.nextOffset)}
 return {data,setData,error,setError,loading,refresh,loadMore,hasMore:data.nextOffset<data.total,generation}
}
