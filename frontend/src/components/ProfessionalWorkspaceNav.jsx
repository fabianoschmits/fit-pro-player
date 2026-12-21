import { Link, useLocation } from 'react-router-dom'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'
import useManagementNavVisibility from './useManagementNavVisibility.js'
import { PROFESSIONAL_PRIMARY_DESTINATIONS, PROFESSIONAL_UTILITY_DESTINATIONS } from '../lib/professional-workspace-navigation.js'
export default function ProfessionalWorkspaceNav() {
 const ref = useManagementNavVisibility(), { pathname } = useLocation()
 const links = items => items.map(item => {
  const active=item.to==='/professional'?pathname===item.to:pathname.startsWith(item.to)||item.k==='prof-profile'&&pathname==='/professional-profile'||item.k==='prof-programs'&&pathname.startsWith('/professional/programs')
  return <Link key={item.k} to={item.to} aria-current={active?'page':undefined}><Icon name={item.icon}/><span>{t(item.title)}</span></Link>
 })
 return <nav ref={ref} className="professional-workspace-nav management-nav" aria-label={t('Navegação da área profissional')}>{links(PROFESSIONAL_PRIMARY_DESTINATIONS)}<span className="management-nav-label">{t('Management')}</span>{links(PROFESSIONAL_UTILITY_DESTINATIONS)}</nav>
}
