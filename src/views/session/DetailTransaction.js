import {
    CButton,
    CCol,
    CForm,
    CFormInput,
    CModal,
    CModalBody,
    CModalHeader,
    CModalTitle,
    CRow,
  } from '@coreui/react'
  import React from 'react'
  import PropTypes from 'prop-types'
  import Autocomplete from '@mui/joy/Autocomplete';
  
  let formatter = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 1,
  })
  
  const costHour = 15000
  const costFraction = 2500
  
  const calculateTimeDiference = (date1, date2) => {
    //Calcular diferencia de horas y minutos entre dos fechas
    let timeDiff = Math.abs(date2.getTime() - date1.getTime())
    let diffHours = Math.floor(timeDiff / (1000 * 3600))
    let diffMinutes = Math.ceil((timeDiff % (1000 * 3600)) / (1000 * 60))
  
    //Calcular el costo de la habitacion
    let cost = diffHours * costHour + Math.floor(diffMinutes / 15) * costFraction
    //El costo cuando se consume menos de una hora es de 1 hora
    if (diffHours===0) {
      cost = costHour
    }
  
    return [`${diffHours}:${diffMinutes}`, cost]
  }
  
  export default function CloseTransaction({ show, setShowModal, transaction, room }) {
    const [newDate, setNewDate] = React.useState(null)
    const [productosComprados, setProductosComprados] = React.useState([])
    const [products, setProducts] = React.useState([])
    const [totalCosumo, setTotalConsumo] = React.useState(0)
  
    const handleAddProduct = () => {
      setProductosComprados([
        ...productosComprados,
        { product_id: '', price: 0, quantity: 0, transaction_id: transaction._id, subtotal: 0 },
      ])
    }
  
    React.useEffect(() => {
      const getProducts = async () => {
        let result = await window.api.Products.getProducts()
        setProducts(result)
      }
      getProducts()
    }, [])
  
    React.useEffect(() => {
      setNewDate(new Date())
    }, [])
  
    React.useEffect(() => {
      let total = 0
      productosComprados.forEach((product) => {
        total += product.subtotal
      })
      setTotalConsumo(total)
    }, [productosComprados])
  
    const handleChangeProduct = (e, value, index) => {
      if (value) {
        let newProducts = [...productosComprados]
        let product_selected = value
        newProducts[index].product_id = e.target.value
        newProducts[index].price = product_selected.price
        newProducts[index].product_name = product_selected.name
        newProducts[index].subtotal = newProducts[index].price * newProducts[index].quantity
        setProductosComprados(newProducts)
      } else {
        let newProducts = [...productosComprados]
        newProducts[index]= { product_id: '', price: 0, quantity: 0, transaction_id: transaction._id, subtotal: 0 }
        setProductosComprados(newProducts)
      }
    }
  
    const handleChangeQuantity = (e, index) => {
      let newProducts = [...productosComprados]
      newProducts[index].quantity = e.target.value
      newProducts[index].subtotal = newProducts[index].price * newProducts[index].quantity
      setProductosComprados(newProducts)
    }
  
    const handleSubmit = async (data) => {
      data.preventDefault()
      let products = productosComprados.filter(
        (product) => product.product_id !== '' && product.quantity !== 0,
      )
      let total_products_cost = 0
      let time_cost = calculateTimeDiference(newDate, transaction.opened_at)[1]
      products.forEach((product) => {
        product.quantity = parseInt(product.quantity)
        total_products_cost += product.price * product.quantity
      })
      let total_cost = time_cost + total_products_cost
      window.api.Sales.createSale(products).then((result) => {
        window.api.Transactions.closeTransaction(transaction._id, {
          status: 'closed',
          total_price: total_cost,
          total_products_cost,
          total_time_cost: time_cost,
          closed_at: newDate,
          products: products,
        }).then((result) => {
          window.api.Rooms.setRoomStatus(room._id, 'available').then((result) => {
            window.location.reload(true)
          })
        })
      })
    }
    return (
      <CModal visible={show} size="xl" onClose={() => setShowModal(false)}>
        <CModalHeader>
          <CModalTitle>Cerrar Transaccion: Habitacion H{room.serial}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CRow>
            <h6>DETALLES:</h6>
          </CRow>
          <CRow>
            <CCol xs={12} md={3}>
              <strong>Apertura: </strong> <br />
              <span>{transaction.opened_at.toLocaleString()}</span>
            </CCol>
            <CCol xs={12} md={3}>
              <strong>Tiempo: </strong> <br />
              {newDate && <span>{calculateTimeDiference(newDate, transaction.opened_at)[0]}</span>}
            </CCol>
            <CCol xs={12} md={3}>
              <strong>Valor Tiempo: </strong> <br />
              {newDate && (
                <span>
                  {formatter.format(calculateTimeDiference(newDate, transaction.opened_at)[1])}
                </span>
              )}
            </CCol>
            <CCol xs={12} md={3}>
              <strong>Valor Consumo: </strong> <br />
              <span>{formatter.format(totalCosumo)}</span>
            </CCol>
          </CRow>
          <CRow className="mt-3 text-center">
            <h6>PRODUCTOS CONSUMIDOS:</h6>
          </CRow>
          <CRow className="mt-2 text-center">
            <span
              onClick={handleAddProduct}
              style={{ textDecoration: 'underline', cursor: 'pointer', color: '#09f' }}
            >
              Agregar
            </span>
          </CRow>
          {productosComprados.length > 0 && (
            <CRow className="mt-2 text-center">
              <CCol xs={12} md={3}>
                <strong>Producto</strong>
              </CCol>
              <CCol xs={12} md={3}>
                <strong>Cantidad</strong>
              </CCol>
              <CCol xs={12} md={3}>
                <strong>Precio</strong>
              </CCol>
              <CCol xs={12} md={3}>
                <strong>Subtotal</strong>
              </CCol>
            </CRow>
          )}
          {productosComprados.map((product, index) => (
            <CRow key={index} className="mt-2 text-center">
              <CCol xs={12} md={3}>
                <Autocomplete style={{border: "1px solid #b1b7c1"}} variant='soft' onChange={(e, value) => handleChangeProduct(e, value, index)} options={products} getOptionLabel={(option) => option.name}/>
              </CCol>
              <CCol xs={12} md={3}>
                <CFormInput
                  name={`quantity_${index}`}
                  type="number"
                  value={product.quantity}
                  onChange={(e) => handleChangeQuantity(e, index)}
                />
              </CCol>
              <CCol xs={12} md={3}>
                <CFormInput type="number" readOnly name={`price_${index}`} value={product.price} />
              </CCol>
              <CCol xs={12} md={3}>
                <CFormInput
                  readOnly
                  type="number"
                  name={`subtotal_${index}`}
                  value={product.subtotal}
                />
              </CCol>
            </CRow>
          ))}
          <CForm onSubmit={handleSubmit}>
            <CRow style={{ textAlign: 'right' }}>
              <CButton onClick={handleSubmit} style={{ width: 80, margin: 10 }} className="mx-auto">
                Guardar
              </CButton>
            </CRow>
          </CForm>
        </CModalBody>
      </CModal>
    )
  }
  
  CloseTransaction.propTypes = {
    show: PropTypes.bool,
    transaction: PropTypes.object,
    setShowModal: PropTypes.func,
    room: PropTypes.object,
  }
  