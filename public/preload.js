const { contextBridge, ipcRenderer } = require('electron')

// Pure IPC bridge for all data operations
contextBridge.exposeInMainWorld('api', {
  Rooms: {
    getRooms: () => ipcRenderer.invoke('rooms:getAllRooms'),
    setRoomStatus: (id, status) => ipcRenderer.invoke('rooms:setRoomStatus', id, status),
    createRoom: (data) => ipcRenderer.invoke('rooms:createRoom', data),
    deleteRoom: (id) => ipcRenderer.invoke('rooms:deleteRoom', id),
    setRoomStatusBySerial: (serial, status) => ipcRenderer.invoke('rooms:setRoomStatusBySerial', serial, status),
    getRoomBySerial: (serial) => ipcRenderer.invoke('rooms:getRoomBySerial', serial)
  },
  Transactions: {
    getTransactions: () => ipcRenderer.invoke('transactions:getAllTransactions'),
    openTransaction: (id, session_id) => ipcRenderer.invoke('transactions:openTransaction', id, session_id),
    closeTransaction: (id, data) => ipcRenderer.invoke('transactions:closeTransaction', id, data),
    getTransactionByRoom: (id) => ipcRenderer.invoke('transactions:getTransactionByRoom', id),
    getTransactionsBySession: (id) => ipcRenderer.invoke('transactions:getTransactionsBySession', id),
    getTransactionsOfTheWeek: () => ipcRenderer.invoke('transactions:getTransactionsOfTheWeek'),
    getTransactionsOfTheDay: () => ipcRenderer.invoke('transactions:getTransactionsOfTheDay'),
    deleteTransaction: (id) => ipcRenderer.invoke('transactions:deleteTransaction', id),
    deleteTransactionsByDate: (start, end) => ipcRenderer.invoke('transactions:deleteTransactionsByDate', start, end)
  },
  Products: {
    getProducts: () => ipcRenderer.invoke('products:getProducts'),
    createProduct: (data) => ipcRenderer.invoke('products:createProduct', data),
    updateProduct: (id, data) => ipcRenderer.invoke('products:updateProduct', id, data),
    deleteProduct: (id) => ipcRenderer.invoke('products:deleteProduct', id)
  },
  Sessions: {
    openSession: (data) => ipcRenderer.invoke('sessions:openSession', data),
    closeSession: (data) => ipcRenderer.invoke('sessions:closeSession', data),
    getSessionStatus: () => ipcRenderer.invoke('sessions:getSessionStatus'),
    getSessionsOfTheMonth: () => ipcRenderer.invoke('sessions:getSessionsOfTheMonth'),
    getSessionsOfYear: () => ipcRenderer.invoke('sessions:getSessionsOfYear'),
    getSessionByRange: (start, end) => ipcRenderer.invoke('sessions:getSessionByRange', start, end),
    getSessionByRange: (start, end) => ipcRenderer.invoke('sessions:getSessionByRange', start, end),
    getSessionById: (id) => ipcRenderer.invoke('sessions:getSessionById', id),
    deleteSessionsByDate: (start, end) => ipcRenderer.invoke('sessions:deleteSessionsByDate', start, end)
  },
  Business: {
    getBusinessConfiguration: () => ipcRenderer.invoke('business:getBusinessConfiguration'),
    setBusinessConfiguration: (data) => ipcRenderer.invoke('business:setBusinessConfiguration', data)
  },
  Configuration: {
    getConfiguration: () => ipcRenderer.invoke('configuration:getConfiguration'),
    getConfigurationById: (id) => ipcRenderer.invoke('configuration:getConfigurationById', id),
    setConfiguration: (data) => ipcRenderer.invoke('configuration:setConfiguration', data),
    updateConfiguration: (id, data) => ipcRenderer.invoke('configuration:updateConfiguration', id, data),
    deleteConfiguration: (id) => ipcRenderer.invoke('configuration:deleteConfiguration', id)
  },
  Turns: {
    createTurn: (data) => ipcRenderer.invoke('turns:createTurn', data),
    getTurnBySessionId: (session_id) => ipcRenderer.invoke('turns:getTurnBySessionId', session_id),
    deleteTurnsByDate: (start, end) => ipcRenderer.invoke('turns:deleteTurnsByDate', start, end)
  },
  Sales: {
    createSale: (data) => ipcRenderer.invoke('sales:createSale', data)
  },
  Printer: {
    getPrinters: () => ipcRenderer.invoke('get-printers'),
    savePrinterConfig: (name) => ipcRenderer.invoke('save-printer-config', name),
    getPrinterConfig: () => ipcRenderer.invoke('get-printer-config')
  },
  createPDF: (data) => ipcRenderer.send('print', data),
  writeonSer: (data) => ipcRenderer.send('serial:write', data),
  testSerialPort: () => ipcRenderer.invoke('serial:test'),
  SaveImage: (data) => ipcRenderer.send('save-image', data),

  // Serial Port Enhanced API
  serial: {
    list: () => ipcRenderer.invoke('serial:list'),
    setConfig: (config) => ipcRenderer.invoke('serial:setConfig', config),
    onData: (callback) => {
      const subscription = (event, data) => callback(data);
      ipcRenderer.on('serial:data', subscription);
      return () => ipcRenderer.removeListener('serial:data', subscription);
    },
    onStatus: (callback) => {
      const subscription = (event, data) => callback(data);
      ipcRenderer.on('serial:status', subscription);
      return () => ipcRenderer.removeListener('serial:status', subscription);
    }
  },
  StorageJSON: {
    get: (key) => ipcRenderer.invoke('storage:get', key),
    set: (key, value) => ipcRenderer.invoke('storage:set', key, value)
  },
  License: {
    validate: (key) => ipcRenderer.invoke('license:validate', key),
    activate: (data) => ipcRenderer.invoke('license:activate', data),
    getMachineId: () => ipcRenderer.invoke('machine:id'),
    saveLicense: (data) => ipcRenderer.invoke('storage:saveLicense', data)
  },
  generateReceipt: (data) => ipcRenderer.invoke('generate-receipt', data),
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  customReload: () => window.location.reload()
})

contextBridge.exposeInMainWorld('electron', {
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  testSerial: () => ipcRenderer.invoke('serial:test'),
  getSessionById: (id) => ipcRenderer.invoke('sessions:getSessionById', id)
})
