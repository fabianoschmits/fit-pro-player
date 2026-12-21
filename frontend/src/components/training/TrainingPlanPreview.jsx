import { weeklyExerciseCatalog } from '../../lib/exercises.js'
import { useState } from 'react'
import TrainingPlanWorkspace from './TrainingPlanWorkspace.jsx'
import ExerciseCard from './ExerciseCard.jsx'
export default function TrainingPlanPreview({ state = undefined, initialRoutineId = null, variant = 'personal' }) {
 const [routineId,setRoutineId]=useState(initialRoutineId)
 const routine=state.routines.find(item=>item.id===routineId)
 return <><TrainingPlanWorkspace variant={variant} state={state} onOpen={setRoutineId}/>{routine&&<section><h3>{routine.name}</h3>{routine.ex.map((entry,index)=><ExerciseCard exerciseCatalog={variant==='professional'?weeklyExerciseCatalog([]):undefined} key={index} entry={entry}/>)}</section>}</>
}
