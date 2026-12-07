import {useEffect,useRef} from 'react'
export default function useChatViewport(){
 const root=useRef(null)
 useEffect(()=>{
  const viewport=window.visualViewport
  const update=()=>{if(!root.current)return;root.current.style.setProperty('--chat-viewport-height',`${viewport?.height||window.innerHeight}px`);root.current.style.setProperty('--chat-viewport-top',`${viewport?.offsetTop||0}px`)}
  update();viewport?.addEventListener('resize',update);viewport?.addEventListener('scroll',update);window.addEventListener('resize',update)
  return()=>{viewport?.removeEventListener('resize',update);viewport?.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
 },[])
 return root
}
