import { cilPrint } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
  CNav,
  CNavItem,
  CNavLink,
  CRow,
  CTabContent,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CTabPane,
} from '@coreui/react'
import { Typography } from '@mui/joy'
import React from 'react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useReactToPrint } from 'react-to-print'
let formatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 1,
})

const safeFormat = (val) => {
  try {
    const num = Number(val);
    return isNaN(num) ? formatter.format(0) : formatter.format(num);
  } catch (e) {
    return formatter.format(0);
  }
}

const MapProductsSold = (transactions) => {
  let products = {}
  let total = 0
  if (!Array.isArray(transactions)) return [products, total]
  transactions.forEach((transaction) => {
    Array.isArray(transaction.products) && transaction.products.forEach((product) => {
      if (products[product.product_id]) {
        products[product.product_id].quantity += product.quantity
        products[product.product_id].subtotal += product.subtotal
        total += product.subtotal
      } else {
        products[product.product_id] = {
          name: product.product_name,
          quantity: product.quantity,
          subtotal: product.subtotal,
        }
        total += product.subtotal
      }
    })
  })
  return [products, total]
}

const Session = () => {
  const [sessionInfo, setSessionInfo] = React.useState(false)
  const [transactions, setTransactions] = React.useState([])
  const [showTransactions, setShowTransactions] = React.useState(false)
  const [selectedTransaction, setSelectedTransaction] = React.useState(false)
  const [productsSold, setProductsSold] = React.useState([{}, 0])
  const componentRef = React.useRef()
  const [activeKey, setActiveKey] = React.useState(1)
  const business = useSelector((state) => state.business)
  const [turnsBySession, setTurnsBySession] = React.useState({})


  const params = useParams()

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: `Sesion_${(sessionInfo && sessionInfo.opened_at) ? new Date(sessionInfo.opened_at).toLocaleDateString().replace(/\//g, '-') : 'reporte'}`,
  })

  const handlePrintTransaction = async () => {
    try {
      console.log('REACT: handlePrintTransaction called')
      if (!selectedTransaction) {
        console.log('REACT: No transaction selected')
        return
      }
      console.log('REACT: Generating receipt for thermal printer...')
      let receipt = await window.api.generateReceipt({ ...selectedTransaction, business })
      console.log('REACT: Receipt generated, calling createPDF (thermal printer)')
      window.api.createPDF(receipt)
      window.api.createPDF(receipt) // Double print as requested by user
      console.log('REACT: createPDF called twice')
    } catch (error) {
      console.error('REACT: Print error', error)
    }
  }



  React.useEffect(() => {
    if (!sessionInfo?._id) return;

    window.api.Turns.getTurnBySessionId(sessionInfo._id).then((data) => {
      // Get transactions to calculate rooms per turn
      window.api.Transactions.getTransactionsBySession(sessionInfo._id).then((allTransactions) => {
        let total_time = 0;
        let total_products = 0;
        let total_price = 0;

        for (let i = 0; i < data.length; i++) {
          data[i].total_time_cost = data[i].total_time_cost - total_time
          data[i].total_products_cost = data[i].total_products_cost - total_products
          data[i].total_price = data[i].total_price - total_price

          // Calculate rooms managed in this turn
          const turnStart = i === 0 ? new Date(sessionInfo.opened_at) : new Date(data[i - 1].closed_at)
          const turnEnd = new Date(data[i].closed_at)

          data[i].rooms_count = allTransactions.filter(t =>
            t.closed_at &&
            new Date(t.closed_at) >= turnStart &&
            new Date(t.closed_at) <= turnEnd
          ).length

          total_time += data[i].total_time_cost
          total_products += data[i].total_products_cost
          total_price += data[i].total_price
        }

        setTurnsBySession(data)
      })
    })
  }, [sessionInfo])


  const handleShowTransactions = (transactions) => {
    setShowTransactions(true)
    setSelectedTransaction(transactions)
  }

  React.useEffect(() => {
    if (params.id) {
      window.api.Sessions.getSessionById(params.id).then((session) => {
        if (session && session.length > 0) {
          setSessionInfo(session[0])
        } else {
          setSessionInfo(undefined) // Triggers 'Sesión no encontrada' in header
        }
      }).catch(err => {
        console.error("Error fetching session:", err);
        setSessionInfo(undefined);
      })
    }
  }, [params.id])

  React.useEffect(() => {
    window.api.Transactions.getTransactionsBySession(params.id).then((transactions) => {
      setProductsSold(MapProductsSold(transactions))
      setTransactions(transactions)
    })
  }, [])

  return (
    <CRow ref={componentRef}>
      <CCol xs>
        <CCard className="mb-4" id="card-session-detail">
          <CCardHeader>{(sessionInfo && sessionInfo.opened_at) ? new Date(sessionInfo.opened_at).toLocaleDateString() : (sessionInfo === undefined ? 'Sesión no encontrada' : 'Cargando...')}</CCardHeader>
          {sessionInfo && (
            <CCardBody>
              <CRow className="mb-3">
                <CCol xs={6}>
                  <Typography level="h2" fontSize="xl" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                    Reporte de Sesion
                  </Typography>
                </CCol>
                <CCol xs={6}>
                  <Typography textAlign="right" level="h2" fontSize="xl" sx={{ mb: 0.5 }}>
                    {safeFormat(sessionInfo.total_price)}
                  </Typography>
                </CCol>
              </CRow>
              <CRow>
                <CCol xs={3} style={{ padding: '10px 10px' }}>
                  <div>
                    <strong>
                      <span>Apertura</span>
                    </strong>
                  </div>
                </CCol>
                <CCol xs={3} style={{ padding: '10px 10px' }}>
                  <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                    {sessionInfo.opened_at ? new Date(sessionInfo.opened_at).toLocaleString() : 'N/A'}
                  </div>
                </CCol>
                <CCol xs={3} style={{ padding: '10px 10px' }}>
                  <div>
                    <strong>
                      <span>Cierre</span>
                    </strong>
                  </div>
                </CCol>
                <CCol xs={3} style={{ padding: '10px 10px' }}>
                  <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                    {sessionInfo.closed_at ? new Date(sessionInfo.closed_at).toLocaleString() : 'SIN CERRAR'}
                  </div>
                </CCol>
                <CCol xs={3} style={{ padding: '10px 10px' }}>
                  <div>
                    <strong>
                      <span>Habitaciones</span>
                    </strong>
                  </div>
                </CCol>
                <CCol xs={3} style={{ padding: '10px 10px' }}>
                  <div style={{ borderLeft: '1px solid #eee' }}>
                    <span className="px-3">{safeFormat(sessionInfo.total_time_cost)}</span>
                  </div>
                </CCol>
                <CCol xs={3} style={{ padding: '10px 10px' }}>
                  <div>
                    <strong>
                      <span>Venta de productos</span>
                    </strong>
                  </div>
                </CCol>
                <CCol xs={3} style={{ padding: '10px 10px' }}>
                  <div style={{ borderLeft: '1px solid #eee' }}>
                    <span className="px-3">
                      {safeFormat(sessionInfo.total_products_cost)}
                    </span>
                  </div>
                </CCol>
              </CRow>
              <CRow>
                <CCol xs={12}>
                  <Typography textAlign="center" level="h2" fontSize="xl" sx={{ margin: 3 }}>
                    Transacciones
                  </Typography>
                </CCol>
              </CRow>
              <CNav variant="tabs" role="tablist">
                <CNavItem>
                  <CNavLink active={activeKey === 1} style={{ cursor: "pointer" }} onClick={() => setActiveKey(1)}>
                    Ventas
                  </CNavLink>
                </CNavItem>
                <CNavItem>
                  <CNavLink active={activeKey === 2} style={{ cursor: "pointer" }} onClick={() => setActiveKey(2)}>
                    Productos
                  </CNavLink>
                </CNavItem>
                <CNavItem>
                  <CNavLink active={activeKey === 3} style={{ cursor: "pointer" }} onClick={() => setActiveKey(3)}>
                    Turnos
                  </CNavLink>
                </CNavItem>
              </CNav>
              <CTabContent>
                <CTabPane role="tabpanel" aria-labelledby="home-tab" visible={activeKey === 1}>
                  <CTable align="middle" className="mb-0 border" hover responsive>
                    <CTableHead color="light">
                      <CTableRow>
                        <CTableHeaderCell className="text-center">Habitacion</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Apertura</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Cierre</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Tiempo</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Subtotal</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {transactions.map((item, index) => (
                        <CTableRow

                          style={{ cursor: 'pointer' }}
                          onClick={() => item.closed_at && handleShowTransactions(item)}
                          key={index}
                        >
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.room_name || item.room_serial || 'Habitación ' + item.room_id}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.opened_at && !isNaN(new Date(item.opened_at).getTime()) ? new Date(item.opened_at).toLocaleString() : 'N/A'}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.closed_at && !isNaN(new Date(item.closed_at).getTime()) ? new Date(item.closed_at).toLocaleString() : null}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              {item.time_details && item.total_time_cost > 0 ? (
                                <React.Fragment>
                                  <span>{item.time_details[0] === 0 ? 1 : item.time_details[0]} {item.time_details[0] < 2 ? "Hora" : "Horas"}</span>
                                  <br />
                                  <span>{item.time_details[2]} Fracciones</span>
                                </React.Fragment>
                              ) : (
                                item.status === 'closed' ? <span>Sin Cobrar</span> : <span>Abierta</span>
                              )}
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="clearfix">
                              <small className="text-medium-emphasis">
                                {safeFormat(item.total_price)}
                              </small>
                            </div>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                      <CTableRow style={{ fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>
                        <CTableDataCell colSpan="4" className="text-end">
                          <div className="small">
                            <span>Habitaciones Usadas:</span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small">
                            <span>{transactions.filter(t => t.closed_at).length}</span>
                          </div>
                        </CTableDataCell>
                      </CTableRow>
                    </CTableBody>
                  </CTable>
                </CTabPane>
                <CTabPane
                  role="tabpanel"
                  aria-labelledby="profile-tab"
                  visible={activeKey === 2}
                >
                  <CTable align="middle" className="mb-0 border" hover responsive>
                    <CTableHead color="light">
                      <CTableRow>
                        <CTableHeaderCell className="text-center">Producto</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Cantidad</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Subtotal</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {Object.values(productsSold[0]).map((item, index) => (
                        <CTableRow
                          key={index}
                          style={{ cursor: 'pointer' }}
                        >
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.name}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.quantity}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{safeFormat(item.subtotal)}</span>
                            </div>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                      <CTableRow
                        style={{ cursor: 'pointer' }}
                      >
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span style={{ fontWeight: "bold" }}>TOTAL</span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span></span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span style={{ fontWeight: "bold" }}>{safeFormat(productsSold[1])}</span>
                          </div>
                        </CTableDataCell>
                      </CTableRow>
                    </CTableBody>
                  </CTable>
                </CTabPane>
                <CTabPane
                  role="tabpanel"
                  aria-labelledby="profile-tab"
                  visible={activeKey === 3}
                >
                  <CTable align="middle" className="mb-0 border" hover responsive>
                    <CTableHead color="light">
                      <CTableRow>
                        <CTableHeaderCell className="text-center">Operador</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Habitaciones</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Hora</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Productos</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Tiempo</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Total</CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>
                    <CTableBody>
                      {Object.values(turnsBySession).map((item, index) => (
                        <CTableRow
                          key={index}
                          style={{ cursor: 'pointer' }}
                        >
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.operator_name}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.rooms_count || 0}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{new Date(item.closed_at).toLocaleString()}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{formatter.format(item.total_products_cost)}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{formatter.format(item.total_time_cost)}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{safeFormat(item.total_price)}</span>
                            </div>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>
                </CTabPane>
              </CTabContent>
            </CCardBody>
          )}
          <CButton onClick={handlePrint} style={{ width: 130, margin: 10 }} className="mx-auto">
            <CIcon icon={cilPrint} /> IMPRIMIR
          </CButton>
        </CCard>
        <CModal visible={showTransactions} size="xl" onClose={() => setShowTransactions(false)}>
          <CModalHeader>
            <CModalTitle>Transaccion</CModalTitle>
          </CModalHeader>
          {selectedTransaction && (
            <CModalBody>
              <CRow>
                <h6>DETALLES:</h6>
              </CRow>
              <CRow>
                <CCol xs={12} md={3}>
                  <strong>Apertura: </strong> <br />
                  <span>
                    {selectedTransaction.opened_at && !isNaN(new Date(selectedTransaction.opened_at).getTime())
                      ? new Date(selectedTransaction.opened_at).toLocaleString()
                      : 'N/A'}
                  </span>
                </CCol>
                <CCol xs={12} md={3}>
                  <strong>Tiempo: </strong> <br />
                  <span>
                    {Array.isArray(selectedTransaction.time_details) && selectedTransaction.time_details.length >= 2
                      ? `${selectedTransaction.time_details[0]} horas y ${selectedTransaction.time_details[1]} minutos`
                      : '0 horas y 0 minutos'}
                  </span>
                </CCol>
                <CCol xs={12} md={3}>
                  <strong>Valor Tiempo: </strong> <br />
                  {<span>{formatter.format(selectedTransaction.total_time_cost)}</span>}
                </CCol>
                <CCol xs={12} md={3}>
                  <strong>Valor Consumo: </strong> <br />
                  <span>{formatter.format(selectedTransaction.total_products_cost)}</span>
                </CCol>
              </CRow>

              {selectedTransaction.products.length > 0 && (
                <React.Fragment>
                  <CRow className="mt-3 text-center">
                    <h6>PRODUCTOS CONSUMIDOS:</h6>
                  </CRow>
                  <CRow className="mt-2 text-center">
                    <CTable align="middle" className="mb-0 border" hover responsive>
                      <CTableHead color="light">
                        <CTableRow>
                          <CTableHeaderCell className="text-center">Producto</CTableHeaderCell>
                          <CTableHeaderCell className="text-center">Cantidad</CTableHeaderCell>
                          <CTableHeaderCell className="text-center">Precio</CTableHeaderCell>
                          <CTableHeaderCell className="text-center">Subtotal</CTableHeaderCell>
                        </CTableRow>
                      </CTableHead>
                      <CTableBody>
                        {selectedTransaction.products.map((item, index) => (
                          <CTableRow
                            key={index}
                            style={{ cursor: 'pointer' }}
                          >
                            <CTableDataCell className="text-center">
                              <div className="small text-medium-emphasis">
                                <span>{item.product_name}</span>
                              </div>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <div className="small text-medium-emphasis">
                                <span>{item.quantity}</span>
                              </div>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <div className="small text-medium-emphasis">
                                <span>{formatter.format(item.price)}</span>
                              </div>
                            </CTableDataCell>
                            <CTableDataCell className="text-center">
                              <div className="clearfix">
                                <small className="text-medium-emphasis">
                                  {formatter.format(item.subtotal)}
                                </small>
                              </div>
                            </CTableDataCell>
                          </CTableRow>
                        ))}
                      </CTableBody>
                    </CTable>
                  </CRow>
                </React.Fragment>
              )}
              <Typography textAlign="left" level="h2" fontSize="m" sx={{ mb: 0.5, mt: 5 }}>
                Total: {formatter.format(selectedTransaction.total_price)}
              </Typography>
              <CForm>
                <CRow style={{ textAlign: 'right' }}>
                  <CButton style={{ width: 130, margin: 10 }} onClick={handlePrintTransaction} className="mx-auto">
                    <CIcon icon={cilPrint} /> IMPRIMIR
                  </CButton>
                </CRow>
              </CForm>
            </CModalBody>
          )}
        </CModal>
      </CCol>
    </CRow>
  )
}

export default Session
