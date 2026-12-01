import { Navigate, useLocation } from 'react-router-dom'
import ProgressSections from '../components/progress/ProgressSections.jsx'
export { FATIGUE_LEVELS, STRENGTH_LEVELS, weeksSinceTraining } from '../components/progress/ProgressSections.jsx'
export default function Stats(){
  const location=useLocation(), params=new URLSearchParams(location.search)
  if(params.has('exercise')) return <Navigate replace to={`/progress/exercises?${params}`} state={location.state} />
  return <ProgressSections />
}
