import React, { Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import './scss/style.scss'

const loading = (
  <div className="pt-3 text-center">
    <div className="sk-spinner sk-spinner-pulse"></div>
  </div>
)

// Containers
const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))
const Register = React.lazy(() => import('./views/pages/register/Register'))
const Page404 = React.lazy(() => import('./views/pages/page404/Page404'))
const Page500 = React.lazy(() => import('./views/pages/page500/Page500'))

export default function App() {

  const dispatch = useDispatch()
  const [hasConfig, setHasConfig] = React.useState(null)

  React.useEffect(() => {
    async function fetchData() {
      try {
        console.log('App: Fetching business configuration...');
        let business = await window.api.Business.getBusinessConfiguration()
        console.log('App: Business config received:', business);



        dispatch({ type: 'set', business: business })
        setHasConfig(!!business.company_name)
      } catch (err) {
        console.error('App: Failed to fetch business config:', err);
        setHasConfig(false); // Fallback to register if it fails
      }
    }
    fetchData()
  }, [dispatch])

  if (hasConfig === null) return loading

  return (
    <HashRouter>
      <Suspense fallback={loading}>
        <Routes>
          {!hasConfig && (
            <Route path="*" name="Register Page" element={<Register />} />
          )}
          {hasConfig && (
            <>
              <Route exact path="/404" name="Page 404" element={<Page404 />} />
              <Route exact path="/500" name="Page 500" element={<Page500 />} />
              <Route path="*" name="Home" element={<DefaultLayout />} />
            </>
          )}
        </Routes>
      </Suspense>
    </HashRouter>
  )
}
