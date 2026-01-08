import React from 'react'

import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CProgress,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPrint } from '@coreui/icons'
import { useNavigate } from 'react-router'
import { Calendar, DateRangePicker } from 'react-date-range'
import CustomStaticRanges from './CustomStaticRanges'
import {
  endOfDay,
  startOfDay,
} from "date-fns";
import { useSelector } from 'react-redux'

let formatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 1,
})

const dayOfTheWeeks = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

const Dashboard = () => {
  const [dataPerWeek, setDataPerWeek] = React.useState({})
  const [deleting] = React.useState(false)
  const [monthData, setMonthData] = React.useState({})
  const [weekTransactions, setWeekTransactions] = React.useState([])
  const [sessionsOfMonth, setSessionsOfMonth] = React.useState([])
  const [modal, setModal] = React.useState(false)
  const [deleteModal, setDeleteModal] = React.useState(false)
  const [dateToDelete, setDateToDelete] = React.useState(new Date())
  const [showConfirmDelete, setShowConfirmDelete] = React.useState(false)
  const [state, setState] = React.useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: 'selection',
    },
  ])

  const isAdmin = useSelector((state) => state.isAdmin)

  const handleConfirmDelete = () => {
    window.api.Transactions.deleteTransactionsByDate(dateToDelete).then((data) => {
      window.api.Sessions.deleteSessionsByDate(dateToDelete).then((data) => {
        setShowConfirmDelete(false)
        setDeleteModal(false)
      })
    })
  }

  const enrichSessions = async (sessions) => {
    return await Promise.all(sessions.map(async (session) => {
      const turns = await window.api.Turns.getTurnBySessionId(session._id)
      const transactions = await window.api.Transactions.getTransactionsBySession(session._id)
      return {
        ...session,
        operator_name: turns.length > 0 ? turns[0].operator_name : 'N/A',
        room_count: transactions.filter(t => t.closed_at).length
      }
    }))
  }

  const handleSelect = () => {
    const range = state[0]
    window.api.Sessions.getSessionByRange(range.startDate, range.endDate).then(async (data) => {
      const enriched = await enrichSessions(data)
      setSessionsOfMonth(enriched)
      setModal(false)
    })
  }

  const handleChangeRange = (item) => {
    item.selection.startDate = startOfDay(item.selection.startDate)
    item.selection.endDate = endOfDay(item.selection.endDate)
    setState([item.selection])
  }

  React.useEffect(() => {
    console.log(window.api.SerialPort)
  }, [])

  const navigate = useNavigate()

  React.useEffect(() => {
    window.api.Sessions.getSessionsOfTheMonth().then(async (data) => {
      const enrichedSessions = await enrichSessions(data)
      setSessionsOfMonth(enrichedSessions)
      let dataPerDayOfMonth = {
        total_products_cost: 0,
        total_time_cost: 0,
        total_price: 0,
      }
      for (let i = 0; i < data.length; i++) {
        dataPerDayOfMonth.total_products_cost = parseInt(
          dataPerDayOfMonth.total_products_cost + data[i].total_products_cost,
        )
        dataPerDayOfMonth.total_time_cost = parseInt(
          dataPerDayOfMonth.total_time_cost + data[i].total_time_cost,
        )
        dataPerDayOfMonth.total_price = parseInt(
          dataPerDayOfMonth.total_price + data[i].total_price,
        )
      }
      setMonthData(dataPerDayOfMonth)
    })
  }, [])

  React.useEffect(() => {
    window.api.Transactions.getTransactionsOfTheWeek().then((data) => {
      setWeekTransactions(data)
      let dataPerDayOfWeek = {}
      for (let i = 0; i < data.length; i++) {
        let date = new Date(data[i].opened_at)
        let dayOfWeek = date.getDay()
        if (dataPerDayOfWeek[dayOfTheWeeks[dayOfWeek]]) {
          dataPerDayOfWeek[dayOfTheWeeks[dayOfWeek]].total_price =
            parseInt(dataPerDayOfWeek[dayOfTheWeeks[dayOfWeek]].total_price) +
            parseInt(data[i].total_price)
          dataPerDayOfWeek[dayOfTheWeeks[dayOfWeek]].total_products_cost =
            parseInt(dataPerDayOfWeek[dayOfTheWeeks[dayOfWeek]].total_products_cost) +
            parseInt(data[i].total_products_cost)
          dataPerDayOfWeek[dayOfTheWeeks[dayOfWeek]].total_time_costs =
            parseInt(dataPerDayOfWeek[dayOfTheWeeks[dayOfWeek]].total_time_costs) +
            parseInt(data[i].total_time_cost)
        } else {
          dataPerDayOfWeek[dayOfTheWeeks[dayOfWeek]] = {
            total_price: parseInt(data[i].total_price),
            total_products_cost: parseInt(data[i].total_products_cost),
            total_time_costs: parseInt(data[i].total_time_cost),
          }
        }
      }
      setDataPerWeek(dataPerDayOfWeek)
    })
  }, [])

  return (
    <>
      <CRow>
        <CCol xs>
          <CCard className="mb-4">
            <CCardHeader>Ingresos Semanales/Mensuales</CCardHeader>
            <CCardBody>
              <CRow>
                <CRow>
                  <CCol sm={12}>
                    <div className="border-start border-start-4 border-start-info py-1 px-3">
                      <div className="text-medium-emphasis small">Clientes Semanales</div>
                      <div className="fs-5 fw-semibold">{weekTransactions.length}</div>
                    </div>
                  </CCol>
                  {/* <CCol sm={6}>
                    <div className="border-start border-start-4 border-start-danger py-1 px-3 mb-3">
                      <div className="text-medium-emphasis small">NO SE</div>
                      <div className="fs-5 fw-semibold">NO SE</div>
                    </div>
                  </CCol> */}
                </CRow>
                <CCol xs={12} md={6} xl={6}>
                  <hr className="mt-0" />
                  {Object.entries(dataPerWeek).map((item, index) => (
                    <div className="progress-group mb-4" key={index}>
                      <div className="progress-group-header">
                        <span className="">{item[0]}</span>
                        <span className="ms-auto fw-semibold">
                          {formatter.format(item[1].total_price)}
                        </span>
                      </div>
                      <div className="progress-group-bars">
                        <CProgress thin color="info" value={(item[1].total_price / (monthData.total_price || 1)) * 100} />
                      </div>
                    </div>
                  ))}
                </CCol>

                <CCol xs={12} md={6} xl={6}>
                  {/* <CRow>
                    <CCol sm={6}>
                      <div className="border-start border-start-4 border-start-warning py-1 px-3 mb-3">
                        <div className="text-medium-emphasis small">NO SE</div>
                        <div className="fs-5 fw-semibold">NO SE</div>
                      </div>
                    </CCol>
                    <CCol sm={6}>
                      <div className="border-start border-start-4 border-start-success py-1 px-3 mb-3">
                        <div className="text-medium-emphasis small">NO</div>
                        <div className="fs-5 fw-semibold">NO SE</div>
                      </div>
                    </CCol>
                  </CRow> */}

                  <hr className="mt-0" />

                  <div className="progress-group mb-4">
                    <div className="progress-group-header">
                      {/* <CIcon className="me-2" icon={item.icon} size="lg" /> */}
                      <span>Total Mes</span>
                      <span className="ms-auto fw-semibold">
                        {formatter.format(monthData.total_price)}
                      </span>
                    </div>
                    <div className="progress-group-bars">
                      <CProgress thin color="warning" value={100} />
                    </div>
                  </div>
                  <div className="progress-group mb-4">
                    <div className="progress-group-header">
                      {/* <CIcon className="me-2" icon={item.icon} size="lg" /> */}
                      <span>Productos</span>
                      <span className="ms-auto fw-semibold">
                        {formatter.format(monthData.total_products_cost)}
                      </span>
                    </div>
                    <div className="progress-group-bars">
                      <CProgress thin color="warning" value={100} />
                    </div>
                  </div>
                  <div className="progress-group mb-4">
                    <div className="progress-group-header">
                      {/* <CIcon className="me-2" icon={item.icon} size="lg" /> */}
                      <span>Habitaciones</span>
                      <span className="ms-auto fw-semibold">
                        {formatter.format(monthData.total_time_cost)}
                      </span>
                    </div>
                    <div className="progress-group-bars">
                      <CProgress thin color="warning" value={100} />
                    </div>
                  </div>

                  <div className="mb-5"></div>
                </CCol>
              </CRow>
              <br />
              <CRow>
                <CCol xs={12} md={6} xl={6}>
                  <CButton onClick={() => setModal(true)} color="light" className='mb-1'>
                    Filtrar
                  </CButton>
                  <CButton hidden={!isAdmin} onClick={() => setDeleteModal(true)} color="danger" className='mb-1' style={{ marginLeft: "10px" }}>
                    Eliminar
                  </CButton>
                </CCol>
              </CRow>
              <CTable align="middle" className="mb-0 border" hover responsive>
                <CTableHead color="light">
                  <CTableRow>
                    <CTableHeaderCell className="text-center">Encargado</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Habitaciones</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Apertura</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Cierre</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Total Ingreso</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Imprimir</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {sessionsOfMonth.map((item, index) => (
                    <CTableRow
                      v-for="item in tableItems"
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate('/session/' + item._id)}
                      key={index}
                    >
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">
                          <span>{item.operator_name}</span>
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">
                          <span>{item.room_count}</span>
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">
                          <span>{new Date(item.opened_at).toLocaleString()}</span>
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">
                          <span>{item.closed_at ? new Date(item.closed_at).toLocaleString() : null}</span>
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <div className="clearfix">
                          <small className="text-medium-emphasis">
                            {formatter.format(item.total_price)}
                          </small>
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <CIcon style={{ cursor: 'pointer' }} icon={cilPrint}></CIcon>
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCardBody>
          </CCard>
          <CModal visible={deleteModal} onClose={() => setDeleteModal(false)}>
            <CModalHeader closeButton>
              <CModalTitle>Seleccionar Fecha Limite</CModalTitle>
            </CModalHeader>
            <CModalBody style={{ textAlign: "center" }}>
              <CRow style={{ textAlign: "center" }}>
                <Calendar className="mx-auto" date={dateToDelete} onChange={(value) => setDateToDelete(value)} maxDate={new Date()} />
              </CRow>
            </CModalBody>
            <CModalFooter>
              <CButton color="danger" onClick={() => setShowConfirmDelete(true)}>
                Eliminar
              </CButton>
              <CButton color='warning' onClick={() => setDeleteModal(false)}>
                Cancelar
              </CButton>
            </CModalFooter>
          </CModal>
          <CModal size="sm" visible={showConfirmDelete} onClose={() => setShowConfirmDelete(false)}>
            <CModalHeader closeButton>
              <CModalTitle>Confirmar Eliminacion</CModalTitle>
            </CModalHeader>
            <CModalBody>
              <p>¿Estas seguro de eliminar todas las sesiones y transacciones anteriores a {dateToDelete.toLocaleDateString()}? Esta accion no puede deshacerse</p>
            </CModalBody>
            <CModalFooter>
              <CButton color="danger" onClick={handleConfirmDelete}>
                Eliminar
              </CButton>
              <CButton color='warning' onClick={() => {
                setShowConfirmDelete(false)
              }}>
                Cancelar
              </CButton>
            </CModalFooter>
          </CModal>
          <CModal size='lg' visible={modal} onClose={() => setModal(false)}>
            <CModalHeader closeButton>
              <CModalTitle>Seleccionar Rango de Fechas</CModalTitle>
            </CModalHeader>
            <CModalBody className='text-center'>
              <DateRangePicker
                onChange={(item) => handleChangeRange(item)}
                showSelectionPreview={true}
                maxDate={new Date()}
                moveRangeOnFirstSelection={false}
                ranges={state}
                staticRanges={CustomStaticRanges}
              />
            </CModalBody>
            <CModalFooter>
              <CButton color="primary" onClick={handleSelect}>
                Aceptar
              </CButton>
            </CModalFooter>
          </CModal>
          <CModal size='lg' visible={deleting}>
            <CModalHeader closeButton>
              <CModalTitle>Seleccionar Rango de Fechas</CModalTitle>
            </CModalHeader>
            <CModalBody className='text-center'>
              <DateRangePicker
                onChange={(item) => handleChangeRange(item)}
                showSelectionPreview={true}
                maxDate={new Date()}
                moveRangeOnFirstSelection={false}
                ranges={state}
                staticRanges={CustomStaticRanges}
              />
            </CModalBody>
            <CModalFooter>
              <CButton color="primary" onClick={handleSelect}>
                Aceptar
              </CButton>
            </CModalFooter>
          </CModal>
        </CCol>
      </CRow>
    </>
  )
}

export default Dashboard
