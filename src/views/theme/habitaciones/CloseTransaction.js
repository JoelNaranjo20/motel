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
import { useSelector } from 'react-redux';

let formatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 1,
})

const zeroPad = (num, places) => String(num).padStart(places, '0')

export default function CloseTransaction({ show, setShowModal, transaction, room, openRoom }) {
  const [newDate] = React.useState(new Date())
  const [productosComprados, setProductosComprados] = React.useState(transaction.products || [])
  const [products, setProducts] = React.useState([])
  const [totalCosumo, setTotalConsumo] = React.useState(0)
  const [config, setConfig] = React.useState({
  })
  const business = useSelector((state) => state.business)

  const calculateTimeDiference = (date1, date2) => {
    let timeDiff = Math.abs(date2.getTime() - date1.getTime())
    let diffHours = Math.floor(timeDiff / (1000 * 3600))
    let diffMinutes = Math.ceil((timeDiff % (1000 * 3600)) / (1000 * 60))

    // Default values if config is not yet loaded
    const hourValue = config.hour_value ? parseInt(config.hour_value) : 0;
    const fractionTime = config.fraction_time ? parseFloat(config.fraction_time) : 15; // default 15 if missing
    const fractionValue = config.fraction_value ? parseInt(config.fraction_value) : 0;

    let cost = diffHours * hourValue + Math.floor(diffMinutes / fractionTime) * fractionValue
    let numberOfFractions = Math.floor(diffMinutes / fractionTime)

    // Logic for first hour and explicit 5 minute check
    if (diffHours === 0) {
      if (diffMinutes > 5) {
        cost = hourValue
      } else {
        cost = 0
        numberOfFractions = 0
      }
    }

    // Ensure numberOfFractions is correctly reported for hours > 0
    if (diffHours > 0) {
      numberOfFractions = Math.floor(diffMinutes / fractionTime)
    }

    return [diffHours, diffMinutes, numberOfFractions, cost]
  }

  const timeValues = calculateTimeDiference(new Date(transaction.opened_at), newDate)

  const handleAddProduct = () => {
    setProductosComprados([
      ...productosComprados,
      { product_id: '', price: 0, quantity: 0, transaction_id: transaction._id, subtotal: 0, product_name: '' },
    ])
  }

  const handleSave = () => {
    let products = productosComprados.filter(
      (product) => product.product_id !== '' && product.quantity !== 0,
    )
    window.api.Sales.createSale(products).then((result) => {
      window.api.Transactions.closeTransaction(transaction._id, {
        products: products,
      }).then((result) => {
        if (result > 0) {
          setShowModal(false)
        }
      })
    })
  }

  React.useEffect(() => {
    const getProducts = async () => {
      let result = await window.api.Products.getProducts()
      setProducts(result)
    }
    getProducts()
  }, [show])

  React.useEffect(() => {
    window.api.Configuration.getConfigurationById(room.config_id).then((data) => {
      if (data.length > 0) {
        setConfig(data[0])
      }
    })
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
      newProducts[index].product_id = value._id
      newProducts[index].price = parseInt(value.price)
      newProducts[index].product_name = value.name
      newProducts[index].subtotal = parseInt(newProducts[index].price * newProducts[index].quantity)
      setProductosComprados(newProducts)
    } else {
      let newProducts = [...productosComprados]
      newProducts[index] = { product_id: '', price: 0, quantity: 0, transaction_id: transaction._id, subtotal: 0 }
      setProductosComprados(newProducts)
    }
  }

  const handleChangeQuantity = (e, index) => {
    let newProducts = [...productosComprados]
    newProducts[index].quantity = e.target.value ? parseInt(e.target.value) : ""
    newProducts[index].subtotal = parseInt(newProducts[index].price * (newProducts[index].quantity || 0))
    setProductosComprados(newProducts)
  }

  const handleSubmit = async (data) => {
    data.preventDefault()
    let products = productosComprados.filter(
      (product) => product.product_id !== '' && product.quantity !== 0,
    )
    let total_products_cost = 0
    let time_cost = timeValues[3]
    products.forEach((product) => {
      product.quantity = parseInt(product.quantity)
      total_products_cost += parseInt(product.price * product.quantity)
    })
    if (time_cost === 0 && total_products_cost === 0) {
      await window.api.Transactions.deleteTransaction(transaction._id)
      await window.api.Rooms.setRoomStatus(room._id, 'available')
      openRoom(room)
      return
    }
    let total_cost = parseInt(time_cost + total_products_cost)
    window.api.Sales.createSale(products).then(async (result) => {
      let transactionToClose = {
        status: 'closed',
        total_price: total_cost,
        total_products_cost,
        total_time_cost: time_cost,
        closed_at: newDate,
        products: products,
        time_details: timeValues,
        config: config
      }
      window.api.Transactions.closeTransaction(transaction._id, transactionToClose).then(async (result) => {
        try {
          console.log("Printing: generating receipt data...");
          const receiptData = { ...transaction, ...transactionToClose, room_serial: room.serial, business: business };
          let receipt = await window.api.generateReceipt(receiptData);
          console.log("Printing: receipt generated by main process:", receipt);
          window.api.createPDF(receipt);
          window.api.createPDF(receipt); // Double print as requested
        } catch (e) {
          console.error("Error generating/printing receipt:", e)
        }
        window.api.Rooms.setRoomStatus(room._id, 'closing').then((result) => {
          if (result > 0) {
            openRoom(room)
          }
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
            {newDate && <span>{zeroPad(timeValues[0])}:{zeroPad(timeValues[1])}</span>}
          </CCol>
          <CCol xs={12} md={3}>
            <strong>Valor Tiempo: </strong> <br />
            {newDate && (
              <span>
                {formatter.format(timeValues[3])}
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
              <Autocomplete color='dark' slotProps={{ listbox: { sx: { zIndex: 99999 } } }} isOptionEqualToValue={(option, value) => option._id === value.product_id} style={{ border: "1px solid #b1b7c1", color: "09f" }} value={{ product_id: product.product_id, name: product.product_name }} variant='soft' onChange={(e, value) => handleChangeProduct(e, value, index)} options={products} getOptionLabel={(option) => option.name} />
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
          <CRow style={{ textAlign: 'center' }}>
            <CCol xs={3}>
            </CCol>
            <CCol xs={3} style={{ textAlign: "right" }}>
              <CButton color="success" onClick={handleSave} style={{ width: 100, margin: 10 }} className="">
                Guardar
              </CButton>
            </CCol>
            <CCol xs={3}>
              <CButton onClick={handleSubmit} style={{ width: 100, margin: 10 }} className="">
                Cobrar
              </CButton>
            </CCol>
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
  openRoom: PropTypes.func,
}
