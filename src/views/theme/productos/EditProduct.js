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
  
  export default function EditProductModal({ show, product, setShowModal, updateProducts}) {
    const handleSubmit = async (data) => {
      data.preventDefault()
      let formData = new FormData(data.target)
      await window.api.Products.updateProduct(product._id, {
        name: formData.get('name'),
        price: parseInt(formData.get('price')),
        available: formData.get('available') ? true : false,
      })
      updateProducts()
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
                <CFormInput defaultValue={product.name} required type="text" name="name" id="name" label="Nombre" />
              </CCol>
              <CCol xs="12" md="6">
                <CFormInput required defaultValue={product.price} type="number" name='price' id="price" label="Precio" />
              </CCol>
              <CCol xs="12" md="6" className='mt-4'>
              <CFormCheck id="available" defaultChecked={product.available} name='available' label="Esta Disponible?"/>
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
  
  EditProductModal.propTypes = {
    show: PropTypes.bool,
    product: PropTypes.object,
    setShowModal: PropTypes.func,
    updateProducts: PropTypes.func
  }
  