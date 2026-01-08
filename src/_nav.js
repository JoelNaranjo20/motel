import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilCart,
  cilGrid,
  cilList,
  cilSpeedometer,
} from '@coreui/icons'
import { CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },
  {
    component: CNavTitle,
    name: 'Habitaciones',
  },
  {
    component: CNavItem,
    name: 'Panel de Control',
    to: '/theme/colors',
    icon: <CIcon icon={cilGrid} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Productos',
    to: '/theme/typography',
    icon: <CIcon icon={cilCart} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Ventas Hoy',
    to: '/theme/today',
    icon: <CIcon icon={cilList} customClassName="nav-icon" />,
  }
]

export default _nav
