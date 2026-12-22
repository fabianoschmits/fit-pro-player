import ManagementLayout from '../components/ManagementLayout.jsx'
import PlanLibrary from '../components/training/PlanLibrary.jsx'
import { t } from '../lib/i18n.js'
import Link from '../components/ManagementLink.jsx'
import { useAuth } from '../auth/AuthProvider.jsx'
import { ManagementEmpty } from '../components/ManagementUI.jsx'
import { FppSkeleton } from '../components/FppFeedback.jsx'
import './student-professionals-phone.css'
export default function StudentProfessionalMaterials(){
 const auth=useAuth()
 return <ManagementLayout audience="student" className="student-phone-workspace student-phone-materials" title={t('Materiais recebidos')} subtitle={t('Programas e prescrições dos seus profissionais')} backTo="/student/professionals">
  {auth.status==='initializing'?<FppSkeleton label={t('Carregando…')}/>:!auth.user?.id?<ManagementEmpty title={t('Entre na sua conta para acessar seus profissionais.')} action={<Link className="management-button" to="/student/professionals">{t('Voltar para meus profissionais')}</Link>}/>:<PlanLibrary variant="received"/>}
 </ManagementLayout>
}
