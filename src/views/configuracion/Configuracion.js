import { cilTrash } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormSelect,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import React from 'react'
import { useDispatch } from 'react-redux'

const roomStatus = {
  available: 'Disponible',
  ocupied: 'Ocupada',
  closing: 'Cerrando',
  poweroff: 'Apagada',
}

const SerialPortConfig = () => {
  const [ports, setPorts] = React.useState([])
  const [selectedPort, setSelectedPort] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    // Determine if window.api.serial exists before calling to avoid crashes in non-electron envs or older versions
    if (window.api && window.api.serial) {
      window.api.serial.list().then(list => setPorts(list)).catch(err => console.error(err))
      // Try to get current config? We might need to expose a getter or just rely on user setting it.
      // For now, we just list ports.
    }
  }, [])

  const handleSave = () => {
    if (!selectedPort) return;
    setLoading(true);
    window.api.serial.setConfig({ path: selectedPort })
      .then(() => {
        alert('Puerto Serial Configurado Correctamente');
        setLoading(false);
      })
      .catch(err => {
        alert('Error al guardar configuración: ' + err.message);
        setLoading(false);
      })
  }

  return (
    <CCard className="mb-4">
      <CCardHeader>Configuración de Puerto Serial (Control de Habitaciones)</CCardHeader>
      <CCardBody>
        <CRow>
          <CCol xs="12" md="8" className="text-center mx-auto">
            <div className="mb-3">
              <CFormSelect
                label="Seleccionar Puerto COM"
                value={selectedPort}
                onChange={(e) => setSelectedPort(e.target.value)}
              >
                <option value="">-- Seleccione Puerto --</option>
                {ports.map((p, i) => (
                  <option key={i} value={p.path}>
                    {p.path} {p.manufacturer ? `(${p.manufacturer})` : ''}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div className="mb-3">
              <CButton color="primary" onClick={handleSave} disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar Configuración Serial'}
              </CButton>
            </div>
          </CCol>
        </CRow>
      </CCardBody>
    </CCard>
  )
}

export default function Configuracion() {
  const [configs, setConfigs] = React.useState([])
  const [rooms, setRooms] = React.useState([])
  const [showCreateRoom, setShowCreateRoom] = React.useState(false)
  const [showDeleteRoom, setShowDeleteRoom] = React.useState(false)
  const [roomToDelete, setRoomToDelete] = React.useState({})
  const [showEditTarifa, setShowEditTarifa] = React.useState(false)
  const [tarifaToEdit, setTarifaToEdit] = React.useState({})
  const [tarifaToCreate, setTarifaToCreate] = React.useState({})
  const [showCreateTarifa, setShowCreateTarifa] = React.useState(false)
  const [showDeleteTarifa, setShowDeleteTarifa] = React.useState(false)
  const [tarifaToDelete, setTarifaToDelete] = React.useState({})
  const [currentPrinter, setCurrentPrinter] = React.useState(null)
  const [printerList, setPrinterList] = React.useState([])
  const [showPrinterConfig, setShowPrinterConfig] = React.useState(false)
  const [selectedPrinter, setSelectedPrinter] = React.useState('')
  const [showChangePin, setShowChangePin] = React.useState(false)
  const [pinData, setPinData] = React.useState({ current: '', new: '', confirm: '' })
  const [pinError, setPinError] = React.useState('')
  const dispatch = useDispatch()

  React.useEffect(() => {
    window.api.Rooms.getRooms().then((room) => {
      setRooms(room)
    })
  }, [])

  const handleDeleteRoom = (room) => {
    setRoomToDelete(room)
    setShowDeleteRoom(true)
  }

  const handleDelete = () => {
    window.api.Rooms.deleteRoom(roomToDelete._id).then((data) => {
      let finalRooms = rooms.filter((room) => room._id !== roomToDelete._id)
      setRooms(finalRooms)
      setShowDeleteRoom(false)
    })
  }

  const handleCreateRoom = (e) => {
    e.preventDefault()
    let formData = new FormData(e.target)
    window.api.Rooms.createRoom({ config_id: formData.get('tarifa'), serial: formData.get('serial'), name: formData.get('name') }).then((data) => {
      let finalRooms = [...rooms, data]
      setShowCreateRoom(false)
      setRooms(finalRooms)
    })
  }

  React.useEffect(() => {
    window.api.Configuration.getConfiguration().then((data) => {
      if (data.length > 0) {
        setConfigs(data)
      }
    })
    // Load current printer configuration
    window.api.Printer.getPrinterConfig().then((config) => {
      if (config && config.name) {
        setCurrentPrinter(config.name)
      }
    })
  }, [])

  const handleEdit = () => {
    window.api.Configuration.updateConfiguration(tarifaToEdit._id, tarifaToEdit).then((data) => {
      let finalConfigs = configs.map((config) => (config._id === tarifaToEdit._id ? tarifaToEdit : config))
      dispatch({ type: 'set', configs: configs })
      setConfigs(finalConfigs)
      setShowEditTarifa(false)
    })
  }

  const handleDeleteTarifa = (tarifa) => {
    window.api.Configuration.deleteConfiguration(tarifa._id).then((data) => {
      let finalConfigs = configs.filter((config) => config._id !== tarifa._id)
      setConfigs(finalConfigs)
      setShowDeleteTarifa(false)
    })
  }

  const handleSave = (data) => {
    window.api.Configuration.setConfiguration(data).then((data) => {
      setConfigs([...configs, data])
      setShowCreateTarifa(false)
    })
  }

  const handleOpenPrinterConfig = () => {
    window.api.Printer.getPrinters().then((printers) => {
      setPrinterList(printers)
      setShowPrinterConfig(true)
    })
  }

  const handleSavePrinterConfig = () => {
    if (selectedPrinter) {
      window.api.Printer.savePrinterConfig(selectedPrinter).then(() => {
        setCurrentPrinter(selectedPrinter)
        setShowPrinterConfig(false)
      })
    }
  }

  const [business, setBusiness] = React.useState({
    company_name: '',
    company_address: '',
    company_address2: '',
    company_location: '',
    company_logo: ''
  })

  React.useEffect(() => {
    window.api.Business.getBusinessConfiguration().then((data) => {
      setBusiness(data || {})
    })
  }, [])

  const handleSaveBusinessLogo = (path) => {
    if (!path) return
    const reader = new FileReader()
    reader.readAsDataURL(path)
    reader.onload = () => {
      const base64 = reader.result
      const newBusinessData = { ...business, company_logo: base64 }
      window.api.Business.setBusinessConfiguration(newBusinessData).then((data) => {
        setBusiness(data)
        window.location.reload()
      })
      const base64Data = base64.replace(/^data:image\/\w+;base64,/, "")
      window.api.SaveImage(base64Data)
    }
  }

  const handleSaveBusinessInfo = (e) => {
    e.preventDefault()
    window.api.Business.setBusinessConfiguration(business).then((data) => {
      setBusiness(data)
      window.location.reload()
    })
  }

  const handleChangePin = (e) => {
    e.preventDefault()
    const currentAdminPin = business.admin_pin || '1234'

    if (pinData.current !== currentAdminPin) {
      setPinError('El PIN actual es incorrecto')
      return
    }
    if (pinData.new !== pinData.confirm) {
      setPinError('El nuevo PIN y la confirmación no coinciden')
      return
    }
    if (pinData.new.length < 4) {
      setPinError('El PIN debe tener al menos 4 caracteres')
      return
    }

    const newBusinessData = { ...business, admin_pin: pinData.new }
    window.api.Business.setBusinessConfiguration(newBusinessData).then((data) => {
      setBusiness(data)
      setShowChangePin(false)
      setPinData({ current: '', new: '', confirm: '' })
      setPinError('')
      alert('PIN cambiado con éxito')
    })
  }

  return (
    <CRow>
      <CCol xs>
        <CCard className="mb-4">
          <CCardHeader>Configuración de Negocio</CCardHeader>
          <CCardBody>
            <CForm onSubmit={handleSaveBusinessInfo}>
              <CRow className="mb-3">
                <CCol xs="12" md="6" className="mb-3">
                  <CFormInput
                    label="Nombre del Negocio"
                    value={business.company_name || ''}
                    onChange={(e) => setBusiness({ ...business, company_name: e.target.value })}
                  />
                </CCol>

                <CCol xs="12" md="6" className="mb-3 d-flex align-items-center">
                  <span className="me-2">Cambiar PIN Maestro:</span>
                  <CButton size="sm" color="info" className="text-white" onClick={() => setShowChangePin(true)}>
                    Cambiar
                  </CButton>
                </CCol>

                <CCol xs="12" md="6" className="mb-3">
                  <CFormInput
                    label="Ciudad/Ubicación"
                    value={business.company_location || ''}
                    onChange={(e) => setBusiness({ ...business, company_location: e.target.value })}
                  />
                </CCol>
                <CCol xs="12" md="12" className="mb-3">
                  <CFormInput
                    label="Dirección"
                    value={business.company_address || ''}
                    onChange={(e) => setBusiness({ ...business, company_address: e.target.value })}
                  />
                </CCol>
              </CRow>
              <CRow className="text-center mb-4">
                <CCol>
                  <CButton type="submit" color="primary">Guardar Información</CButton>
                </CCol>
              </CRow>
            </CForm>
            <hr />
            <CRow className="text-center mt-4">
              <CCol xs="12" className="mb-3">
                {business.company_logo && <img src={business.company_logo} alt="Logo" style={{ maxHeight: '100px' }} />}
              </CCol>
              <CCol xs="12">
                <CFormInput
                  type="file"
                  id="formFile"
                  label="Logo del Negocio (Opcional)"
                  accept="image/*"
                  onChange={(e) => handleSaveBusinessLogo(e.target.files[0])}
                  className="w-50 mx-auto"
                />
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>
        <CCard className="mb-4" id="card-session-detail">
          <CCardHeader>Configuracion</CCardHeader>
          <CCardBody>
            <CTable align="middle" className="mb-0 border" hover responsive>
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell className="text-center">Nombre</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">Valor Hora</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">Valor Fraccion</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">Tiempo Fraccion</CTableHeaderCell>
                  <CTableHeaderCell className="text-center">Acciones</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {configs.map((config) => (
                  <CTableRow
                    v-for="item in tableItems"
                    style={{ cursor: 'pointer' }}
                    key={config._id}
                  >
                    <CTableDataCell
                      onClick={() => {
                        setTarifaToEdit(config)
                        setShowEditTarifa(true)
                      }}
                      className="text-center"
                    >
                      <div className="small text-medium-emphasis">
                        <span>{config.name}</span>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell
                      onClick={() => {
                        setTarifaToEdit(config)
                        setShowEditTarifa(true)
                      }}
                      className="text-center"
                    >
                      <div className="small text-medium-emphasis">
                        <span>{config.hour_value}</span>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell
                      onClick={() => {
                        setTarifaToEdit(config)
                        setShowEditTarifa(true)
                      }}
                      className="text-center"
                    >
                      <div className="small text-medium-emphasis">
                        <span>{config.fraction_value}</span>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell
                      onClick={() => {
                        setTarifaToEdit(config)
                        setShowEditTarifa(true)
                      }}
                      className="text-center"
                    >
                      <div className="small text-medium-emphasis">
                        <span>{config.fraction_time}</span>
                      </div>
                    </CTableDataCell>
                    <CTableDataCell className="text-center">
                      <CButton
                        onClick={() => {
                          setTarifaToDelete(config)
                          setShowDeleteTarifa(true)
                        }}
                        style={{ color: 'white', cursor: 'pointer', margin: 2, zIndex: 2 }}
                        color="danger"
                      >
                        <CIcon icon={cilTrash} />
                      </CButton>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </CCardBody>
          <div style={{ textAlign: 'right' }}>
            <CButton width={100} style={{ margin: 20 }} onClick={() => setShowCreateTarifa(true)}>
              Crear
            </CButton>
          </div>
        </CCard>
        <CCard className="mb-4">
          <CCardHeader>Configuración de Impresora</CCardHeader>
          <CCardBody>
            <CRow>
              <CCol xs="12" className="text-center">
                <div className="mb-3">
                  <strong>Impresora Configurada: </strong>
                  <span>{currentPrinter || 'No configurada'}</span>
                </div>
              </CCol>
            </CRow>
          </CCardBody>
          <div style={{ textAlign: 'right' }}>
            <CButton width={100} style={{ margin: 20 }} onClick={handleOpenPrinterConfig}>
              Configurar Impresora
            </CButton>
          </div>
        </CCard>
        <CCard className="mb-4">
          <CCardHeader>Habitaciones</CCardHeader>
          <CCardBody>
            <CTable align="middle" className="mb-0 border" hover responsive>
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell className="text-center">Habitacion</CTableHeaderCell>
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
                        <span>{room._id}</span>
                      </div>
                    </CTableDataCell>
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
                        onClick={() => handleDeleteRoom(room)}
                        style={{ color: 'white', cursor: 'pointer', margin: 2 }}
                        color="danger"
                      >
                        <CIcon icon={cilTrash} />
                      </CButton>
                    </CTableDataCell>
                  </CTableRow>
                ))}
              </CTableBody>
            </CTable>
          </CCardBody>
          <div style={{ textAlign: 'right' }}>
            <CButton width={100} style={{ margin: 20 }} onClick={() => setShowCreateRoom(true)}>
              Crear
            </CButton>
          </div>
        </CCard>
        <CModal visible={showDeleteRoom} size="lg" onClose={() => setShowDeleteRoom(false)}>
          <CModalHeader>
            <CModalTitle>Eliminar Habitacion</CModalTitle>
          </CModalHeader>
          <CModalBody>
            Esta seguro de que desea eliminar esta habitacion?
            <CRow style={{ textAlign: 'right' }}>
              <CButton
                onClick={handleDelete}
                type="submit"
                style={{ width: 80, margin: 10 }}
                className="mx-auto"
              >
                Eliminar
              </CButton>
            </CRow>
          </CModalBody>
        </CModal>
        <CModal visible={showDeleteTarifa} size="lg" onClose={() => setShowDeleteTarifa(false)}>
          <CModalHeader>
            <CModalTitle>Eliminar Tarifa</CModalTitle>
          </CModalHeader>
          <CModalBody>
            Esta seguro de que desea eliminar esta tarifa?
            <CRow style={{ textAlign: 'right' }}>
              <CButton
                onClick={() => handleDeleteTarifa(tarifaToDelete)}
                type="submit"
                style={{ width: 80, margin: 10 }}
                className="mx-auto"
              >
                Eliminar
              </CButton>
            </CRow>
          </CModalBody>
        </CModal>
        <CModal visible={showCreateRoom} size="lg" onClose={() => setShowCreateRoom(false)}>
          <CModalHeader>
            <CModalTitle>Registrar Habitacion</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <CForm onSubmit={handleCreateRoom}>
              <CRow style={{ textAlign: 'center' }}>
                <CCol xs="12" md="6" className="text-center">
                  <CFormInput
                    autoFocus
                    className="mx-auto w-75"
                    required
                    type="text"
                    name="name"
                    id="name"
                    label="Nombre"
                  />
                </CCol>
                <CCol xs="12" md="6" className="text-center">
                  <CFormInput
                    autoFocus
                    className="mx-auto w-75"
                    required
                    type="number"
                    name="serial"
                    id="serial"
                    label="Serial"
                  />
                </CCol>
                <CCol xs="12" md="6" className="text-center">
                  <CFormSelect required name='tarifa' label="Tarifa" className='w-75 mx-auto'>
                    {configs.map((tarifa) => (
                      <option key={tarifa._id} value={tarifa._id}>{tarifa.name}</option>
                    ))}
                  </CFormSelect>
                </CCol>
              </CRow>
              <CRow style={{ textAlign: 'center' }}>
                <CButton type="submit" style={{ width: 80, margin: 10 }} className="mx-auto">
                  Guardar
                </CButton>
              </CRow>
            </CForm>
          </CModalBody>
        </CModal>
        <CModal
          visible={showEditTarifa}
          size="lg"
          onClose={() => {
            setShowEditTarifa(false)
          }}
        >
          <CModalHeader>
            <CModalTitle>Editar Tarifa</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <CRow>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div>
                  <strong>
                    <span>Nombre</span>
                  </strong>
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                  <CFormInput
                    sautoFocus
                    type="text"
                    defaultValue={tarifaToEdit.name ? tarifaToEdit.name : 0}
                    onChange={(e) => setTarifaToEdit({ ...tarifaToEdit, name: e.target.value })}
                  />
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div>
                  <strong>
                    <span>Valor Hora</span>
                  </strong>
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                  <CFormInput
                    type="number"
                    defaultValue={tarifaToEdit.hour_value ? tarifaToEdit.hour_value : 0}
                    onChange={(e) =>
                      setTarifaToEdit({ ...tarifaToEdit, hour_value: parseInt(e.target.value) })
                    }
                  />
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div>
                  <strong>
                    <span>Valor Fraccion</span>
                  </strong>
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                  <CFormInput
                    type="number"
                    defaultValue={tarifaToEdit.fraction_value ? tarifaToEdit.fraction_value : 0}
                    onChange={(e) =>
                      setTarifaToEdit({
                        ...tarifaToEdit,
                        fraction_value: parseInt(e.target.value),
                      })
                    }
                  />
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div>
                  <strong>
                    <span>Tiempo de Fraccion</span>
                  </strong>
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                  <CFormInput
                    type="number"
                    defaultValue={tarifaToEdit.fraction_time ? tarifaToEdit.fraction_time : 0}
                    onChange={(e) =>
                      setTarifaToEdit({
                        ...tarifaToEdit,
                        fraction_time: parseFloat(e.target.value),
                      })
                    }
                  >
                  </CFormInput>
                </div>
              </CCol>
            </CRow>
            <CRow style={{ textAlign: 'right' }}>
              <CButton
                onClick={() => handleEdit()}
                type="submit"
                style={{ width: 80, margin: 10 }}
                className="mx-auto"
              >
                Guardar
              </CButton>
            </CRow>
          </CModalBody>
        </CModal>
        <CModal visible={showCreateTarifa} size="lg" onClose={() => setShowCreateTarifa(false)}>
          <CModalHeader>
            <CModalTitle>Crear Tarifa</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <CRow>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div>
                  <strong>
                    <span>Nombre</span>
                  </strong>
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                  <CFormInput
                    type="text"
                    autoFocus="autofocus"
                    required
                    onChange={(e) => setTarifaToCreate({ ...tarifaToCreate, name: e.target.value })}
                  />
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div>
                  <strong>
                    <span>Valor Hora</span>
                  </strong>
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                  <CFormInput
                    required
                    type="number"
                    onChange={(e) =>
                      setTarifaToCreate({ ...tarifaToCreate, hour_value: parseInt(e.target.value) })
                    }
                  />
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div>
                  <strong>
                    <span>Valor Fraccion</span>
                  </strong>
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                  <CFormInput
                    type="number"
                    required
                    onChange={(e) =>
                      setTarifaToCreate({
                        ...tarifaToCreate,
                        fraction_value: parseInt(e.target.value),
                      })
                    }
                  />
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div>
                  <strong>
                    <span>Tiempo de Fraccion</span>
                  </strong>
                </div>
              </CCol>
              <CCol xs={3} style={{ padding: '10px 10px' }}>
                <div className="px-3" style={{ borderLeft: '1px solid #eee' }}>
                  <CFormInput
                    required
                    type='number'
                    onChange={(e) =>
                      setTarifaToCreate({
                        ...tarifaToCreate,
                        fraction_time: parseFloat(e.target.value),
                      })
                    }
                  >
                  </CFormInput>
                </div>
              </CCol>
            </CRow>
            <CRow style={{ textAlign: 'right' }}>
              <CButton
                onClick={() => handleSave(tarifaToCreate)}
                type="submit"
                style={{ width: 80, margin: 10 }}
                className="mx-auto"
              >
                Guardar
              </CButton>
            </CRow>
          </CModalBody>
        </CModal>
        <CModal visible={showPrinterConfig} size="lg" onClose={() => setShowPrinterConfig(false)}>
          <CModalHeader>
            <CModalTitle>Configurar Impresora</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <CRow style={{ textAlign: 'center' }}>
              <CCol xs="12" className="text-center">
                <CFormSelect
                  value={selectedPrinter}
                  onChange={(e) => setSelectedPrinter(e.target.value)}
                  label="Seleccionar Impresora"
                  className="w-75 mx-auto"
                >
                  <option value="">Seleccione una impresora</option>
                  {printerList.map((printer, index) => (
                    <option key={index} value={printer.name}>
                      {printer.name} {printer.isDefault ? '(Predeterminada)' : ''}
                    </option>
                  ))}
                </CFormSelect>
              </CCol>
            </CRow>
            <CRow style={{ textAlign: 'center' }}>
              <CButton
                onClick={handleSavePrinterConfig}
                type="submit"
                style={{ width: 80, margin: 10 }}
                className="mx-auto"
              >
                Guardar
              </CButton>
            </CRow>
          </CModalBody>
        </CModal>

        {/* Serial Port Configuration Card */}
        <SerialPortConfig />

        <CModal visible={showChangePin} size="sm" onClose={() => { setShowChangePin(false); setPinError(''); setPinData({ current: '', new: '', confirm: '' }) }}>
          <CModalHeader>
            <CModalTitle>Cambiar PIN de Administrador</CModalTitle>
          </CModalHeader>
          <CModalBody>
            <CForm onSubmit={handleChangePin}>
              <div className="mb-3">
                <CFormInput
                  type="password"
                  label="PIN Actual"
                  required
                  value={pinData.current}
                  onChange={(e) => setPinData({ ...pinData, current: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <CFormInput
                  type="password"
                  label="Nuevo PIN"
                  required
                  value={pinData.new}
                  onChange={(e) => setPinData({ ...pinData, new: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <CFormInput
                  type="password"
                  label="Confirmar Nuevo PIN"
                  required
                  value={pinData.confirm}
                  onChange={(e) => setPinData({ ...pinData, confirm: e.target.value })}
                />
              </div>
              {pinError && <div className="text-danger mb-3 small">{pinError}</div>}
              <CButton color="primary" type="submit" className="w-100">
                Cambiar PIN
              </CButton>
            </CForm>
          </CModalBody>
        </CModal>
      </CCol>
    </CRow >
  )
}
