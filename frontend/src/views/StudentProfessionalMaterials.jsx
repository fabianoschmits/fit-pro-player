import ManagementLayout from '../components/ManagementLayout.jsx'
import PlanLibrary from '../components/training/PlanLibrary.jsx'
import { t } from '../lib/i18n.js'
export default function StudentProfessionalMaterials(){
 return <ManagementLayout audience="student" title={t('Materiais recebidos')} backTo="/student/professionals"><PlanLibrary variant="received"/></ManagementLayout>
}
