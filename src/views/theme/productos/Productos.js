import React from 'react'
import {
  CCard,
  CCardHeader,
  CCardBody,
  CButton,
  CFormCheck,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableDataCell,
  CTableBody,
} from '@coreui/react'
import CreateProductModal from './CreateProduct'
import { cilTrash } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import HideProduct from './HideProduct'
import EditProductModal from './EditProduct'

let formatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 1,
})

const Productos = () => {
  const [showModal, setShowModal] = React.useState(false)
  const [products, setProducts] = React.useState([])
  const [showHide, setShowHide] = React.useState(false)
  const [productToHide, setProductToHide] = React.useState({})
  const [showEdit, setShowEdit] = React.useState(false)
  const [productToEdit, setProductToEdit] = React.useState({})

  const getProducts = async () => {
    let result = await window.api.Products.getProducts()
    setProducts(result)
  }

  const handleChangeProduct = (product) => {
    window.api.Products.updateProduct(product._id, { available: !product.available }).then(
      (res) => {
        let newProducts = products.map((prod) => {
          if (prod._id===product._id) {
            prod.available = !prod.available
          }
          return prod
        })
        setProducts(newProducts)
      },
    )
  }

  const hideProduct = (product) => {
    let newProducts = products.filter(item => item._id !== product._id)
    setProducts(newProducts)
    setShowHide(false)
  }

  const handleDeleteProduct = (product) => {
    setProductToHide(product)
    setShowHide(true)
  }

  const handleEditProduct = (product) => {
    setProductToEdit(product)
    setShowEdit(true)
  }

  const addNewProduct = (product) => {
    setProducts([...products, product])
    setShowModal(false)
  }

  const updateProducts = () => {
    getProducts()
    setShowEdit(false)
  }

  React.useEffect(() => {
    getProducts()
  }, [])

  return (
    <>
      <CCard className="mb-4">
        <CCardHeader>Productos</CCardHeader>
        <CCardBody>
          <CTable align="middle" className="mb-0 border" hover responsive>
            <CTableHead color="light">
              <CTableRow>
                <CTableHeaderCell className="text-center">Nombre</CTableHeaderCell>
                <CTableHeaderCell className="text-center">Precio</CTableHeaderCell>
                <CTableHeaderCell className="text-center">Disponible</CTableHeaderCell>
                <CTableHeaderCell className="text-center">Eliminar</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {products.map((product) => (
                <CTableRow
                  v-for="item in tableItems"
                  style={{ cursor: 'pointer' }}
                  key={product._id}
                >
                  <CTableDataCell
                    onClick={() => handleEditProduct(product)}
                    className="text-center"
                  >
                    <div className="small text-medium-emphasis">
                      <span>{product.name}</span>
                    </div>
                  </CTableDataCell>
                  <CTableDataCell
                    onClick={() => handleEditProduct(product)}
                    className="text-center"
                  >
                    <div className="small text-medium-emphasis">
                      <span>{formatter.format(product.price)}</span>
                    </div>
                  </CTableDataCell>
                  <CTableDataCell
                    className="text-center"
                  >
                    <div className="small text-medium-emphasis">
                      <CFormCheck
                        id="available"
                        checked={product.available}
                        onChange={() => handleChangeProduct(product)}
                        name="available"
                      />
                    </div>
                  </CTableDataCell>
                  <CTableDataCell className="text-center">
                    <div className="clearfix">
                      <CButton
                        onClick={() => handleDeleteProduct(product)}
                        style={{ color: 'white', cursor: 'pointer', margin: 2 }}
                        color="danger"
                      >
                        <CIcon icon={cilTrash} />
                      </CButton>
                    </div>
                  </CTableDataCell>
                </CTableRow>
              ))}
            </CTableBody>
          </CTable>
        </CCardBody>
        <CreateProductModal
          show={showModal}
          setShowModal={setShowModal}
          setProductos={setProducts}
          addNewProduct={addNewProduct}
        />
        <HideProduct show={showHide} product={productToHide} setShowModal={setShowHide} hideProduct={hideProduct}/>
        <EditProductModal
          show={showEdit}
          setShowModal={setShowEdit}
          product={productToEdit}
          updateProducts={updateProducts}
        />
        <div style={{ textAlign: 'right' }}>
          <CButton width={100} style={{ margin: 20 }} onClick={() => setShowModal(true)}>
            Crear
          </CButton>
        </div>
      </CCard>
    </>
  )
}

export default Productos
