import {
  CButton,
  CCol,
  CForm,
  CFormCheck,
  CFormInput,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
  CRow,
} from '@coreui/react'
import React from 'react'
import PropTypes from 'prop-types'

export default function CreateProductModal({ show, setShowModal, addNewProduct}) {
  const handleSubmit = async (data) => {
    data.preventDefault()
    let formData = new FormData(data.target)
    let result = await window.api.Products.createProduct({
      name: formData.get('name'),
      price: parseInt(formData.get('price')),
      available: formData.get('available') ? true : false,
      created_at: new Date(),
      deleted: false,
    })
    addNewProduct(result)
  }
  return (
    <CModal visible={show} size="lg" onClose={() => setShowModal(false)}>
      <CModalHeader>
        <CModalTitle>Crear Producto</CModalTitle>
      </CModalHeader>
      <CModalBody>
        <CForm onSubmit={handleSubmit}>
          <CRow>
            <CCol xs="12" md="6">
              <CFormInput required type="text" name="name" id="name" label="Nombre" />
            </CCol>
            <CCol xs="12" md="6">
              <CFormInput required type="number" name='price' id="price" label="Precio" />
            </CCol>
            <CCol xs="12" md="6" className='mt-4'>
            <CFormCheck id="available" name='available' label="Esta Disponible?"/>
            </CCol>
          </CRow>
          <CRow style={{textAlign: "right"}}>
            <CButton type='submit' style={{width: 80, margin: 10}} className="mx-auto">Guardar</CButton>
          </CRow>
        </CForm>
      </CModalBody>
    </CModal>
  )
}

CreateProductModal.propTypes = {
  show: PropTypes.bool,
  setShowModal: PropTypes.func,
  setProductos: PropTypes.func,
  addNewProduct: PropTypes.func
}
