const STEPS=['info','blocks','plans','review']
const VIEWS=['detail','edit','block','review']
const id=value=>value==='new'||/^[a-zA-Z0-9_-]{1,128}$/.test(value||'')?value:null
export function parseCycleLocation(search){
 const params=new URLSearchParams(search),cycleId=id(params.get('cycle'))
 const rawView=params.get('view'),invalid=!!((params.has('cycle')&&!cycleId)||(rawView&&!VIEWS.includes(rawView))||(rawView==='block'&&!id(params.get('block')))||(params.has('routine')&&!id(params.get('routine')))||(params.has('block')&&!id(params.get('block'))))
 return {cycleId:invalid?null:cycleId,view:invalid||!cycleId?'list':rawView||(cycleId==='new'?'edit':'detail'),step:STEPS.includes(params.get('step'))?params.get('step'):'info',blockId:id(params.get('block')),routineId:id(params.get('routine')),status:params.get('status')||'',q:params.get('q')||'',invalid}
}
export function cycleSearch(state){
 const params=new URLSearchParams()
 if(state.cycleId){params.set('cycle',state.cycleId);if(state.view&&state.view!=='detail'&&state.view!=='list')params.set('view',state.view);if(state.view==='edit')params.set('step',STEPS.includes(state.step)?state.step:'info');if(['block','review'].includes(state.view)&&state.blockId)params.set('block',state.blockId);if(state.view==='block'&&state.routineId)params.set('routine',state.routineId)}
 if(state.status)params.set('status',state.status)
 if(state.q)params.set('q',state.q)
 return params.toString()
}
