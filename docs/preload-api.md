# Documentación de preload.js - API del Sistema

## Introducción

El archivo `preload.js` es uno de los más importantes de la aplicación. Actúa como un **puente de comunicación** entre la interfaz de React (que corre en el navegador) y el sistema Electron (que tiene acceso al sistema operativo y a la base de datos).

**Ubicación:** `public/preload.js`

## ¿Qué es preload.js?

En aplicaciones Electron, por razones de seguridad, el código de React (renderer process) no puede acceder directamente a Node.js ni a la base de datos. El archivo `preload.js` se ejecuta antes de que se cargue la página web y expone funciones seguras que React puede usar.

Piensa en `preload.js` como un **traductor** que permite que React "hable" con Electron de forma segura.

## Estructura General

El archivo está organizado en varias secciones:

1. **Importaciones** - Carga los módulos necesarios
2. **Funciones auxiliares** - Funciones de ayuda
3. **Controladores** - Objetos que agrupan funciones relacionadas
4. **Comunicación Serial** - Manejo del puerto serial
5. **Exposición de API** - Hace las funciones disponibles para React

## API Disponible para React

Todas las funciones están disponibles a través de `window.api` en el código de React. Por ejemplo:

```javascript
// En cualquier componente de React:
const rooms = await window.api.Rooms.getRooms()
```

## Controladores Disponibles

### 1. RoomsControl - Gestión de Habitaciones

Controla todas las operaciones relacionadas con las habitaciones del motel.

**Funciones disponibles:**

#### `getRooms()`
- **Descripción:** Obtiene todas las habitaciones registradas en el sistema
- **Retorna:** Array de objetos con información de cada habitación
- **Uso en React:**
```javascript
const rooms = await window.api.Rooms.getRooms()
```

#### `setRoomStatus(id, status)`
- **Descripción:** Cambia el estado de una habitación
- **Parámetros:**
  - `id`: ID único de la habitación
  - `status`: Nuevo estado ('available', 'ocupied', 'closing', 'poweroff')
- **Retorna:** Número de registros actualizados
- **Uso en React:**
```javascript
await window.api.Rooms.setRoomStatus('habitacion123', 'ocupied')
```

#### `createRoom(serial)`
- **Descripción:** Crea una nueva habitación
- **Parámetros:**
  - `serial`: Número de serie o identificador de la habitación
- **Retorna:** Objeto de la habitación creada
- **Uso en React:**
```javascript
const newRoom = await window.api.Rooms.createRoom('101')
```

#### `deleteRoom(id)`
- **Descripción:** Elimina una habitación del sistema
- **Parámetros:**
  - `id`: ID único de la habitación a eliminar
- **Retorna:** Número de registros eliminados
- **Uso en React:**
```javascript
await window.api.Rooms.deleteRoom('habitacion123')
```

#### `setRoomStatusBySerial(serial, status)`
- **Descripción:** Cambia el estado de una habitación usando su número de serie
- **Parámetros:**
  - `serial`: Número de serie de la habitación
  - `status`: Nuevo estado
- **Retorna:** Número de registros actualizados
- **Uso en React:**
```javascript
await window.api.Rooms.setRoomStatusBySerial('101', 'available')
```

#### `getRoomBySerial(serial)`
- **Descripción:** Busca una habitación por su número de serie
- **Parámetros:**
  - `serial`: Número de serie a buscar
- **Retorna:** Array con la habitación encontrada (o vacío si no existe)
- **Uso en React:**
```javascript
const room = await window.api.Rooms.getRoomBySerial('101')
```

---

### 2. TransactionsControl - Gestión de Transacciones

Controla todas las operaciones relacionadas con las transacciones (apertura y cierre de habitaciones).

**Funciones disponibles:**

#### `getTransactions()`
- **Descripción:** Obtiene todas las transacciones del sistema
- **Retorna:** Array de todas las transacciones
- **Uso en React:**
```javascript
const transactions = await window.api.Transactions.getTransactions()
```

#### `openTransaction(id, session_id)`
- **Descripción:** Abre una nueva transacción (cuando se ocupa una habitación)
- **Parámetros:**
  - `id`: ID de la habitación
  - `session_id`: ID de la sesión de trabajo activa
- **Retorna:** Objeto de la transacción creada
- **Uso en React:**
```javascript
const transaction = await window.api.Transactions.openTransaction(roomId, sessionId)
```

#### `closeTransaction(id, data)`
- **Descripción:** Cierra una transacción (cuando se libera una habitación)
- **Parámetros:**
  - `id`: ID de la transacción a cerrar
  - `data`: Objeto con los datos de cierre (total_price, products, etc.)
- **Retorna:** Número de registros actualizados
- **Uso en React:**
```javascript
await window.api.Transactions.closeTransaction(transactionId, {
  total_price: 50000,
  status: 'closed',
  closed_at: new Date(),
  // ... más datos
})
```

#### `getTransactionByRoom(id)`
- **Descripción:** Obtiene la transacción activa de una habitación específica
- **Parámetros:**
  - `id`: ID de la habitación
- **Retorna:** Array con la transacción (o vacío si no hay transacción activa)
- **Uso en React:**
```javascript
const transaction = await window.api.Transactions.getTransactionByRoom(roomId)
```

#### `getTransactionsBySession(id)`
- **Descripción:** Obtiene todas las transacciones de una sesión de trabajo
- **Parámetros:**
  - `id`: ID de la sesión
- **Retorna:** Array de transacciones
- **Uso en React:**
```javascript
const transactions = await window.api.Transactions.getTransactionsBySession(sessionId)
```

#### `getTransactionsOfTheWeek()`
- **Descripción:** Obtiene todas las transacciones de la semana actual
- **Retorna:** Array de transacciones
- **Uso en React:**
```javascript
const weekTransactions = await window.api.Transactions.getTransactionsOfTheWeek()
```

#### `getTransactionsOfTheDay()`
- **Descripción:** Obtiene todas las transacciones del día actual
- **Retorna:** Array de transacciones
- **Uso en React:**
```javascript
const dayTransactions = await window.api.Transactions.getTransactionsOfTheDay()
```

#### `deleteTransaction(id)`
- **Descripción:** Elimina una transacción del sistema
- **Parámetros:**
  - `id`: ID de la transacción a eliminar
- **Retorna:** Número de registros eliminados
- **Uso en React:**
```javascript
await window.api.Transactions.deleteTransaction(transactionId)
```

#### `deleteTransactionsByDate(date)`
- **Descripción:** Elimina todas las transacciones de una fecha específica
- **Parámetros:**
  - `date`: Fecha de la cual eliminar transacciones
- **Retorna:** Número de registros eliminados
- **Uso en React:**
```javascript
await window.api.Transactions.deleteTransactionsByDate(new Date('2024-01-15'))
```

---

### 3. ProductsControl - Gestión de Productos

Controla todas las operaciones relacionadas con los productos que se venden.

**Funciones disponibles:**

#### `getProducts()`
- **Descripción:** Obtiene todos los productos disponibles
- **Retorna:** Array de productos
- **Uso en React:**
```javascript
const products = await window.api.Products.getProducts()
```

#### `createProduct(data)`
- **Descripción:** Crea un nuevo producto
- **Parámetros:**
  - `data`: Objeto con los datos del producto (name, price, description, etc.)
- **Retorna:** Objeto del producto creado
- **Uso en React:**
```javascript
const newProduct = await window.api.Products.createProduct({
  name: 'Coca Cola',
  price: 5000,
  description: 'Bebida gaseosa'
})
```

#### `updateProduct(id, data)`
- **Descripción:** Actualiza los datos de un producto existente
- **Parámetros:**
  - `id`: ID del producto a actualizar
  - `data`: Objeto con los nuevos datos
- **Retorna:** Número de registros actualizados
- **Uso en React:**
```javascript
await window.api.Products.updateProduct(productId, {
  price: 6000  // Nuevo precio
})
```

#### `hideProduct(id)`
- **Descripción:** Oculta un producto (no lo elimina, solo lo marca como oculto)
- **Parámetros:**
  - `id`: ID del producto a ocultar
- **Retorna:** Número de registros actualizados
- **Uso en React:**
```javascript
await window.api.Products.hideProduct(productId)
```

---

### 4. SessionsControl - Gestión de Sesiones de Trabajo

Controla las sesiones de trabajo (turnos de los empleados).

**Funciones disponibles:**

#### `openSession(data)`
- **Descripción:** Abre una nueva sesión de trabajo
- **Parámetros:**
  - `data`: Objeto con los datos de la sesión (fecha, operador, etc.)
- **Retorna:** Objeto de la sesión creada
- **Uso en React:**
```javascript
const session = await window.api.Sessions.openSession({
  opened_at: new Date(),
  operator_name: 'Juan Pérez'
})
```

#### `closeSession(data)`
- **Descripción:** Cierra una sesión de trabajo
- **Parámetros:**
  - `data`: Objeto con los datos de cierre
- **Retorna:** Número de registros actualizados
- **Uso en React:**
```javascript
await window.api.Sessions.closeSession({
  closed_at: new Date(),
  total_sales: 500000
})
```

#### `getSessionStatus()`
- **Descripción:** Obtiene el estado de las sesiones (sesiones activas)
- **Retorna:** Array de sesiones activas
- **Uso en React:**
```javascript
const activeSessions = await window.api.Sessions.getSessionStatus()
```

#### `getSessionsOfTheMonth()`
- **Descripción:** Obtiene todas las sesiones del mes actual
- **Retorna:** Array de sesiones
- **Uso en React:**
```javascript
const monthSessions = await window.api.Sessions.getSessionsOfTheMonth()
```

#### `getSessionById(id)`
- **Descripción:** Obtiene una sesión específica por su ID
- **Parámetros:**
  - `id`: ID de la sesión
- **Retorna:** Objeto de la sesión
- **Uso en React:**
```javascript
const session = await window.api.Sessions.getSessionById(sessionId)
```

#### `getSessionByRange(start, end)`
- **Descripción:** Obtiene sesiones dentro de un rango de fechas
- **Parámetros:**
  - `start`: Fecha de inicio
  - `end`: Fecha de fin
- **Retorna:** Array de sesiones
- **Uso en React:**
```javascript
const sessions = await window.api.Sessions.getSessionByRange(
  new Date('2024-01-01'),
  new Date('2024-01-31')
)
```

#### `deleteSessionsByDate(date)`
- **Descripción:** Elimina todas las sesiones de una fecha específica
- **Parámetros:**
  - `date`: Fecha de la cual eliminar sesiones
- **Retorna:** Número de registros eliminados
- **Uso en React:**
```javascript
await window.api.Sessions.deleteSessionsByDate(new Date('2024-01-15'))
```

---

### 5. ConfigurationControl - Gestión de Configuración

Controla la configuración del sistema (tarifas, fracciones de tiempo, etc.).

**Funciones disponibles:**

#### `getConfiguration()`
- **Descripción:** Obtiene todas las configuraciones del sistema
- **Retorna:** Array de configuraciones
- **Uso en React:**
```javascript
const configs = await window.api.Configuration.getConfiguration()
```

#### `setConfiguration(data)`
- **Descripción:** Crea una nueva configuración
- **Parámetros:**
  - `data`: Objeto con los datos de la configuración
- **Retorna:** Objeto de la configuración creada
- **Uso en React:**
```javascript
const config = await window.api.Configuration.setConfiguration({
  name: 'Tarifa Normal',
  hour_value: 20000,
  fraction_value: 5000,
  fraction_time: 15
})
```

#### `updateConfiguration(id, data)`
- **Descripción:** Actualiza una configuración existente
- **Parámetros:**
  - `id`: ID de la configuración
  - `data`: Objeto con los nuevos datos
- **Retorna:** Número de registros actualizados
- **Uso en React:**
```javascript
await window.api.Configuration.updateConfiguration(configId, {
  hour_value: 25000
})
```

#### `deleteConfiguration(id)`
- **Descripción:** Elimina una configuración
- **Parámetros:**
  - `id`: ID de la configuración a eliminar
- **Retorna:** Número de registros eliminados
- **Uso en React:**
```javascript
await window.api.Configuration.deleteConfiguration(configId)
```

#### `getConfigurationById(id)`
- **Descripción:** Obtiene una configuración específica por su ID
- **Parámetros:**
  - `id`: ID de la configuración
- **Retorna:** Array con la configuración
- **Uso en React:**
```javascript
const config = await window.api.Configuration.getConfigurationById(configId)
```

---

### 6. BusinessControl - Gestión de Datos del Negocio

Controla la información de la empresa/negocio.

**Funciones disponibles:**

#### `getBusinessConfiguration()`
- **Descripción:** Obtiene la configuración del negocio (nombre, logo, etc.)
- **Retorna:** Objeto con la información del negocio
- **Uso en React:**
```javascript
const business = await window.api.Business.getBusinessConfiguration()
```

#### `setBusinessConfiguration(data)`
- **Descripción:** Actualiza la configuración del negocio
- **Parámetros:**
  - `data`: Objeto con los datos del negocio
- **Retorna:** Objeto actualizado
- **Uso en React:**
```javascript
await window.api.Business.setBusinessConfiguration({
  company_name: 'Motel El Paraíso',
  address: 'Calle 123',
  phone: '555-1234'
})
```

---

### 7. UsersControl - Gestión de Usuarios

Controla las operaciones relacionadas con usuarios y contraseñas de administrador.

**Funciones disponibles:**

#### `setAdminPassword(password)`
- **Descripción:** Establece o cambia la contraseña de administrador
- **Parámetros:**
  - `password`: Nueva contraseña (se encripta automáticamente)
- **Retorna:** Resultado de la operación
- **Uso en React:**
```javascript
await window.api.Users.setAdminPassword('nuevaContraseña123')
```

#### `checkAdminPassword(password)`
- **Descripción:** Verifica si una contraseña es correcta
- **Parámetros:**
  - `password`: Contraseña a verificar
- **Retorna:** `true` si es correcta, `false` si no
- **Uso en React:**
```javascript
const isValid = await window.api.Users.checkAdminPassword('contraseña')
if (isValid) {
  // Contraseña correcta
}
```

#### `getIsAdminPasswordSet()`
- **Descripción:** Verifica si ya existe una contraseña de administrador configurada
- **Retorna:** `true` si existe, `false` si no
- **Uso en React:**
```javascript
const isSet = await window.api.Users.getIsAdminPasswordSet()
```

#### `createAdminDefault()`
- **Descripción:** Crea un usuario administrador por defecto (si no existe)
- **Retorna:** Resultado de la operación
- **Uso en React:**
```javascript
await window.api.Users.createAdminDefault()
```

---

### 8. SalesControl - Gestión de Ventas

Controla las ventas de productos.

**Funciones disponibles:**

#### `createSale(data)`
- **Descripción:** Registra una nueva venta de productos
- **Parámetros:**
  - `data`: Array de productos vendidos
- **Retorna:** Objeto de la venta creada
- **Uso en React:**
```javascript
await window.api.Sales.createSale([
  { product_id: 'prod1', quantity: 2, price: 5000 },
  { product_id: 'prod2', quantity: 1, price: 3000 }
])
```

---

### 9. TurnControl - Gestión de Turnos

Controla los turnos de trabajo.

**Funciones disponibles:**

#### `createTurn(data)`
- **Descripción:** Crea un nuevo turno
- **Parámetros:**
  - `data`: Objeto con los datos del turno
- **Retorna:** Objeto del turno creado
- **Uso en React:**
```javascript
const turn = await window.api.Turns.createTurn({
  session_id: sessionId,
  operator_name: 'Juan Pérez',
  started_at: new Date()
})
```

#### `getTurnBySessionId(session_id)`
- **Descripción:** Obtiene el turno asociado a una sesión
- **Parámetros:**
  - `session_id`: ID de la sesión
- **Retorna:** Objeto del turno
- **Uso en React:**
```javascript
const turn = await window.api.Turns.getTurnBySessionId(sessionId)
```

---

## Funciones Especiales

### `createPDF(html)`
- **Descripción:** Genera e imprime un PDF/recibo
- **Parámetros:**
  - `html`: Array con la estructura del recibo (ver documentación de recibos)
- **Uso en React:**
```javascript
const receipt = window.api.generateReceipt(transactionData)
window.api.createPDF(receipt)
```

### `generateReceipt(transaction)`
- **Descripción:** Genera la estructura de datos para un recibo
- **Parámetros:**
  - `transaction`: Objeto con los datos de la transacción
- **Retorna:** Array con la estructura del recibo
- **Uso en React:**
```javascript
const receipt = window.api.generateReceipt({
  room_name: '101',
  total_price: 50000,
  // ... más datos
})
```

### `writeonSer(data)`
- **Descripción:** Envía un comando al puerto serial
- **Parámetros:**
  - `data`: String con el comando (ej: 'A101' para abrir habitación 101)
- **Uso en React:**
```javascript
window.api.writeonSer('A101')  // Abrir habitación 101
window.api.writeonSer('C101')  // Cerrar habitación 101
```

### `testSerialPort()`
- **Descripción:** Verifica si el puerto serial está abierto y funcionando
- **Retorna:** `true` si está abierto, `false` si no
- **Uso en React:**
```javascript
const isOpen = window.api.testSerialPort()
if (isOpen) {
  console.log('Puerto serial conectado')
}
```

### `SaveImage(data)`
- **Descripción:** Guarda una imagen en formato base64
- **Parámetros:**
  - `data`: String en base64 de la imagen
- **Uso en React:**
```javascript
window.api.SaveImage(imageBase64String)
```

### `customReload()`
- **Descripción:** Recarga la aplicación cerrando el puerto serial primero
- **Uso en React:**
```javascript
window.api.customReload()
```

### `StorageJSON`
- **Descripción:** Controlador para almacenamiento local (no usado frecuentemente)
- **Funciones:**
  - `set(key, value)`: Guarda un valor
  - `get(key)`: Obtiene un valor

---

## Funciones Auxiliares Internas

Estas funciones no están expuestas a React, pero son importantes para el funcionamiento interno:

### `calculateTimeDiference(date1, date2, config)`
- **Descripción:** Calcula la diferencia de tiempo entre dos fechas y el costo
- **Parámetros:**
  - `date1`: Fecha de inicio
  - `date2`: Fecha de fin
  - `config`: Configuración de tarifas
- **Retorna:** Array `[horas, minutos, fracciones, costo]`

### `isAdminPasswordSet()`
- **Descripción:** Verifica y crea el usuario administrador por defecto si no existe
- Se ejecuta automáticamente al cargar el preload

---

## Cómo Agregar una Nueva Función a la API

Si necesitas agregar una nueva función que React pueda usar:

### Paso 1: Agregar la Función al Controlador Apropiado

Por ejemplo, si quieres agregar una función para obtener habitaciones disponibles:

1. Encuentra el controlador apropiado (en este caso `RoomsControl`)
2. Agrega la función:

```javascript
const RoomsControl = () => {
  return {
    // ... funciones existentes ...
    
    getAvailableRooms: () => {
      return Rooms.getAvailableRooms()  // Esta función debe existir en el modelo
    }
  }
}
```

### Paso 2: Exponer la Función

Asegúrate de que el controlador esté incluido en la exposición final:

```javascript
contextBridge.exposeInMainWorld('api', {
  Rooms: RoomsControl(),
  // ... otros controladores ...
})
```

### Paso 3: Usar en React

Ahora puedes usar la función en cualquier componente React:

```javascript
const availableRooms = await window.api.Rooms.getAvailableRooms()
```

---

## Manejo de Errores

Todas las funciones que interactúan con la base de datos pueden fallar. Siempre usa `try-catch` en React:

```javascript
try {
  const rooms = await window.api.Rooms.getRooms()
  // Usar rooms...
} catch (error) {
  console.error('Error al obtener habitaciones:', error)
  // Mostrar mensaje al usuario
}
```

---

## Resumen de Controladores

| Controlador | Propósito Principal | Funciones Principales |
|------------|---------------------|----------------------|
| `Rooms` | Gestión de habitaciones | getRooms, setRoomStatus, createRoom |
| `Transactions` | Gestión de transacciones | openTransaction, closeTransaction, getTransactions |
| `Products` | Gestión de productos | getProducts, createProduct, updateProduct |
| `Sessions` | Gestión de sesiones | openSession, closeSession, getSessionStatus |
| `Configuration` | Configuración del sistema | getConfiguration, setConfiguration |
| `Business` | Datos del negocio | getBusinessConfiguration, setBusinessConfiguration |
| `Users` | Usuarios y contraseñas | setAdminPassword, checkAdminPassword |
| `Sales` | Ventas de productos | createSale |
| `Turns` | Turnos de trabajo | createTurn, getTurnBySessionId |

---

*Última actualización: Este documento cubre todas las funciones disponibles en la API de preload.js. Para detalles sobre cómo se implementan internamente, consulta el código fuente en `public/preload.js`.*

