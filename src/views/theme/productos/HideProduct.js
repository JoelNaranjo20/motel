import {
  CButton,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
  CRow,
} from '@coreui/react'
import React from 'react'
import PropTypes from 'prop-types'

export default function HideProduct({ show, product, setShowModal, hideProduct}) {
  const handleSubmit = () => {
    window.api.Products.hideProduct(product._id)
    hideProduct(product)
  }

  return (
    <CModal visible={show} size="lg" onClose={() => setShowModal(false)}>
      <CModalHeader>
        <CModalTitle>Eliminar Producto</CModalTitle>
      </CModalHeader>
      <CModalBody>
        Esta seguro de que desea eliminar este producto?
        <CRow style={{ textAlign: 'right' }}>
          <CButton onClick={handleSubmit} type="submit" style={{ width: 80, margin: 10 }} className="mx-auto">
            Eliminar
          </CButton>
        </CRow>
      </CModalBody>
    </CModal>
  )
}

HideProduct.propTypes = {
  show: PropTypes.bool,
  product: PropTypes.object,
    setShowModal: PropTypes.func,
    hideProduct: PropTypes.func
}
