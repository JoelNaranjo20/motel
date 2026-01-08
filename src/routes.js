import React from 'react'
import Configuracion from './views/configuracion/Configuracion'
import Session from './views/session/Session'
import Today from './views/theme/session/Today'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Colors = React.lazy(() => import('./views/theme/habitaciones/Habitaciones'))
const Productos = React.lazy(() => import('./views/theme/productos/Productos'))

const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { path: '/theme', name: 'Habitaciones', element: Colors, exact: true },
  { path: '/theme/colors', name: 'Panel de Control', element: Colors },
  { path: '/theme/today', name: 'Hoy', element: Today, exact: true },
  { path: '/theme/typography', name: 'Productos', element: Productos },
  { path: '/session/:id', name: 'Session', element: Session },
  { path: '/settings', name: 'Configuracion', element: Configuracion, exact: true },
]

export default routes
