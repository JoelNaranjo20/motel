
import React, { useState, useEffect } from 'react'
import {
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser, cilBuilding, cilLocationPin, cilFile } from '@coreui/icons'
import { useNavigate } from 'react-router-dom'

const Register = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    license_key: '',
    email: '',
    company_name: '',
    company_location: '',
    company_address: '',
  })
  const [logo, setLogo] = useState(null)

  useEffect(() => {
    async function getLicenseInfo() {
      try {
        const license = await window.api.StorageJSON.get('license');
        if (license && license.key) {
          setFormData(prev => ({ ...prev, license_key: license.key }));
        }
      } catch (error) {
        console.error("Error reading license:", error);
      }
    }
    getLicenseInfo();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleRegister = async () => {
    if (!formData.company_name || !formData.license_key) {
      alert("Por favor completa el nombre de la empresa y la licencia")
      return
    }

    try {
      // 0. Validate and Activate License
      const result = await window.api.License.validate(formData.license_key)
      if (!result) {
        alert("No se pudo validar la licencia")
        return
      }

      const { meta } = result
      let fingerprint = await window.api.License.getMachineId()

      if (meta.code === 'VALID' || meta.code === 'NO_MACHINES' || meta.code === 'NO_MACHINE') {
        const ActivateMachine = await window.api.License.activate({
          result,
          fingerprint,
          name: formData.company_name
        })

        if (ActivateMachine.errors) {
          console.error('Activation Error:', ActivateMachine.errors)
          alert("No se pudo activar la licencia en el servidor")
          return
        }

        await window.api.License.saveLicense({ key: formData.license_key, fingerprint })
      } else {
        alert(`Estado de la licencia: ${meta.code}`)
        return
      }

      // 1. Handle Logo
      let logoBase64 = ''
      if (logo) {
        logoBase64 = await new Promise((resolve) => {
          const reader = new FileReader()
          reader.readAsDataURL(logo)
          reader.onload = () => resolve(reader.result)
        })

        // Save image to disk for receipt usage
        const base64Data = logoBase64.replace(/^data:image\/\w+;base64,/, "")
        window.api.SaveImage(base64Data)
      }

      // 2. Set Business Config
      await window.api.Business.setBusinessConfiguration({
        company_name: formData.company_name,
        company_location: formData.company_location,
        company_address: formData.company_address,
        company_email: formData.email,
        license_key: formData.license_key,
        company_logo: logoBase64
      })

      // 3. Reload app to update config state
      window.api.customReload()
    } catch (error) {
      console.error("Setup error:", error)
      alert("Error al configurar: " + error.message)
    }
  }

  return (
    <div className="bg-light min-vh-100 d-flex flex-row align-items-center">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={9} lg={7} xl={6}>
            <CCard className="mx-4">
              <CCardBody className="p-4">
                <CForm>
                  <h1>Configuración Inicial</h1>
                  <p className="text-medium-emphasis">Configura los detalles de tu negocio</p>


                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder="Código de Licencia (Serial)"
                      name="license_key"
                      value={formData.license_key}
                      onChange={handleChange}
                      required
                    />
                  </CInputGroup>

                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilBuilding} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder="Nombre del Establecimiento"
                      name="company_name"
                      value={formData.company_name}
                      onChange={handleChange}
                    />
                  </CInputGroup>

                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilUser} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder="Correo Electrónico"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </CInputGroup>

                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilLocationPin} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder="Ubicación / Ciudad"
                      name="company_location"
                      value={formData.company_location}
                      onChange={handleChange}
                    />
                  </CInputGroup>

                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilLocationPin} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder="Dirección"
                      name="company_address"
                      value={formData.company_address}
                      onChange={handleChange}
                    />
                  </CInputGroup>

                  <CInputGroup className="mb-1">
                    <CInputGroupText>
                      <CIcon icon={cilFile} />
                    </CInputGroupText>
                    <CFormInput
                      type="file"
                      id="formFile"
                      label="Logo (Opcional)"
                      accept="image/*"
                      onChange={(e) => setLogo(e.target.files[0])}
                    />
                  </CInputGroup>
                  <div className="form-text text-muted mb-3 small fst-italic">
                    * El logo es opcional. Podrá cambiarlo más tarde desde el panel de administración.
                  </div>

                  <div className="d-grid">
                    <CButton color="success" onClick={handleRegister}>Completar Configuración</CButton>
                  </div>
                </CForm>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Register
