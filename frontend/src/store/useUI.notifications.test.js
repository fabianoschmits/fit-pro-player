// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEF,useStore } from './useStore.js'
import { useUI } from './useUI.js'
const flush=async()=>{for(let i=0;i<10;i++)await Promise.resolve()}
let disposeTimers
let showNotification
beforeEach(async()=>{
  localStorage.clear();vi.useFakeTimers();vi.setSystemTime(new Date('2026-10-04T12:00:00Z'));useUI.getState().stopWork();useUI.getState().stopRest(false)
  useStore.setState({S:{...JSON.parse(JSON.stringify(DEF)),sound:false,active:{id:'timer-fixture',start:Date.now(),cur:0,entries:[]}}})
  showNotification=vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('Notification',{permission:'granted',requestPermission:vi.fn()})
  Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{getRegistration:vi.fn().mockResolvedValue({showNotification})}})
  Object.defineProperty(document,'hidden',{configurable:true,value:true});Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'})
  disposeTimers = useUI.getState().connectTimers(); await flush()
})
afterEach(async()=>{disposeTimers?.();useUI.getState().stopWork();useUI.getState().stopRest(false);vi.clearAllTimers();vi.useRealTimers();vi.unstubAllGlobals()})
describe('local exercise timer alerts',()=>{
  it('uses the existing local OS notification path and waits for manual next play',async()=>{
    await useUI.getState().startRest(2);await vi.advanceTimersByTimeAsync(2000);await flush()
    expect(showNotification).toHaveBeenCalledOnce();expect(useUI.getState().timer).toBeNull();expect(useUI.getState().manualSet).toBeNull()
  })
  it('respects a disabled rest category without affecting countdown completion',async()=>{
    useStore.getState().S.notifications.rest=false;await useUI.getState().startRest(2);await vi.advanceTimersByTimeAsync(2000);await flush()
    expect(showNotification).not.toHaveBeenCalled();expect(useUI.getState().timer).toBeNull()
  })
  it('adjustments and skipping never leave a local timer firing later',async()=>{
    await useUI.getState().startRest(2);useUI.getState().addRest(15);await vi.advanceTimersByTimeAsync(2000);expect(showNotification).not.toHaveBeenCalled()
    useUI.getState().stopRest();await vi.advanceTimersByTimeAsync(20000);expect(showNotification).not.toHaveBeenCalled()
    const done = vi.fn()
    const queued = useUI.getState().startRest(0, done)
    useStore.setState({S:{...useStore.getState().S,active:{id:'replacement-session',start:Date.now(),entries:[]}}})
    await queued;await flush();expect(done).not.toHaveBeenCalled()
  })
})
