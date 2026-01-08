import React from 'react'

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
import CIcon from '@coreui/icons-react'
import { cilPrint } from '@coreui/icons'
import { Typography } from '@mui/joy'
import { useSelector } from 'react-redux'

let formatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 1,
})

const MapProductsSold = (transactions) => {
  let products = {}
  let total = 0
  transactions.forEach((transaction) => {
    transaction.products && transaction.products.forEach((product) => {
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

const Today = () => {
  const [transactions, setTransactions] = React.useState([])
  const [showTransactions, setShowTransactions] = React.useState(false)
  const [selectedTransaction, setSelectedTransaction] = React.useState(false)
  const [productsSold, setProductsSold] = React.useState([{}, 0])
  const [sessionInfo, setSessionInfo] = React.useState({})
  const [activeKey, setActiveKey] = React.useState(1)
  const [turnsBySession, setTurnsBySession] = React.useState({})
  const [totalMoney, setTotalMoney] = React.useState({})

  React.useEffect(() => {
    window.api.Turns.getTurnBySessionId(sessionInfo._id).then((data) => {
      let total_time = 0;
      let total_products = 0;
      let total_price = 0;
      let total_transaction_count = 0;
      for (let i = 0; i < data.length; i++) {
        data[i].total_time_cost = data[i].total_time_cost - total_time
        data[i].total_products_cost = data[i].total_products_cost - total_products
        data[i].total_price = data[i].total_price - total_price
        data[i].transaction_count = data[i].transaction_count - total_transaction_count
        total_time += data[i].total_time_cost
        total_products += data[i].total_products_cost
        total_price += data[i].total_price
        total_transaction_count += data[i].transaction_count
      }
      setTotalMoney({ total_time, total_products, total_price, total_transaction_count })
      setTurnsBySession(data)
    })
  }, [sessionInfo])

  const business = useSelector((state) => state.business)

  const handleShowTransactions = (item) => {
    setShowTransactions(true)
    setSelectedTransaction(item)
  }

  React.useEffect(() => {
    window.api.Sessions.getSessionStatus().then(async (sessions) => {
      if (sessions.length > 0) {
        setSessionInfo(sessions[0])
        window.api.Transactions.getTransactionsBySession(sessions[0]._id).then((data) => {
          setProductsSold(MapProductsSold(data))
          setTransactions(data)
        })
      }
    })
  }, [])
  const printTransaction = async () => {
    try {
      console.log('Printing (History): generating receipt data...', selectedTransaction);
      let receipt = await window.api.generateReceipt({ ...selectedTransaction, business })
      console.log('Printing (History): receipt generated:', receipt);
      window.api.createPDF(receipt)
      window.api.createPDF(receipt) // Double print as requested by user
    } catch (e) {
      console.error('Error printing history:', e);
    }
  }
  return (
    <>
      <CRow>
        <CCol xs>
          <CCard className="mb-4">
            <CCardHeader>Ventas Realizadas</CCardHeader>
            <CCardBody>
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
                          v-for="item in tableItems"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            item.closed_at && handleShowTransactions(item)
                          }}
                          key={index}
                        >
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.room_name}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.opened_at ? new Date(item.opened_at).toLocaleString() : 'N/A'}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.closed_at ? new Date(item.closed_at).toLocaleString() : null}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              {(item.time_details && item.total_time_cost) > 0 ? (
                                <React.Fragment>
                                  <span>
                                    {item.time_details ? item.time_details[0] : 0}{' '}
                                    {(item.time_details ? item.time_details[0] : 0) < 2 ? 'Hora' : 'Horas'}
                                  </span>
                                  <br />
                                  <span>{item.time_details ? item.time_details[2] : 0} Fracciones</span>
                                </React.Fragment>
                              ) : item.status === 'closed' ? (
                                <span>Sin Cobrar</span>
                              ) : (
                                <span>Abierta</span>
                              )}
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="clearfix">
                              <small className="text-medium-emphasis">
                                {formatter.format(item.total_price)}
                              </small>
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
                            <span></span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span style={{ fontWeight: "bold" }}>Habitaciones: {transactions.length}</span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span style={{ fontWeight: "bold" }}>{formatter.format(transactions.reduce((acc, curr) => acc + (curr.total_price || 0), 0))}</span>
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
                              <span>{formatter.format(item.subtotal)}</span>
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
                            <span style={{ fontWeight: "bold" }}>{formatter.format(productsSold[1])}</span>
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
                        <CTableHeaderCell className="text-center">Hora</CTableHeaderCell>
                        <CTableHeaderCell className="text-center">Numero de Ventas</CTableHeaderCell>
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
                              <span>{new Date(item.closed_at).toLocaleString()}</span>
                            </div>
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div className="small text-medium-emphasis">
                              <span>{item.transaction_count}</span>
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
                              <span>{formatter.format(item.total_price)}</span>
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
                            <span>{new Date().toLocaleString()}</span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span style={{ fontWeight: "bold" }}>{totalMoney.total_transaction_count}</span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span>{formatter.format(totalMoney.total_products)}</span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span>{formatter.format(totalMoney.total_time)}</span>
                          </div>
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div className="small text-medium-emphasis">
                            <span>{formatter.format(totalMoney.total_price)}</span>
                          </div>
                        </CTableDataCell>
                      </CTableRow>
                    </CTableBody>
                  </CTable>
                </CTabPane>
              </CTabContent>
            </CCardBody>
          </CCard>
        </CCol>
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
                  {selectedTransaction && (
                    <span>{new Date(selectedTransaction.opened_at).toLocaleString()}</span>
                  )}
                </CCol>
                <CCol xs={12} md={3}>
                  <strong>Tiempo: </strong> <br />
                  {
                    <span>
                      {selectedTransaction.time_details[0]} horas y{' '}
                      {selectedTransaction.time_details[1]} minutos{' '}
                    </span>
                  }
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
                            v-for="item in tableItems"
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleShowTransactions(item)}
                            key={index}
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
              <Typography textAlign="rleft" level="h2" fontSize="m" sx={{ mb: 0.5, mt: 5 }}>
                Total: {formatter.format(selectedTransaction.total_price)}
              </Typography>
              <CForm>
                <CRow style={{ textAlign: 'right' }}>
                  <CButton
                    style={{ width: 130, margin: 10 }}
                    onClick={printTransaction}
                    className="mx-auto"
                  >
                    <CIcon icon={cilPrint} /> IMPRIMIR
                  </CButton>
                </CRow>
              </CForm>
            </CModalBody>
          )}
        </CModal>
      </CRow>
    </>
  )
}

export default Today
