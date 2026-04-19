import PropTypes from 'prop-types'
import React, { useEffect, useState } from 'react'
import {
  CRow,
  CCol,
  CCard,
  CCardHeader,
  CCardBody,
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CForm,
  CFormInput,
} from '@coreui/react'
import CloseTransaction from './CloseTransaction'
import { DocsLink } from 'src/components'
import { cilInputPower, cilPowerStandby } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { useNavigate } from 'react-router'

const Habitacion = ({ className, children, handleClick, room }) => {
  const styles = {
    ocupied: 'bg-danger',
    available: 'bg-success',
    closing: 'bg-info',
    poweroff: 'bg-warning',
  }
  const background = styles[room.status]
  return (
    <CCol
      xs={12}
      sm={6}
      md={4}
      xl={2}
      className="mb-4 mx-auto text-center text-weight-bold"
      onClick={() => handleClick(room)}
    >
      <div
        className={background + ' theme-color w-75 rounded mb-3 shadow-lg card-rooms'}
        style={{ paddingTop: '25%', paddingBottom: '25%', cursor: 'pointer', color: 'white' }}
      >
        <h1 style={{ fontWeight: 'bold' }}>{children}</h1>
      </div>
    </CCol>
  )
}

Habitacion.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  handleClick: PropTypes.func,
  room: PropTypes.object,
}

const roomStatus = {
  available: 'Disponible',
  ocupied: 'Ocupada',
  closing: 'Cerrando',
  poweroff: 'Apagada',
}

const Habitaciones = () => {
  const [rooms, setRooms] = useState([])
  const [showClose, setShowClose] = useState(false)
  const [transactionToClose, setTransactionToClose] = useState({})
  const [roomToOpen, setRoomToOpen] = useState({})
  const [sessionStatus, setSessionStatus] = useState(false)
  const [sessionInfo, setSessionInfo] = useState({})
  const [showError, setShowError] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [showCloseConfirm, setShowCloseConfirm] = useState(false)
  const [serialPortStatus, setSerialPortStatus] = useState(false)
  const [manualMode, setManualMode] = useState(false)
  const [showManual, setShowManual] = useState(false)
  const [showCloseTurn, setShowCloseTurn] = useState(false)
  const [operatorName, setOperatorName] = useState('')
  const [isLastsTurn, setIsLastTurn] = useState(false)

  const history = useNavigate()

  const handleClickControl = async (sala) => {
    if (sala.status === 'poweroff') {
      await window.api.Rooms.setRoomStatus(sala._id, 'ocupied')
      window.api.writeonSer(`A${sala.serial}`)
      let newRooms = rooms.map((room) => {
        if (room._id === sala._id) {
          room.status = 'ocupied'
        }
        return room
      })
      setRooms(newRooms)
    }
    if (sala.status === 'available') {
      await window.api.Rooms.setRoomStatus(sala._id, 'closing')
      window.api.writeonSer(`A${sala.serial}`)
      let newRooms = rooms.map((room) => {
        if (room._id === sala._id) {
          room.status = 'closing'
        }
        return room
      })
      setRooms(newRooms)
    }
  }

  const handleClickControlOff = async (sala) => {
    if (sala.status === 'closing') {
      await window.api.Rooms.setRoomStatus(sala._id, 'available')
      window.api.writeonSer(`C${sala.serial}`)
      let newRooms = rooms.map((room) => {
        if (room._id === sala._id) {
          room.status = 'available'
        }
        return room
      })
      setRooms(newRooms)
    }
    if (sala.status === 'ocupied') {
      await window.api.Rooms.setRoomStatus(sala._id, 'poweroff')
      window.api.writeonSer(`C${sala.serial}`)
      let newRooms = rooms.map((room) => {
        if (room._id === sala._id) {
          room.status = 'poweroff'
        }
        return room
      })
      setRooms(newRooms)
    }
  }

  const handleClick = async (sala) => {
    if (!confirmOpen) {
      let status = false;
      try {
        status = await window.api.testSerialPort()
      } catch (error) {
        console.error("Error checking serial port:", error)
      }
      setSerialPortStatus(status)
      setRoomToOpen(sala)
      setConfirmOpen(true)
    } else {
      await window.api.Transactions.openTransaction(sala, sessionInfo._id)
      let updateRoom = await window.api.Rooms.setRoomStatus(sala._id, 'ocupied')
      if (updateRoom > 0) {
        let newRooms = rooms.map((room) => {
          if (room._id === sala._id) {
            room.status = 'ocupied'
          }
          return room
        })
        setRooms(newRooms)
      }
      window.api.writeonSer(`A${sala.serial}`)
      setConfirmOpen(false)
    }
  }

  const openRoom = async (sala) => {
    await window.api.Rooms.setRoomStatus(sala._id, 'closing')
    let newRooms = rooms.map((room) => {
      if (room._id === sala._id) {
        room.status = 'closing'
      }
      return room
    })
    setTimeout(async () => {
      let actualSala = await window.api.Rooms.getRoomBySerial(sala.serial)
      if (actualSala.length === 0) return
      if (actualSala[0].status !== 'closing') return
      await window.api.Rooms.setRoomStatus(sala._id, 'available')
      let newRooms = rooms.map((room) => {
        if (room._id === sala._id) {
          room.status = 'available'
        }
        return room
      })
      setRooms(newRooms)
      window.api.writeonSer(`C${sala.serial}`)
    }, 300000)
    setRooms(newRooms)
    setShowClose(false)
  }

  const handleClickOcupied = async (room) => {
    window.api.Transactions.getTransactionByRoom(room._id).then((transaction) => {
      setRoomToOpen(room)
      setTransactionToClose(transaction[0])
      setShowClose(true)
    })
  }

  const handleCloseTurn = async () => {
    if (isLastsTurn) {
      let oneOcupied = false
      for (let i = 0; i < rooms.length; i++) {
        if (rooms[i].status === 'ocupied') {
          oneOcupied = true
          break
        }
      }
      if (oneOcupied) {
        setShowError(true)
        return
      }
    }
    let transactions = await window.api.Transactions.getTransactionsBySession(sessionInfo._id)
    let total_time_cost = 0
    let total_products_cost = 0
    let transaction_count = 0
    transactions.forEach((transaction) => {
      transaction.closed_at && transaction_count++;
      total_time_cost += transaction.total_time_cost
      total_products_cost += transaction.total_products_cost
    })
    let total_cost = total_time_cost + total_products_cost
    let turn = await window.api.Turns.createTurn({
      operator_name: operatorName,
      session_id: sessionInfo._id,
      total_time_cost: total_time_cost,
      total_products_cost: total_products_cost,
      total_price: total_cost,
      transaction_count: transaction_count,
    })
    if (isLastsTurn) {
      handleCloseDay()
      setShowCloseTurn(false)
      return
    }
    if (turn) {
      setShowCloseTurn(false)
      history('/theme/today')
    }
  }

  const handleCloseDay = async () => {
    let oneOcupied = false
    for (let i = 0; i < rooms.length; i++) {
      if (rooms[i].status === 'ocupied') {
        oneOcupied = true
        break
      }
    }
    if (oneOcupied) {
      setShowError(true)
      return
    }
    let transactions = await window.api.Transactions.getTransactionsBySession(sessionInfo._id)
    let total_time_cost = 0
    let total_products_cost = 0
    transactions.forEach((transaction) => {
      total_time_cost += transaction.total_time_cost
      total_products_cost += transaction.total_products_cost
    })
    let total_cost = total_time_cost + total_products_cost
    await window.api.Sessions.closeSession({
      status: 'closed',
      closed_at: new Date(),
      total_time_cost: total_time_cost,
      total_products_cost: total_products_cost,
      total_price: total_cost,
    })
    setShowCloseConfirm(false)
    setSessionStatus(false)
    setSessionInfo({})
  }

  const handleSessionInit = () => {
    window.api.Sessions.openSession({}).then((session) => {
      setSessionInfo(session)
      setSessionStatus(true)
    })
  }

  React.useEffect(() => {
    window.api.testSerialPort().then(status => setSerialPortStatus(status))
    window.api.Rooms.getRooms().then((room) => {
      setRooms(room)
    })
  }, [])

  useEffect(() => {
    window.api.Sessions.getSessionStatus().then((sessions) => {
      if (sessions.length === 0) {
        setSessionStatus(false)
      } else {
        setSessionInfo(sessions[0])
        setSessionStatus(true)
      }
    })
  }, [])

  // Listen for Serial Data
  useEffect(() => {
    if (window.api.serial && window.api.serial.onData) {
      const cleanup = window.api.serial.onData((data) => {
        console.log('[UI] Serial Data Received:', data);
        // Example: If data contains "CONFIRM", show a notification or update state
        // For now we rely on the backend reload for critical state changes (Open Transaction),
        // but this listener allows for finer-grained UI updates in the future.
      });
      return () => cleanup();
    }
  }, [])

  return (
    <>
      <CCard className="mb-4">
        <CCardHeader>
          Habitaciones
          {sessionStatus && (
            <DocsLink text={'APERTURA: ' + sessionInfo.opened_at.toLocaleString()} />
          )}
        </CCardHeader>
        <CCardBody>
          {sessionStatus ? (
            <React.Fragment>
              <CRow>
                {rooms.map((room) => {
                  return (
                    <Habitacion
                      key={room._id}
                      className={`bg-success`}
                      style={{ textAlign: 'center' }}
                      room={room}
                      handleClick={
                        room.status === 'ocupied' || room.status === 'poweroff'
                          ? handleClickOcupied
                          : handleClick
                      }
                    >
                      {room.name}
                    </Habitacion>
                  )
                })}
              </CRow>
              <CRow className="text-align-right">
                <CCol xs={12} style={{ textAlign: 'center' }}>
                  <CButton
                    onClick={() => setShowCloseConfirm(true)}
                    style={{ width: 100, marginRight: 10 }}
                    className="mx-auto"
                  >
                    Cerrar Dia
                  </CButton>
                  <CButton
                    color="warning"
                    onClick={() => setShowCloseTurn(true)}
                    style={{ marginLeft: 10 }}
                    className=""
                  >
                    Cambiar Turno
                  </CButton>
                  <CButton
                    color="info"
                    style={{ width: 100, marginLeft: 10 }}
                    onClick={() => setShowManual(true)}
                  >
                    Control
                  </CButton>
                </CCol>
              </CRow>
            </React.Fragment>
          ) : (
            <CRow className="text-center">
              <CButton
                onClick={handleSessionInit}
                style={{ width: 100 }}
                width={80}
                color="warning"
                className="m-5 mx-auto"
              >
                Iniciar
              </CButton>
            </CRow>
          )}
        </CCardBody>
      </CCard>
      <CModal
        visible={showError}
        size="lg"
        onClose={() => {
          setShowError(false)
          setShowCloseConfirm(false)
        }}
      >
        <CModalHeader>
          <CModalTitle>Error</CModalTitle>
        </CModalHeader>
        <CModalBody>
          No es posible cerrar el dia, por favor cierre las habitaciones ocupadas!
          <CRow style={{ textAlign: 'right' }}>
            <CButton
              onClick={() => {
                setShowError(false)
              }}
              type="submit"
              style={{ width: 80, margin: 10 }}
              className="mx-auto"
            >
              Cerrar
            </CButton>
          </CRow>
        </CModalBody>
      </CModal>
      <CModal visible={showCloseConfirm} size="lg" onClose={() => setShowCloseConfirm(false)}>
        <CModalHeader>
          <CModalTitle>Importante</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Esta seguro de que desea cerrar el dia de venta?
          <CRow style={{ textAlign: 'right' }}>
            <CButton
              onClick={() => {
                setIsLastTurn(true)
                setShowCloseConfirm(false)
                setShowCloseTurn(true)
              }}
              type="submit"
              style={{ width: 80, margin: 10 }}
              className="mx-auto"
            >
              Cerrar
            </CButton>
          </CRow>
        </CModalBody>
      </CModal>
      <CModal visible={confirmOpen} size="lg" onClose={() => setConfirmOpen(false)}>
        <CModalHeader>
          <CModalTitle>Importante!!</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {serialPortStatus || manualMode ? (
            <React.Fragment>
              Esta seguro que desea abrir la habitacion?
              <CRow style={{ textAlign: 'right' }}>
                <CButton
                  onClick={() => handleClick(roomToOpen)}
                  style={{ width: 100, margin: 10 }}
                  className="mx-auto"
                >
                  Confirmar
                </CButton>
              </CRow>{' '}
            </React.Fragment>
          ) : (
            <React.Fragment>
              No se ha detectado al dispositivo de control de habitaciones!!
              <CRow style={{ textAlign: 'right', textAlign: 'center' }}>
                <CCol xs={12} className="mx-auto" style={{ textAlign: 'center' }}>
                  <CButton
                    onClick={() => setManualMode(true)}
                    style={{ width: 100, margin: 10 }}
                    color="warning"
                  >
                    Continuar
                  </CButton>
                  <CButton
                    onClick={() => {
                      window.api.customReload()
                    }}
                    style={{ width: 100, margin: 10 }}
                    color="success"
                  >
                    Reconectar
                  </CButton>
                </CCol>
              </CRow>
            </React.Fragment>
          )}
        </CModalBody>
      </CModal>
      <CModal visible={showManual} onClose={() => setShowManual(false)}>
        <CModalHeader>
          <CModalTitle>Control Manual</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CRow>
            <CCol xs={12} className="mx-auto">
              <CTable align="middle" className="mb-0 border" hover responsive>
                <CTableHead color="light">
                  <CTableRow>
                    <CTableHeaderCell className="text-center">Serial</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Estado</CTableHeaderCell>
                    <CTableHeaderCell className="text-center">Accion</CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {rooms.map((room) => (
                    <CTableRow
                      v-for="item in tableItems"
                      style={{ cursor: 'pointer' }}
                      key={room._id}
                    >
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">
                          <span>{room.serial}</span>
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <div className="small text-medium-emphasis">
                          <span>{roomStatus[room.status]}</span>
                        </div>
                      </CTableDataCell>
                      <CTableDataCell className="text-center">
                        <CButton
                          hidden={room.status !== 'poweroff'}
                          onClick={() => handleClickControl(room)}
                          style={{ color: 'white', cursor: 'pointer', margin: 2 }}
                          color="success"
                        >
                          <CIcon icon={cilInputPower} />
                        </CButton>
                        <CButton
                          hidden={['closing', 'ocupied'].indexOf(room.status) === -1}
                          onClick={() => handleClickControlOff(room)}
                          style={{ color: 'white', cursor: 'pointer', margin: 2 }}
                          color="danger"
                        >
                          <CIcon icon={cilPowerStandby} />
                        </CButton>
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            </CCol>
          </CRow>
        </CModalBody>
      </CModal>
      <CModal visible={showCloseTurn} size="lg" onClose={() => setShowClose(false)}>
        <CModalHeader>
          <CModalTitle>Cambiar turno</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <CRow>
              <CCol xs={12} md={12}>
                <p className="w-75 mx-auto text-center">
                  Por favor registre su nombre antes de cambiar al siguiente turno
                </p>
              </CCol>
              <CCol xs={12} md={12} className="my-3 w-50 mx-auto">
                <CFormInput
                  onChange={(e) => setOperatorName(e.target.value)}
                  value={operatorName}
                  placeholder="Nombre de operario que cierra..."
                />
                <span
                  hidden={operatorName.length > 4}
                  style={{ color: 'red' }}
                  className="mx-auto my-2"
                >
                  Longitud minima de 4 caracteres
                </span>
              </CCol>
            </CRow>
            <CRow>
              <CCol xs={12} md={6} className="mx-auto" style={{ textAlign: 'center' }}>
                <CButton
                  onClick={() => {
                    if (operatorName.length < 4) return
                    handleCloseTurn()
                  }}
                  style={{ width: 100 }}
                  color="success"
                >
                  Confirmar
                </CButton>
                <CButton
                  onClick={() => {
                    setShowCloseTurn(false)
                    setIsLastTurn(false)
                  }}
                  style={{ width: 100, marginLeft: 10 }}
                  color="danger"
                >
                  Cancelar
                </CButton>
              </CCol>
            </CRow>
          </CForm>
        </CModalBody>
      </CModal>
      {showClose && (
        <CloseTransaction
          show={showClose}
          setShowModal={setShowClose}
          transaction={transactionToClose}
          room={roomToOpen}
          openRoom={openRoom}
        />
      )}
    </>
  )
}

export default Habitaciones
