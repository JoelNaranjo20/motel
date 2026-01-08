import React from 'react'
import { CFooter } from '@coreui/react'

const AppFooter = () => {
  const [version, setVersion] = React.useState('')

  React.useEffect(() => {
    window.api.getVersion().then(v => setVersion(v))
  }, [])

  return (
    <CFooter>
      <div>
        <span>Linyor</span>
        <span className="ms-1">&copy; 2026</span>
      </div>
      <div className="ms-auto">
        <span className="me-1">Versión:</span>
        <span>{version || '1.0.5'}</span>
      </div>
    </CFooter>
  )
}

export default React.memo(AppFooter)
