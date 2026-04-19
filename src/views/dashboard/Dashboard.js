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

import { CChartBar } from '@coreui/react-chartjs'

const dayOfTheWeeks = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

const Dashboard = () => {
  const [dataPerWeek, setDataPerWeek] = React.useState({})
  const [deleting] = React.useState(false)
  const [monthData, setMonthData] = React.useState({})
  const [weekTransactions, setWeekTransactions] = React.useState([])
  const [sessionsOfMonth, setSessionsOfMonth] = React.useState([])
  const [sessionsOfYear, setSessionsOfYear] = React.useState([])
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
  const [deleteState, setDeleteState] = React.useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: 'selection',
    },
  ])
  const [viewMode, setViewMode] = React.useState('day') // 'day', 'week', 'month'
  const [chartData, setChartData] = React.useState({ labels: [], datasets: [] })

  const isAdmin = useSelector((state) => state.isAdmin)

  const handleConfirmDelete = () => {
    const range = deleteState[0]
    window.api.Transactions.deleteTransactionsByDate(range.startDate, range.endDate).then((data) => {
      window.api.Sessions.deleteSessionsByDate(range.startDate, range.endDate).then((data) => {
        window.api.Turns.deleteTurnsByDate(range.startDate, range.endDate).then((data) => {
          setShowConfirmDelete(false)
          setDeleteModal(false)
          // Refresh data
          window.location.reload()
        })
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

  const handleChangeDeleteRange = (item) => {
    item.selection.startDate = startOfDay(item.selection.startDate)
    item.selection.endDate = endOfDay(item.selection.endDate)
    setDeleteState([item.selection])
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

    window.api.Sessions.getSessionsOfYear().then((data) => {
      setSessionsOfYear(data)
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

  React.useEffect(() => {
    if (viewMode === 'day') {
      setChartData({
        labels: dayOfTheWeeks,
        datasets: [
          {
            label: 'Ingresos por Día',
            backgroundColor: '#3399FF',
            data: dayOfTheWeeks.map((day) => dataPerWeek[day]?.total_price || 0),
          },
        ],
      })
    } else if (viewMode === 'week') {
      // Aggregate sessionsOfMonth by week (rough approximation for now)
      const weeks = ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4', 'Semana 5']
      const dataPerWeekOfMonth = [0, 0, 0, 0, 0]
      sessionsOfMonth.forEach((s) => {
        const date = new Date(s.opened_at)
        const weekNum = Math.floor((date.getDate() - 1) / 7)
        if (weekNum >= 0 && weekNum < 5) {
          dataPerWeekOfMonth[weekNum] += s.total_price || 0
        }
      })
      setChartData({
        labels: weeks,
        datasets: [
          {
            label: 'Ingresos por Semana',
            backgroundColor: '#4bccbc',
            data: dataPerWeekOfMonth,
          },
        ],
      })
    } else if (viewMode === 'month') {
      // Aggregate sessionsOfYear
      const months = [
        'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
        'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
      ]
      const dataPerMonth = new Array(12).fill(0)
      sessionsOfYear.forEach((s) => {
        const date = new Date(s.opened_at)
        dataPerMonth[date.getMonth()] += s.total_price || 0
      })
      setChartData({
        labels: months,
        datasets: [
          {
            label: 'Ingresos por Mes',
            backgroundColor: '#f9b115',
            data: dataPerMonth,
          },
        ],
      })
    }
  }, [viewMode, dataPerWeek, sessionsOfMonth, sessionsOfYear])

  return (
    <>
      <CRow>
        {/* Left Column: Operational Summary */}
        <CCol xs={12} md={4}>
          <CCard className="mb-4">
            <CCardHeader>Resumen Operativo</CCardHeader>
            <CCardBody>
              <div className="border-start border-start-4 border-start-info py-1 px-3 mb-3">
                <div className="text-medium-emphasis small">Clientes Semanales</div>
                <div className="fs-5 fw-semibold">{weekTransactions.length}</div>
              </div>

              <hr />

              <div className="progress-group mb-4">
                <div className="progress-group-header">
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
                  <span>Habitaciones</span>
                  <span className="ms-auto fw-semibold">
                    {formatter.format(monthData.total_time_cost)}
                  </span>
                </div>
                <div className="progress-group-bars">
                  <CProgress thin color="warning" value={100} />
                </div>
              </div>

              <div className="mt-4">
                <CButton onClick={() => setModal(true)} color="light" size="sm" className="me-2">
                  Filtrar
                </CButton>
                <CButton
                  hidden={!isAdmin}
                  onClick={() => setDeleteModal(true)}
                  color="danger"
                  size="sm"
                >
                  Eliminar
                </CButton>
              </div>
            </CCardBody>
          </CCard>
        </CCol>

        {/* Right Column: Turn History */}
        <CCol xs={12} md={8}>
          <CCard className="mb-4">
            <CCardHeader>Historial de Turnos</CCardHeader>
            <CCardBody style={{ maxHeight: '500px', overflowY: 'auto' }}>
              <CTable align="middle" className="mb-0 border" hover responsive>
                <CTableHead color="light">
                  <CTableRow>
                    <CTableHeaderCell className="text-center">Encargado</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Habitaciones</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Apertura</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Cierre</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Total Ingreso</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {sessionsOfMonth.map((item, index) => (
                    <CTableRow
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate('/session/' + item._id)}
                      key={index}
                    >
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">{item.operator_name}</div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">{item.room_count}</div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">
                          {new Date(item.opened_at).toLocaleDateString()}
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">
                          {item.closed_at ? new Date(item.closed_at).toLocaleTimeString() : 'Abierto'}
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
                </CTableBody>
              </CTable>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CRow>
        {/* Main Chart - Relocated to Bottom */}
        <CCol xs={12}>
          <CCard className="mb-4">
            <CCardHeader className="d-flex justify-content-between align-items-center">
              <div>Ingresos (Análisis)</div>
              <div>
                <CButton
                  color={viewMode === 'day' ? 'primary' : 'light'}
                  size="sm"
                  className="me-1"
                  onClick={() => setViewMode('day')}
                >
                  Día
                </CButton>
                <CButton
                  color={viewMode === 'week' ? 'primary' : 'light'}
                  size="sm"
                  className="me-1"
                  onClick={() => setViewMode('week')}
                >
                  Semana
                </CButton>
                <CButton
                  color={viewMode === 'month' ? 'primary' : 'light'}
                  size="sm"
                  onClick={() => setViewMode('month')}
                >
                  Mes
                </CButton>
              </div>
            </CCardHeader>
            <CCardBody>
              <CChartBar
                style={{ height: '300px' }}
                data={chartData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: true,
                      position: 'top',
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: function (value) {
                          return formatter.format(value)
                        },
                      },
                    },
                  },
                }}
              />
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>

      <CModal visible={deleteModal} onClose={() => setDeleteModal(false)}>
        <CModalHeader closeButton>
          <CModalTitle>Seleccionar Rango a Eliminar</CModalTitle>
        </CModalHeader>
        <CModalBody style={{ textAlign: "center" }}>
          <CRow style={{ textAlign: "center" }}>
            <DateRangePicker
              className="mx-auto"
              onChange={(item) => handleChangeDeleteRange(item)}
              showSelectionPreview={true}
              maxDate={new Date()}
              moveRangeOnFirstSelection={false}
              ranges={deleteState}
              staticRanges={CustomStaticRanges}
            />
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
          <p>
            ¿Estas seguro de eliminar todas las sesiones y transacciones entre el{' '}
            {deleteState[0].startDate.toLocaleDateString()} y el{' '}
            {deleteState[0].endDate.toLocaleDateString()}? Esta accion no puede deshacerse
          </p>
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
    </>
  )
}

export default Dashboard
