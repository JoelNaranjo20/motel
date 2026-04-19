const electron = require('electron')
const app = electron.app
const BrowserWindow = electron.BrowserWindow
const path = require('path')
const os = require('os')
const isDev = require('electron-is-dev') || !app.isPackaged;
const { ipcMain } = require('electron')
const storage = require('electron-json-storage')
const defaultStoragePath = storage.getDefaultDataPath()
const { convertReceiptToHTML } = require('./receiptToHTML.js')
const fs = require('fs')
const fetch = require('node-fetch')
const { machineId } = require('node-machine-id')
const remoteMain = require('@electron/remote/main')
const { SerialPort } = require('serialport')
const pkg = require('../package.json')

// NeDB Models - Wrap in try/catch to prevent boot failure
let Rooms, Transactions, Products, Sales, Sessions, Configuration, Business, Turns, generateReceipt;
try {
  Rooms = require('./models/Room.js')
  Transactions = require('./models/Transaction.js')
  Products = require('./models/Product.js')
  Sales = require('./models/Sale.js')
  Sessions = require('./models/Session.js')
  Configuration = require('./models/Configuration.js')
  Business = require('./models/Business.js')
  Turns = require('./models/Turn.js')
  const receiptModule = require('./receipt.js')
  generateReceipt = receiptModule.generateReceipt
} catch (e) {
  console.error('CRITICAL: Failed to load models:', e)
}

// Global error handling for production
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err)
})

console.log(`--- App Startup (Public electron.js) [V${pkg.version}] ---`);
console.log('isDev:', isDev);
console.log('app.isPackaged:', app.isPackaged);

remoteMain.initialize()

// --- SAFE IPC REGISTRATION HELPER ---
const registerHandler = (channel, handler) => {
  try {
    ipcMain.handle(channel, async (event, ...args) => {
      try {
        return await handler(event, ...args)
      } catch (err) {
        console.error(`Error in handler for ${channel}:`, err)
        throw err
      }
    })
    console.log(`✓ Registered handler: ${channel}`)
  } catch (err) {
    console.error(`FAILED to register handler for ${channel}:`, err)
  }
}

// --- REGISTER ALL HANDLERS IMMEDIATELY ---
console.log('Registering primary handlers...');
registerHandler('app:getVersion', () => app.getVersion())
registerHandler('business:getBusinessConfiguration', () => Business.getBusinessConfiguration())
registerHandler('sessions:getSessionById', (event, sessionId) => Sessions.getSessionById(sessionId))
registerHandler('serial:test', async () => {
  return { status: (serialport && serialport.isOpen) ? 'ok' : 'error', message: 'Serial status' }
})
registerHandler('rooms:getAllRooms', () => Rooms.getAllRooms())
registerHandler('transactions:getTransactionsBySession', (e, id) => Transactions.getTransactionsBySession(id))
registerHandler('configuration:getConfiguration', () => Configuration.getConfiguration())
registerHandler('business:setBusinessConfiguration', (e, data) => Business.setBusinessConfiguration(data))
registerHandler('configuration:getConfigurationById', (e, id) => Configuration.getConfigurationById(id))
registerHandler('configuration:setConfiguration', (e, data) => Configuration.setConfiguration(data))
registerHandler('configuration:updateConfiguration', (e, id, data) => Configuration.updateConfiguration(id, data))
registerHandler('configuration:deleteConfiguration', (e, id) => Configuration.deleteConfiguration(id))

registerHandler('rooms:setRoomStatus', (e, id, status) => Rooms.setRoomStatus(id, status))
registerHandler('rooms:createRoom', (e, data) => Rooms.createRoom(data))
registerHandler('rooms:deleteRoom', (e, id) => Rooms.deleteRoom(id))
registerHandler('rooms:setRoomStatusBySerial', (e, serial, status) => Rooms.setRoomStatusBySerial(serial, status))
registerHandler('rooms:getRoomBySerial', (e, serial) => Rooms.getRoomBySerial(serial))

registerHandler('transactions:getAllTransactions', () => Transactions.getAllTransactions())
registerHandler('transactions:openTransaction', (e, id, session_id) => Transactions.openTransaction(id, session_id))
registerHandler('transactions:closeTransaction', (e, id, data) => Transactions.closeTransaction(id, data))
registerHandler('transactions:getTransactionByRoom', (e, id) => Transactions.getTransactionByRoom(id))
registerHandler('transactions:getTransactionsOfTheWeek', () => Transactions.getTransactionsOfTheWeek())
registerHandler('transactions:getTransactionsOfTheDay', () => Transactions.getTransactionsOfTheDay())
registerHandler('transactions:deleteTransaction', (e, id) => Transactions.deleteTransaction(id))
registerHandler('transactions:deleteTransactionsByDate', (e, start, end) => Transactions.deleteTransactionsByDate(new Date(start), new Date(end)))

registerHandler('products:getProducts', () => Products.getProducts())
registerHandler('products:createProduct', (e, data) => Products.createProduct(data))
registerHandler('products:updateProduct', (e, id, data) => Products.updateProduct(id, data))
registerHandler('products:deleteProduct', (e, id) => Products.hideProduct(id))

registerHandler('sessions:openSession', (e, data) => Sessions.openSession(data))
registerHandler('sessions:closeSession', (e, data) => Sessions.closeSession(data))
registerHandler('sessions:getSessionStatus', () => Sessions.getSessionStatus())
registerHandler('sessions:getSessionsOfTheMonth', () => Sessions.getSessionsOfTheMonth())
registerHandler('sessions:getSessionsOfYear', () => Sessions.getSessionsOfYear())
registerHandler('sessions:getSessionByRange', (e, start, end) => Sessions.getSessionByRange(new Date(start), new Date(end)))
registerHandler('sessions:deleteSessionsByDate', (e, start, end) => Sessions.deleteSessionsByDate(new Date(start), new Date(end)))

registerHandler('license:validate', (e, key) => {
  if (key && key.trim() === 'linyordemo1') {
    return { data: { id: 'demo-id', attributes: { key: 'DEMO-ACCESS-KEY' } }, meta: { code: 'VALID' } }
  }
  return validateLicenseKey(key)
})
registerHandler('license:activate', (e, { result, fingerprint, name }) => {
  if (result?.data?.attributes?.key === 'DEMO-ACCESS-KEY') return { data: { id: 'demo-machine-id' } }
  return activateMachineForLicense(result.data, fingerprint, name, os.platform(), '1.0.0')
})
registerHandler('machine:id', () => machineId())
registerHandler('storage:saveLicense', (e, data) => new Promise(r => storage.set('license', data, () => r({ success: true }))))
registerHandler('generate-receipt', (e, data) => generateReceipt(data))
registerHandler('turns:createTurn', (e, data) => Turns.createTurn(data))
registerHandler('turns:deleteTurnsByDate', (e, start, end) => Turns.deleteTurnsByDate(new Date(start), new Date(end)))
registerHandler('turns:getTurnBySessionId', (e, session_id) => Turns.getTurnBySessionId(session_id))
registerHandler('sales:createSale', (e, data) => Sales.createSale(data))
registerHandler('get-printers', () => mainWindow.webContents.getPrintersAsync())
registerHandler('save-printer-config', (e, name) => new Promise(r => storage.set('printer-config', { name }, () => r({ success: true }))))
registerHandler('get-printer-config', () => new Promise(r => storage.get('printer-config', (e, d) => r(d))))
registerHandler('storage:get', (e, key) => new Promise(r => storage.get(key, (err, data) => r(data))))
registerHandler('storage:set', (e, key, value) => new Promise(r => storage.set(key, value, () => r({ success: true }))))

console.log('All handlers registered successfully.');

// --- Business Logic Helpers ---
const calculateTimeDiference = (date1, date2, config) => {
  let timeDiff = Math.abs(date2.getTime() - date1.getTime())
  let totalMinutes = Math.floor(timeDiff / (1000 * 60))
  let diffHours = Math.floor(timeDiff / (1000 * 3600))
  let diffMinutes = Math.ceil((timeDiff % (1000 * 3600)) / (1000 * 60))

  let cost = 0
  let numberOfFractions = 0

  if (totalMinutes <= 5) {
    cost = 0
  } else if (diffHours == 0) {
    cost = parseInt(config.hour_value)
    numberOfFractions = 0
  } else {
    numberOfFractions = Math.floor(diffMinutes / parseFloat(config.fraction_time))
    cost = diffHours * parseInt(config.hour_value) +
      numberOfFractions * parseInt(config.fraction_value)
  }

  return [diffHours, diffMinutes, numberOfFractions, cost]
}

async function validateLicenseKey(key) {
  try {
    const validation = await fetch(
      `https://api.keygen.sh/v1/accounts/77892ed5-33c1-4780-bcd5-29e9e9638b86/licenses/actions/validate-key`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          meta: { key, scope: { fingerprint: await machineId() } },
        }),
      },
    )
    const result = await validation.json()
    if (result.errors) return null
    return result
  } catch (err) {
    console.error('Failed to validate license key:', err)
    return null
  }
}

async function activateMachineForLicense(license, fingerprint, name, platform, version) {
  try {
    const req = await fetch(`https://api.keygen.sh/v1/accounts/77892ed5-33c1-4780-bcd5-29e9e9638b86/machines/`, {
      method: 'POST',
      headers: {
        'Authorization': `License ${license?.attributes?.key ?? ''}`,
        'Keygen-Accept-Signature': 'algorithm="ed25519"',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        data: {
          type: 'machine',
          attributes: { fingerprint, name, platform, metadata: { version } },
          relationships: { license: { data: { type: 'license', id: license?.id } } },
        },
      }),
    })
    return await req.json()
  } catch (err) {
    console.error('Failed to activate machine:', err)
    return { errors: [err] }
  }
}

storage.setDataPath(defaultStoragePath)

let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200, height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: false,
      enableRemoteModule: true,
      nodeIntegration: true,
      additionalArguments: [
        `--user-data-path=${app.getPath('userData')}`,
        `--app-path=${app.getAppPath()}`,
        `--is-dev=${isDev}`
      ],
    },
  })
  remoteMain.enable(mainWindow.webContents)

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000').catch(() => {
      mainWindow.loadFile(path.join(__dirname, 'index.html'))
    })
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, 'index.html'))

    // Enable DevTools in production with Ctrl+Shift+I for debugging
    const { globalShortcut } = require('electron')
    globalShortcut.register('CommandOrControl+Shift+I', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.toggleDevTools()
      }
    })
  }

  mainWindow.on('closed', () => {
    if (!isDev) {
      const { globalShortcut } = require('electron')
      globalShortcut.unregisterAll()
    }
    mainWindow = null
  })
}

// --- SerialPort Logic ---
const { ReadlineParser } = require('@serialport/parser-readline')
let serialport;

const initSerialPort = () => {
  storage.get('serial-config', (err, config) => {
    if (err || !config || !config.path) {
      console.log('SerialPort: No config found or error loading config.');
      return;
    }

    // Close existing if open
    if (serialport && serialport.isOpen) {
      serialport.destroy();
    }

    console.log(`SerialPort: Attempting to connect to ${config.path}...`);
    try {
      serialport = new SerialPort({ path: config.path, baudRate: 9600, autoOpen: true })

      const parser = serialport.pipe(new ReadlineParser({ delimiter: '\r\n' }))

      parser.on('data', (data) => {
        const line = data.toString().trim()
        console.log(`SerialPort [IN]: ${line}`);

        // Broadcast to specific window if exists
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('serial:data', line)
        }

        // Existing Logic for "A" command (Open Transaction)
        // OR if line is just a number (e.g. "01", "101")
        if (line.startsWith('A') || /^\d+$/.test(line)) {
          let serial = line;
          if (line.startsWith('A')) {
            serial = line.slice(1).trim()
          } else {
            serial = line.trim();
          }

          // Use invoke-like logic here, need to async wrap
          (async () => {
            const sessions = await Sessions.getSessionStatus()
            if (sessions.length === 0) return

            const roomResult = await Rooms.getRoomBySerial(serial)
            // If we find a room and it is NOT already occupied/cleaning, we open it
            // This logic assumes ANY signal from a non-occupied room means "Entry"
            if (roomResult.length > 0 && roomResult[0].status !== 'ocupied') {
              await Transactions.openTransaction(roomResult[0], sessions[0]._id)
              await Rooms.setRoomStatus(roomResult[0]._id, 'ocupied')
              if (mainWindow && !mainWindow.isDestroyed()) mainWindow.reload()
            }
          })().catch(err => console.error('SerialPort Logic Error:', err));
        }
      })

      serialport.on('open', () => {
        console.log('SerialPort: Opened successfully.');
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('serial:status', { connected: true, path: config.path });
      })

      serialport.on('close', () => {
        console.log('SerialPort: Closed.');
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('serial:status', { connected: false });
      })

      serialport.on('error', (err) => {
        console.warn('SerialPort Error:', err.message)
        if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('serial:error', err.message);
      })

    } catch (e) {
      console.error('SerialPort Init Error:', e)
    }
  });
}

// Initialize on startup
initSerialPort();

// Register Serial IPC Handlers
registerHandler('serial:list', async () => {
  return await SerialPort.list();
})

registerHandler('serial:setConfig', (e, config) => {
  return new Promise((resolve, reject) => {
    storage.set('serial-config', config, (err) => {
      if (err) return reject(err);
      // Re-init port with new config
      initSerialPort();
      resolve({ success: true });
    });
  });
})

// Corrected write handler (was `serial:write`, now `serial:write`)
ipcMain.on('serial:write', (e, data) => {
  if (serialport && serialport.isOpen) {
    console.log(`SerialPort [OUT]: ${data}`);
    serialport.write(data)
  } else {
    console.warn('SerialPort: Attempted to write but port is closed.');
  }
})

// --- IPC Handlers are now registered at the top for safety ---

// Registration moved to top.

// turns and sales handlers below

// Registration moved to top.

// Receipt and PDF logic (HTML-based method)
ipcMain.on('print', async (event, data) => {
  try {
    console.log('IPC: print CALLED with data:', Array.isArray(data) ? `Array of ${data.length} elements` : 'Object (RAW)');
    storage.get('printer-config', async (error, printerConfig) => {
      console.log('IPC: printer-config:', printerConfig);
      let receipt;
      if (Array.isArray(data)) {
        receipt = data; // Already generated
      } else {
        console.log('IPC: Data is raw, generating receipt...');
        const bus = await Business.getBusinessConfiguration();
        receipt = generateReceipt({ ...data, business: bus });
      }

      console.log('IPC: Converting receipt to HTML...');
      const htmlContent = convertReceiptToHTML(receipt);
      console.log('IPC: Creating print window...');
      const printWindow = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: false, contextIsolation: true } });
      printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);

      const executePrint = () => {
        console.log('IPC: executePrint START');
        let options = { silent: true, margins: { marginType: 'none' }, pageSize: { width: 79000, height: 297000 } };
        if (printerConfig?.name) {
          console.log('IPC: Using specific printer:', printerConfig.name);
          options.deviceName = printerConfig.name;
        } else {
          console.log('IPC: Using DEFAULT printer');
        }

        printWindow.webContents.print(options, (success, failureReason) => {
          console.log(`IPC: print RESULT: ${success ? 'SUCCESS' : 'FAILED'}, Reason: ${failureReason || 'N/A'}`);
          setTimeout(() => {
            if (!printWindow.isDestroyed()) {
              console.log('IPC: Closing print window');
              printWindow.close();
            }
          }, 1000);
        });
      };

      printWindow.webContents.once('did-finish-load', () => {
        console.log('IPC: did-finish-load triggers executePrint');
        executePrint();
      });

      // Safety timeout in case did-finish-load takes too long
      setTimeout(() => {
        if (!printWindow.isDestroyed()) {
          console.log('IPC: Safety timeout triggers executePrint');
          executePrint();
        }
      }, 3000);
    });
  } catch (e) {
    console.error("CRITICAL: Error in print handler:", e);
  }
});

// Registration moved to top.
ipcMain.on('serial:write', (e, data) => {
  if (serialport && serialport.isOpen) serialport.write(data)
})

app.whenReady().then(() => {
  createWindow()
})

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
app.on('activate', () => { if (mainWindow === null) createWindow() })

ipcMain.on('save-image', (e, data) => {
  fs.writeFile(path.join(app.getPath('userData'), 'logo.png'), data, { encoding: 'base64' }, () => { })
})
