import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  CContainer,
  CHeader,
  CHeaderDivider,
  CHeaderNav,
  CHeaderToggler,
  CNavLink,
  CNavItem,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
  CModal,
  CButton,
  CModalFooter,
  CFormInput,
  CRow,
  CModalHeader,
  CCol,
  CModalTitle,
  CModalBody,
  CForm,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilMenu } from '@coreui/icons'

import { AppBreadcrumb } from './index'

function truncate(str, n) {
  return (str.length > n) ? str.slice(0, n - 1) + '...' : str;
};

const AppHeader = () => {
  const dispatch = useDispatch()
  const sidebarShow = useSelector((state) => state.sidebarShow)
  const [showError, setShowError] = React.useState(false)
  const [error, setError] = React.useState(['', ''])
  const [showConfigBusiness, setShowConfigBusiness] = React.useState(false)
  const [imageUpload, setImageUpload] = React.useState([])
  const [imageName, setImageName] = React.useState('')
  const [showPinModal, setShowPinModal] = React.useState(false)
  const [pin, setPin] = React.useState('')
  const [pinError, setPinError] = React.useState(false)
  const business = useSelector((state) => state.business)
  const isAdmin = useSelector((state) => state.isAdmin)

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsDataURL(file);
      fileReader.onload = () => {
        resolve(fileReader.result);
      };
      fileReader.onerror = (error) => {
        reject(error);
      };
    });
  };

  const handleImageChange = async (e) => {
    let imageUpload = await convertToBase64(e.target.files[0])
    setImageName(e.target.files[0].name)
    setImageUpload(imageUpload)
  }

  const handleSubmitConfigBusiness = (e) => {
    e.preventDefault()
    let formData = new FormData(e.target)
    window.api.Business.setBusinessConfiguration({
      company_name: formData.get('company_name'),
      company_location: formData.get('company_location'),
      company_address: formData.get('company_address'),
      company_email: formData.get('company_email'),
      license_key: formData.get('license_key'),
      company_logo: imageUpload || business.company_logo,
    }).then((res) => {
      if (res) {
        dispatch({
          type: 'set', business: {
            company_name: formData.get('company_name'),
            company_location: formData.get('company_location'),
            company_address: formData.get('company_address'),
            company_email: formData.get('company_email'),
            license_key: formData.get('license_key'),
            company_logo: imageUpload || business.company_logo,
          }
        })
        if (imageUpload) {
          let base64Image = imageUpload.split(';base64,').pop();
          window.api.SaveImage(base64Image)
        }
        setShowConfigBusiness(false)
        setError(['Exito', 'Configuración guardada con éxito'])
        setShowError(true)
      }
    }).catch((err) => {
      setError(['Error', 'Error al guardar la configuración'])
      setShowError(true)
    })
  }

  return (
    <CHeader position="sticky" className="mb-4">
      <CContainer fluid>
        <CHeaderToggler
          className="ps-1"
          onClick={() => dispatch({ type: 'set', sidebarShow: !sidebarShow })}
        >
          <CIcon icon={cilMenu} size="lg" />
        </CHeaderToggler>
        <CHeaderNav className="d-none d-md-flex me-auto">
          {isAdmin && (
            <React.Fragment>
              <CNavItem>
                <CNavLink to="/dashboard" component={NavLink}>
                  Dashboard
                </CNavLink>
              </CNavItem>
              <CNavItem>
                <CNavLink to="/settings" component={NavLink}>
                  Configuración
                </CNavLink>
              </CNavItem>
            </React.Fragment>
          )}
        </CHeaderNav>
        <CDropdown variant="nav-item" style={{ listStyle: 'none' }} className="ms-auto">
          <CDropdownToggle>{isAdmin ? 'Administrador' : 'Acceso Admin'}</CDropdownToggle>
          <CDropdownMenu>
            {!isAdmin ? (
              <CDropdownItem
                style={{ cursor: 'pointer' }}
                onClick={() => setShowPinModal(true)}
              >
                Ingresar Código
              </CDropdownItem>
            ) : (
              <React.Fragment>
                <CDropdownItem
                  style={{ cursor: 'pointer' }}
                  onClick={() => setShowConfigBusiness(true)}
                >
                  Configurar Empresa
                </CDropdownItem>
                <CDropdownItem
                  style={{ cursor: 'pointer' }}
                  onClick={() => dispatch({ type: 'set', isAdmin: false })}
                >
                  Cerrar Sesión Admin
                </CDropdownItem>
              </React.Fragment>
            )}
          </CDropdownMenu>
        </CDropdown>
        <CModal visible={showError} onClose={() => setShowError(false)}>
          <CModalHeader>{error[0]}</CModalHeader>
          <CModalBody>{error[1]}</CModalBody>
        </CModal>
        <CModal visible={showConfigBusiness} size="lg" onClose={() => setShowConfigBusiness(false)}>
          <CModalHeader>
            <CModalTitle>Configurar Organización</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <CForm onSubmit={handleSubmitConfigBusiness}>
              <CRow>
                <CCol xs={12} md={6} className="mb-3">
                  <CFormInput type="text" label="Nombre de la Organización" name="company_name" required defaultValue={business?.company_name} />
                </CCol>
                <CCol xs={12} md={6} className="mb-3">
                  <CFormInput type="text" label="Código de Licencia" name="license_key" required defaultValue={business?.license_key} />
                </CCol>
                <CCol xs={12} md={6} className="mb-3">
                  <CFormInput type="email" label="Correo Electrónico" name="company_email" required defaultValue={business?.company_email} />
                </CCol>
                <CCol xs="12" md="6" className="mb-3">
                  <CFormInput type="text" label="Ubicación" name="company_location" required defaultValue={business?.company_location} />
                </CCol>
                <CCol xs="12" md="12" className="mb-3">
                  <CFormInput type="text" label="Dirección" name="company_address" required defaultValue={business?.company_address} />
                </CCol>
                <CCol xs={12} md={12} className="text-center">
                  <input onChange={handleImageChange} type="file" id="logo-upload" hidden={true} />
                  <label
                    className='btn btn-primary'
                    htmlFor="logo-upload"
                    style={{ cursor: 'pointer' }}
                  >
                    Seleccionar Logo
                  </label>
                  <div className="mt-2">
                    <span>{imageName ? truncate(imageName, 30) : 'Sin archivo seleccionado'}</span>
                  </div>
                </CCol>
              </CRow>
              <CRow className="mt-4 text-center">
                <CCol>
                  <CButton color="primary" type="submit" style={{ width: '150px' }}>
                    Guardar
                  </CButton>
                </CCol>
              </CRow>
            </CForm>
          </CModalBody>
        </CModal>
        <CModal visible={showPinModal} size="sm" onClose={() => { setShowPinModal(false); setPin(''); setPinError(false); }}>
          <CModalHeader>
            <CModalTitle>Acceso de Administrador</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <CForm onSubmit={(e) => {
              e.preventDefault()
              const validPin = business?.admin_pin || '1234'
              if (pin === validPin) {
                dispatch({ type: 'set', isAdmin: true })
                setShowPinModal(false)
                setPin('')
              } else {
                setPinError(true)
              }
            }}>
              <CFormInput
                type="password"
                label="Código de Acceso"
                placeholder="Introduzca el código"
                value={pin}
                onChange={(e) => { setPin(e.target.value); setPinError(false); }}
                feedback={pinError ? "Código incorrecto" : ""}
                invalid={pinError}
                autoFocus
              />
              <CButton color="primary" type="submit" className="mt-3 w-100">
                Entrar
              </CButton>
            </CForm>
          </CModalBody>
        </CModal>
      </CContainer>
      <CHeaderDivider />
      <CContainer fluid>
        <AppBreadcrumb />
      </CContainer>
    </CHeader>
  )
}

export default AppHeader
