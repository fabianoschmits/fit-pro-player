import { lazy, Suspense } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import BodyProgressNavigation from '../components/BodyProgressNavigation.jsx'
import Icon from '../components/Icon.jsx'
import { FppActionFeedback } from '../components/FppFeedback.jsx'

const ProgressPhotoGallery = lazy(() => import('../components/ProgressPhotoGallery.jsx'))

export default function ProgressPhotos() {
  const navigate = useNavigate()
  const [params,setParams] = useSearchParams()
  const compare = params.get('view') === 'compare'
  return <main className="body-progress-view bp-photo-editor-page page-scenery fpp-ui-view fpp-screen-body">
    <header className="bp-header">
      <button type="button" className="iconbtn" onClick={() => navigate('/progress')} aria-label="Voltar para evolução"><Icon name="chevronLeft" /></button>
      <div><h1>Fotografias de evolução</h1><p>Suas fotos e seus alinhamentos, somente para você.</p></div>
    </header>
    <BodyProgressNavigation current={compare ? 'comparison' : 'photos'} />
    <button type="button" className="btn ghost" onClick={()=>setParams(previous=>{const next=new URLSearchParams(previous);if(compare)next.delete('view');else next.set('view','compare');return next})}>{compare ? 'Editar fotos' : 'Comparação'}</button>
    <Suspense fallback={<FppActionFeedback state="loading">Carregando fotos…</FppActionFeedback>}><ProgressPhotoGallery mode={compare ? "preview" : "editor"} /></Suspense>
  </main>
}
