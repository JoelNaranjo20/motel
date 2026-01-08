# Documentación del Sistema de Comunicación Serial Port

## Introducción

El sistema de comunicación Serial Port permite que la aplicación se comunique con dispositivos externos (como sistemas de control de habitaciones) mediante un puerto serie. Esto permite abrir y cerrar habitaciones automáticamente cuando se reciben señales desde el hardware.

**Archivos relacionados:**
- `public/preload.js` - Contiene toda la lógica de comunicación serial
- `src/views/theme/habitaciones/Habitaciones.js` - Interfaz que usa el puerto serial

## ¿Qué es un Puerto Serial?

Un **puerto serial** es una interfaz de comunicación que permite enviar y recibir datos de forma secuencial (un bit a la vez). En este proyecto, se usa para comunicarse con dispositivos físicos que controlan las habitaciones del motel.

**Ejemplo de uso:**
- Un dispositivo en cada habitación envía una señal cuando se activa
- La aplicación recibe esta señal y abre automáticamente la transacción
- Cuando se desactiva, envía otra señal y cierra la transacción

## Configuración del Puerto Serial

### Configuración Actual

**Ubicación:** `public/preload.js` (línea ~224)

```javascript
const serialport = new SerialPort({ 
  path: 'COM100', 
  baudRate: 9600 
})
```

**Parámetros:**
- `path`: Nombre del puerto serial (en Windows: COM1, COM2, etc. | En Linux/Mac: /dev/ttyUSB0, etc.)
- `baudRate`: Velocidad de transmisión (9600 bits por segundo)

### Cómo Cambiar la Configuración

#### Cambiar el Puerto Serial

1. **Identifica el puerto correcto:**
   - En Windows: Abre el Administrador de Dispositivos y busca "Puertos (COM y LPT)"
   - En Linux/Mac: Usa `ls /dev/tty*` para listar puertos disponibles

2. **Modifica el código:**
```javascript
// Para Windows
const serialport = new SerialPort({ 
  path: 'COM3',  // Cambiar al puerto correcto
  baudRate: 9600 
})

// Para Linux
const serialport = new SerialPort({ 
  path: '/dev/ttyUSB0',  // Cambiar al puerto correcto
  baudRate: 9600 
})

// Para macOS
const serialport = new SerialPort({ 
  path: '/dev/cu.usbserial',  // Cambiar al puerto correcto
  baudRate: 9600 
})
```

#### Cambiar la Velocidad (Baud Rate)

```javascript
const serialport = new SerialPort({ 
  path: 'COM100', 
  baudRate: 115200  // Cambiar velocidad (valores comunes: 9600, 19200, 38400, 115200)
})
```

**Velocidades comunes:**
- `9600`: Velocidad estándar, más lenta pero más estable
- `19200`: Doble velocidad
- `38400`: Cuádruple velocidad
- `115200`: Muy rápida, requiere hardware de calidad

## Formato de Mensajes

### Mensajes de Entrada (Recibidos)

El sistema espera mensajes con un formato específico:

#### Mensaje para Abrir Habitación

**Formato:** `A` + número de serie de la habitación

**Ejemplos:**
- `A101` - Abre habitación con serial "101"
- `A205` - Abre habitación con serial "205"
- `A12` - Abre habitación con serial "12"

**Ubicación en código:** `public/preload.js` (línea ~227-228)

```javascript
if (data.toString().split('')[0] == 'A') {
  handleOpenTransaction(data)
}
```

**¿Qué hace?**
1. Verifica que el mensaje empiece con 'A'
2. Extrae el número de serie (todo después de 'A')
3. Llama a la función que abre la transacción

#### Mensaje para Cerrar Habitación

**Formato:** `C` + número de serie de la habitación

**Ejemplos:**
- `C101` - Cierra habitación con serial "101"
- `C205` - Cierra habitación con serial "205"

**Ubicación en código:** `public/preload.js` (línea ~229-230)

```javascript
else if (data.toString().split('')[0] == 'C') {
  //handleCloseTransaction(data)  // Actualmente comentado
}
```

**Nota:** Esta funcionalidad está comentada en el código actual. Para activarla, descomenta la línea.

### Mensajes de Salida (Enviados)

El sistema también puede enviar comandos al dispositivo:

#### Comando para Abrir Habitación

**Formato:** `A` + número de serie

**Ejemplo:**
```javascript
window.api.writeonSer('A101')  // Envía comando para abrir habitación 101
```

#### Comando para Cerrar Habitación

**Formato:** `C` + número de serie

**Ejemplo:**
```javascript
window.api.writeonSer('C101')  // Envía comando para cerrar habitación 101
```

## Funciones Principales

### 1. handleOpenTransaction

**Ubicación:** `public/preload.js` (línea ~249-266)

**¿Qué hace?**
1. Verifica que haya una sesión activa
2. Busca la habitación por su número de serie
3. Verifica que la habitación no esté ya ocupada
4. Abre una nueva transacción
5. Cambia el estado de la habitación a "ocupied"
6. Cierra el puerto serial
7. Recarga la página para actualizar la interfaz

**Código:**
```javascript
function handleOpenTransaction(data) {
  Sessions.getSessionStatus().then((sessions) => {
    if (sessions.length == 0) {
      return  // No hay sesión activa, no hacer nada
    } else {
      Rooms.getRoomBySerial(data.toString().slice(1)).then(async (result) => {
        if (result.length > 0) {
          if (result[0].status == 'ocupied') return  // Ya está ocupada
          await Transactions.openTransaction(result[0], sessions[0]._id)
          await Rooms.setRoomStatus(result[0]._id, 'ocupied')
          serialport.close()
          window.location.reload()
          dispatchEvent(new CustomEvent('serial-data', { detail: data.toString() }))
        }
      })
    }
  })
}
```

**Cómo modificarlo:**

**Agregar validaciones adicionales:**
```javascript
function handleOpenTransaction(data) {
  Sessions.getSessionStatus().then((sessions) => {
    if (sessions.length == 0) {
      console.log('No hay sesión activa')
      return
    } else {
      Rooms.getRoomBySerial(data.toString().slice(1)).then(async (result) => {
        if (result.length > 0) {
          if (result[0].status == 'ocupied') {
            console.log('Habitación ya ocupada')
            return
          }
          // Agregar tu validación aquí
          if (result[0].maintenance) {
            console.log('Habitación en mantenimiento')
            return
          }
          // Continuar con la apertura...
        } else {
          console.log('Habitación no encontrada')
        }
      })
    }
  })
}
```

### 2. handleCloseTransaction

**Ubicación:** `public/preload.js` (línea ~268-314)

**¿Qué hace?**
1. Busca la habitación por su número de serie
2. Obtiene la configuración de tarifas
3. Obtiene la información del negocio
4. Busca la transacción activa de esa habitación
5. Calcula el tiempo transcurrido y el costo
6. Calcula el costo de productos
7. Calcula el total
8. Cierra la transacción
9. Cambia el estado de la habitación a "available"
10. Genera e imprime el recibo
11. Recarga la página

**Código (simplificado):**
```javascript
const handleCloseTransaction = async (data) => {
  let rooms = await Rooms.getRoomBySerial(data.toString().slice(1))
  let configs = await Configuration.getConfigurationById(rooms[0].config_id)
  let business = await Business.getBusinessConfiguration()
  
  Transactions.getTransactionByRoom(room._id).then(async (transaction) => {
    // Calcular costos...
    let transactionToClose = {
      total_price: total_cost,
      status: "closed",
      // ... más datos
    }
    Transactions.closeTransaction(transaction._id, transactionToClose).then((result) => {
      Rooms.setRoomStatus(room._id, 'available')
      serialport.close()
      let receipt = generateReceipt({...transaction, ...transactionToClose, business})
      createPDF(receipt)
      window.location.reload()
    })
  })
}
```

**Nota:** Esta función está comentada en el código actual. Para activarla, descomenta la línea 230.

### 3. writeonSer

**Ubicación:** `public/preload.js` (línea ~316-323)

**Descripción:** Envía un comando al puerto serial

**Parámetros:**
- `data`: String con el comando a enviar

**Código:**
```javascript
function writeonSer(data) {
  serialport.write(data, function (err) {
    if (err) {
      return console.log('Error on write: ', err.message)
    }
    console.log('message written')
  })
}
```

**Uso en React:**
```javascript
// Abrir habitación
window.api.writeonSer('A101')

// Cerrar habitación
window.api.writeonSer('C101')
```

**Cómo modificarlo:**

**Agregar validación:**
```javascript
function writeonSer(data) {
  if (!serialport.isOpen) {
    console.log('Puerto serial no está abierto')
    return
  }
  serialport.write(data, function (err) {
    if (err) {
      return console.log('Error on write: ', err.message)
    }
    console.log('message written:', data)
  })
}
```

### 4. testSerialPort

**Ubicación:** `public/preload.js` (línea ~235-237)

**Descripción:** Verifica si el puerto serial está abierto

**Retorna:** `true` si está abierto, `false` si no

**Código:**
```javascript
const testSerialPort = () => {
  return serialport.isOpen
}
```

**Uso en React:**
```javascript
const isOpen = window.api.testSerialPort()
if (isOpen) {
  console.log('Puerto serial conectado')
} else {
  console.log('Puerto serial desconectado')
}
```

## Eventos del Puerto Serial

### Evento: 'open'

Se dispara cuando el puerto serial se abre exitosamente.

**Ubicación:** `public/preload.js` (línea ~225-233)

```javascript
serialport.on('open', function () {
  serialport.on('data', function (data) {
    // Procesar datos recibidos
  })
})
```

**¿Qué hacer aquí?**
- Configurar listeners para recibir datos
- Inicializar variables necesarias
- Mostrar mensaje de conexión exitosa

### Evento: 'data'

Se dispara cuando se reciben datos del puerto serial.

**Ubicación:** `public/preload.js` (línea ~226-232)

```javascript
serialport.on('data', function (data) {
  if (data.toString().split('')[0] == 'A') {
    handleOpenTransaction(data)
  } else if (data.toString().split('')[0] == 'C') {
    //handleCloseTransaction(data)
  }
})
```

**¿Qué hacer aquí?**
- Procesar los datos recibidos
- Decidir qué acción tomar según el mensaje
- Validar el formato del mensaje

**Cómo modificar para recibir otros tipos de mensajes:**
```javascript
serialport.on('data', function (data) {
  const message = data.toString().trim()
  const command = message[0]
  const serial = message.slice(1)
  
  switch(command) {
    case 'A':
      handleOpenTransaction(data)
      break
    case 'C':
      handleCloseTransaction(data)
      break
    case 'S':  // Nuevo comando: Estado
      handleStatusRequest(data)
      break
    default:
      console.log('Comando desconocido:', command)
  }
})
```

### Evento: 'close'

Se dispara cuando el puerto serial se cierra.

**Ubicación:** `public/preload.js` (línea ~241-243)

```javascript
serialport.on('close', function () {
  serialport.destroy()
})
```

**¿Qué hacer aquí?**
- Limpiar recursos
- Intentar reconectar (opcional)
- Notificar a la interfaz

**Cómo agregar reconexión automática:**
```javascript
serialport.on('close', function () {
  serialport.destroy()
  // Intentar reconectar después de 2 segundos
  setTimeout(() => {
    try {
      serialport.open()
    } catch (err) {
      console.log('Error al reconectar:', err)
    }
  }, 2000)
})
```

### Evento: 'error'

Se dispara cuando ocurre un error con el puerto serial.

**Ubicación:** `public/preload.js` (línea ~245-247)

```javascript
serialport.on('error', function (err) {
  serialport.destroy()
})
```

**¿Qué hacer aquí?**
- Manejar el error apropiadamente
- Notificar al usuario
- Intentar recuperarse si es posible

**Cómo mejorar el manejo de errores:**
```javascript
serialport.on('error', function (err) {
  console.error('Error en puerto serial:', err.message)
  serialport.destroy()
  // Notificar a la interfaz de usuario
  dispatchEvent(new CustomEvent('serial-error', { detail: err.message }))
})
```

## Uso desde la Interfaz de React

### Abrir Habitación Manualmente

**Ubicación:** `src/views/theme/habitaciones/Habitaciones.js`

```javascript
const handleClickControl = async (sala) => {
  if (sala.status == 'poweroff') {
    await window.api.Rooms.setRoomStatus(sala._id, 'ocupied')
    window.api.writeonSer(`A${sala.serial}`)  // Enviar comando
    // ...
  }
}
```

### Cerrar Habitación Manualmente

```javascript
const handleClickControlOff = async (sala) => {
  if (sala.status == 'ocupied') {
    await window.api.Rooms.setRoomStatus(sala._id, 'poweroff')
    window.api.writeonSer(`C${sala.serial}`)  // Enviar comando
    // ...
  }
}
```

### Verificar Estado del Puerto

```javascript
const [serialPortStatus, setSerialPortStatus] = useState(false)

useEffect(() => {
  setSerialPortStatus(window.api.testSerialPort())
}, [])
```

## Protocolo de Comunicación Completo

### Formato de Mensajes

Todos los mensajes deben seguir este formato:
- **Primer carácter:** Comando (A, C, S, etc.)
- **Resto del mensaje:** Datos (número de serie, parámetros, etc.)

### Ejemplos de Protocolos Extendidos

#### Protocolo con Checksum

```javascript
// Enviar mensaje con checksum
function sendWithChecksum(command, serial) {
  const message = `${command}${serial}`
  const checksum = calculateChecksum(message)
  const fullMessage = `${message}${checksum}`
  window.api.writeonSer(fullMessage)
}

function calculateChecksum(data) {
  let sum = 0
  for (let i = 0; i < data.length; i++) {
    sum += data.charCodeAt(i)
  }
  return String.fromCharCode(sum % 256)
}
```

#### Protocolo con Confirmación

```javascript
// Esperar confirmación después de enviar
function sendAndWait(command, serial, timeout = 5000) {
  return new Promise((resolve, reject) => {
    window.api.writeonSer(`${command}${serial}`)
    
    const timer = setTimeout(() => {
      reject(new Error('Timeout esperando confirmación'))
    }, timeout)
    
    // Escuchar confirmación
    window.addEventListener('serial-confirm', (event) => {
      clearTimeout(timer)
      resolve(event.detail)
    })
  })
}
```

## Solución de Problemas

### Problema: El puerto serial no se abre

**Causas posibles:**
- Puerto incorrecto
- Puerto ya en uso por otra aplicación
- Dispositivo no conectado
- Permisos insuficientes (Linux/Mac)

**Soluciones:**
1. Verifica que el puerto sea correcto
2. Cierra otras aplicaciones que puedan estar usando el puerto
3. Verifica que el dispositivo esté conectado
4. En Linux, agrega tu usuario al grupo `dialout`: `sudo usermod -a -G dialout $USER`

### Problema: No se reciben mensajes

**Causas posibles:**
- Baud rate incorrecto
- Formato de mensaje incorrecto
- Cable defectuoso
- Dispositivo no está enviando datos

**Soluciones:**
1. Verifica que el baud rate coincida con el dispositivo
2. Verifica el formato de los mensajes
3. Prueba con otro cable
4. Usa un monitor serial para verificar que el dispositivo esté enviando datos

### Problema: Mensajes corruptos o incompletos

**Causas posibles:**
- Velocidad muy alta
- Interferencias
- Buffer desbordado

**Soluciones:**
1. Reduce el baud rate
2. Usa cables de mejor calidad y más cortos
3. Agrega un delimitador de mensajes (ej: `\n` o `\r\n`)

### Problema: El puerto se cierra inesperadamente

**Causas posibles:**
- Error en el dispositivo
- Desconexión física
- Error en el código

**Soluciones:**
1. Implementa reconexión automática (ver sección de eventos)
2. Verifica las conexiones físicas
3. Revisa los logs de error

## Cómo Agregar Nuevos Comandos

### Paso 1: Agregar el Handler

En `public/preload.js`, agrega el manejo del nuevo comando:

```javascript
serialport.on('data', function (data) {
  const message = data.toString().trim()
  const command = message[0]
  
  if (command == 'A') {
    handleOpenTransaction(data)
  } else if (command == 'C') {
    handleCloseTransaction(data)
  } else if (command == 'N') {  // Nuevo comando
    handleNewCommand(data)
  }
})
```

### Paso 2: Crear la Función Handler

```javascript
function handleNewCommand(data) {
  const serial = data.toString().slice(1)
  // Tu lógica aquí
  console.log('Nuevo comando recibido para habitación:', serial)
}
```

### Paso 3: Exponer Función para Enviar (si es necesario)

Si necesitas enviar el comando desde React:

```javascript
contextBridge.exposeInMainWorld('api', {
  // ... otras funciones ...
  sendNewCommand: (serial) => {
    writeonSer(`N${serial}`)
  }
})
```

### Paso 4: Usar en React

```javascript
window.api.sendNewCommand('101')
```

## Mejores Prácticas

### 1. Validar Datos Recibidos

Siempre valida los datos antes de procesarlos:

```javascript
serialport.on('data', function (data) {
  const message = data.toString().trim()
  if (message.length < 2) {
    console.log('Mensaje muy corto:', message)
    return
  }
  // Procesar mensaje...
})
```

### 2. Manejar Errores Apropiadamente

```javascript
function writeonSer(data) {
  if (!serialport.isOpen) {
    console.error('Puerto serial no está abierto')
    return false
  }
  
  serialport.write(data, function (err) {
    if (err) {
      console.error('Error al escribir:', err.message)
      return false
    }
    return true
  })
}
```

### 3. Usar Timeouts

Para operaciones que esperan respuesta:

```javascript
function sendCommandAndWait(command, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Timeout'))
    }, timeout)
    
    // Configurar listener temporal
    const handler = (event) => {
      clearTimeout(timer)
      removeEventListener('serial-response', handler)
      resolve(event.detail)
    }
    addEventListener('serial-response', handler)
    
    // Enviar comando
    writeonSer(command)
  })
}
```

### 4. Logging

Mantén logs de las comunicaciones para debugging:

```javascript
function writeonSer(data) {
  console.log(`[SERIAL OUT] ${data}`)
  serialport.write(data, function (err) {
    if (err) {
      console.error(`[SERIAL ERROR] ${err.message}`)
    } else {
      console.log(`[SERIAL OK] ${data}`)
    }
  })
}

serialport.on('data', function (data) {
  console.log(`[SERIAL IN] ${data.toString()}`)
  // Procesar datos...
})
```

## Resumen de Archivos

| Archivo | Propósito | Dónde Modificar Para... |
|---------|-----------|------------------------|
| `public/preload.js` | Lógica completa del puerto serial | Cambiar puerto, baud rate, agregar comandos |
| `src/views/theme/habitaciones/Habitaciones.js` | Uso del puerto desde la UI | Enviar comandos manuales, mostrar estado |

## Dependencias

- `serialport`: Librería para comunicación serial
- `@serialport/parser-*`: Parsers para diferentes formatos de datos

---

*Última actualización: Este documento cubre el sistema completo de comunicación serial. Para cambios en el protocolo, coordina con el hardware que se conectará al puerto serial.*

