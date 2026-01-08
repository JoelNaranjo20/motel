# Documentación del Sistema de Verificación de Claves (Licencias)

## Introducción

El sistema de verificación de claves es un mecanismo de seguridad que asegura que la aplicación solo se ejecute en equipos autorizados. Utiliza un servicio externo llamado Keygen para validar las licencias.

**Archivos relacionados:**
- `public/electron.js` - Contiene la lógica principal de verificación
- `public/license.js` - Script del formulario de activación
- `public/gate.html` - Interfaz de activación de licencia

## ¿Cómo Funciona el Sistema?

El sistema funciona en varios pasos:

1. **Al iniciar la aplicación**, verifica si existe una licencia guardada
2. **Si no hay licencia**, muestra una ventana para ingresar la clave
3. **Valida la clave** con el servidor de Keygen
4. **Registra el equipo** (máquina) asociado a la licencia
5. **Guarda la licencia** localmente para futuros inicios
6. **Si todo es correcto**, abre la aplicación principal

## Flujo Detallado del Proceso

### Paso 1: Inicio de la Aplicación

Cuando la aplicación Electron se inicia, el archivo `electron.js` ejecuta el siguiente código:

```javascript
app.whenReady().then(() => {
  storage.get('license', async function (error, data) {
    if (error) throw error
    if (data && data.key && data.fingerprint && data.fingerprint === await machineId()) {
      createWindow()  // Licencia válida, abrir aplicación
    } else {
      gateCreateWindowWithLicense(createWindow)  // Mostrar ventana de activación
    }
  })
})
```

**¿Qué hace esto?**
- Busca una licencia guardada en el almacenamiento local
- Verifica que la licencia tenga una clave y un fingerprint (identificador único del equipo)
- Compara el fingerprint guardado con el fingerprint actual del equipo
- Si coinciden, abre la aplicación normalmente
- Si no coinciden o no existe licencia, muestra la ventana de activación

### Paso 2: Ventana de Activación (Gate)

Si no hay licencia válida, se crea una ventana especial llamada "Gate":

**Características de la ventana:**
- Tamaño: 400x600 píxeles
- Sin bordes (frame: false)
- No redimensionable
- Carga el archivo `public/gate.html`

**Código relevante:**
```javascript
const gateWindow = new BrowserWindow({
  resizable: false,
  frame: false,
  width: 400,
  height: 600,
  webPreferences: {
    devTools: isDev,
    preload: path.join(__dirname, './license.js'),
  },
})
gateWindow.loadFile('./public/gate.html')
```

### Paso 3: Formulario de Activación

El usuario debe completar un formulario con:
- **Clave de licencia**: La clave proporcionada al comprar/obtener la licencia
- **Nombre**: Nombre del usuario o empresa
- **Email**: Correo electrónico del usuario

**Archivo:** `public/gate.html` (interfaz)  
**Archivo:** `public/license.js` (lógica del formulario)

### Paso 4: Validación de la Clave

Cuando el usuario envía el formulario, se ejecuta la función `validateLicenseKey`:

**Función:** `validateLicenseKey(key)`

**Ubicación:** `public/electron.js` (línea ~14)

**¿Qué hace?**
1. Hace una petición HTTP POST al servidor de Keygen
2. Envía la clave de licencia y el fingerprint del equipo
3. El servidor valida la clave y responde con el resultado

**Código:**
```javascript
async function validateLicenseKey(key) {
  const validation = await fetch(
    `https://api.keygen.sh/v1/accounts/77892ed5-33c1-4780-bcd5-29e9e9638b86/licenses/actions/validate-key`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        meta: { 
          key, 
          scope: {
            fingerprint: await machineId(),
          }
        },
      }),
    },
  )
  const result = await validation.json()
  if (result.errors) {
    return null  // Error en la validación
  }
  return result  // Validación exitosa
}
```

**Respuestas posibles del servidor:**
- `NOT_FOUND`: La clave no existe
- `NO_MACHINES`: La clave existe pero no tiene máquinas registradas (primera activación)
- `VALID`: La clave es válida
- `errors`: Hay algún error en la validación

### Paso 5: Registro de la Máquina

Si la validación es exitosa, se registra el equipo actual con la licencia:

**Función:** `activateMachineForLicense`

**Ubicación:** `public/electron.js` (línea ~39)

**¿Qué hace?**
1. Obtiene el fingerprint único del equipo (ID de máquina)
2. Envía una petición al servidor para registrar esta máquina con la licencia
3. Asocia la máquina con la licencia en el sistema de Keygen

**Código:**
```javascript
async function activateMachineForLicense(license, fingerprint, name, platform, version) {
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
        attributes: {
          fingerprint,
          name,
          platform,
          metadata: {
            version,
          },
        },
        relationships: {
          license: { data: { type: 'license', id: license?.id } },
        },
      },
    }),
  })
  return await req.json()
}
```

### Paso 6: Verificación de Máquinas Existentes

Antes de registrar una nueva máquina, el sistema verifica cuántas máquinas ya están registradas con esa licencia:

```javascript
const machines = result.data?.relationships?.machines?.meta?.count || 0
if (machines > 0) {
  // La licencia ya está activada en otro equipo
  gateWindow.webContents.send('GATE_SUBMIT_FAILED', {
    message: 'La licencia ya ha sido activada en otro equipo'
  })
  return
}
```

**¿Por qué es importante?**
- Previene que una misma licencia se use en múltiples equipos
- Protege los derechos del desarrollador
- Limita el uso a un solo equipo por licencia

### Paso 7: Guardado Local de la Licencia

Si todo es correcto, se guarda la licencia localmente:

**Código:**
```javascript
storage.set('license', { key, fingerprint}, function (error) {
  if (error) throw error
})
```

**Ubicación del almacenamiento:**
- Windows: `%APPDATA%/administrador/storage/`
- macOS: `~/Library/Application Support/administrador/storage/`
- Linux: `~/.config/administrador/storage/`

**¿Qué se guarda?**
- `key`: La clave de licencia
- `fingerprint`: El identificador único del equipo

### Paso 8: Cierre de la Ventana de Activación

Una vez guardada la licencia, se cierra la ventana de activación y se abre la aplicación principal:

```javascript
gateWindow.close()
createWindow()  // Abre la ventana principal de la aplicación
```

## Códigos de Respuesta Detallados

### NOT_FOUND
- **Significado:** La clave de licencia no existe en el sistema
- **Acción:** Muestra mensaje de error "La licencia no existe"
- **Solución:** Verificar que la clave sea correcta

### NO_MACHINES
- **Significado:** La clave existe pero no tiene máquinas registradas (primera activación)
- **Acción:** Procede a registrar la máquina y activar la licencia
- **Resultado:** Licencia activada exitosamente

### VALID
- **Significado:** La clave es válida y puede ser usada
- **Acción:** Procede a registrar la máquina (si es necesario)
- **Resultado:** Licencia activada exitosamente

### Error: "La licencia ya ha sido activada en otro equipo"
- **Significado:** La licencia ya tiene una máquina registrada
- **Acción:** Bloquea la activación
- **Solución:** Usar la licencia en el equipo original o contactar soporte

### Error: "No se pudo activar la licencia"
- **Significado:** Hubo un problema al registrar la máquina
- **Acción:** Muestra mensaje de error
- **Solución:** Verificar conexión a internet o contactar soporte

## Identificador Único de Máquina (Fingerprint)

El sistema usa `node-machine-id` para generar un identificador único por equipo:

**Función:** `machineId()`

**Características:**
- Es único para cada equipo
- No cambia aunque se reinstale el sistema operativo (en la mayoría de casos)
- Se basa en características del hardware y sistema operativo

**Uso:**
```javascript
const fingerprint = await machineId()
```

## Almacenamiento de Licencias

El sistema usa `electron-json-storage` para guardar las licencias:

**Ubicación por defecto:**
```javascript
const defaultStoragePath = storage.getDefaultDataPath()
```

**Estructura del archivo guardado:**
```json
{
  "key": "LICENSE-KEY-HERE",
  "fingerprint": "MACHINE-FINGERPRINT-HERE"
}
```

## Flujo de Verificación en Cada Inicio

Cada vez que se inicia la aplicación:

1. **Lee el archivo de licencia** del almacenamiento local
2. **Obtiene el fingerprint actual** del equipo
3. **Compara** el fingerprint guardado con el actual
4. **Si coinciden:** Abre la aplicación normalmente
5. **Si no coinciden:** Muestra la ventana de activación

**Código de verificación:**
```javascript
if (data && data.key && data.fingerprint && data.fingerprint === await machineId()) {
  createWindow()  // Licencia válida
} else {
  gateCreateWindowWithLicense(createWindow)  // Necesita activación
}
```

## Manejo de Errores

### Error al Leer el Almacenamiento
```javascript
storage.get('license', async function (error, data) {
  if (error) throw error  // Se detiene la aplicación
  // ...
})
```

### Error en la Validación
```javascript
const result = await validateLicenseKey(key)
if (result.errors) {
  return null  // Retorna null si hay errores
}
```

### Error al Registrar la Máquina
```javascript
if (ActivateMachine.errors) {
  gateWindow.webContents.send('GATE_SUBMIT_FAILED', {
    message: 'No se pudo activar la licencia'
  })
  return
}
```

## Interfaz de Usuario (Gate)

### Archivo: `public/gate.html`

Este archivo contiene el formulario HTML que el usuario ve cuando necesita activar la licencia.

**Elementos principales:**
- Formulario con campos: clave, nombre, email
- Botón de envío
- Área para mostrar mensajes de error

### Archivo: `public/license.js`

Este archivo maneja la lógica del formulario:

**Funciones principales:**
- Escucha el evento de envío del formulario
- Extrae los datos del formulario
- Envía los datos al proceso principal mediante IPC
- Muestra mensajes de error si la activación falla

**Código:**
```javascript
gate.addEventListener('submit', async event => {
  event.preventDefault()
  
  const data = new FormData(gate)
  const key = data.get('key')
  const name = data.get('name')
  const email = data.get('email')
  
  ipcRenderer.send('GATE_SUBMIT', { key, name, email})
})
```

## Comunicación IPC (Inter-Process Communication)

El sistema usa IPC para comunicar la ventana de activación con el proceso principal:

### Del Renderer al Main (Envío de datos)
```javascript
ipcRenderer.send('GATE_SUBMIT', { key, name, email})
```

### Del Main al Renderer (Respuestas)
```javascript
ipcMain.on('GATE_SUBMIT', async (_event, { key, name, email}) => {
  // Procesar la activación
})

gateWindow.webContents.send('GATE_SUBMIT_FAILED', {
  message: 'Mensaje de error'
})
```

## Configuración del Servidor Keygen

El sistema está configurado para usar una cuenta específica de Keygen:

**URL Base:**
```
https://api.keygen.sh/v1/accounts/77892ed5-33c1-4780-bcd5-29e9e9638b86/
```

**Endpoints utilizados:**
- `/licenses/actions/validate-key` - Validar una clave
- `/machines/` - Registrar una máquina

## Cómo Modificar el Sistema de Licencias

### Cambiar el Límite de Máquinas

Actualmente el sistema permite solo 1 máquina por licencia. Para cambiar esto:

1. **Modifica la verificación:**
```javascript
const machines = result.data?.relationships?.machines?.meta?.count || 0
const maxMachines = 3  // Cambiar a 3 máquinas permitidas
if (machines >= maxMachines) {
  // Mostrar error
}
```

### Cambiar el Mensaje de Error

Busca los mensajes en `public/electron.js`:
```javascript
message: 'La licencia ya ha sido activada en otro equipo'
message: 'La licencia no existe'
message: 'No se pudo activar la licencia'
```

### Cambiar la Apariencia de la Ventana de Activación

1. **Modifica el tamaño:**
```javascript
const gateWindow = new BrowserWindow({
  width: 500,  // Cambiar ancho
  height: 700,  // Cambiar alto
  // ...
})
```

2. **Modifica el HTML:** Edita `public/gate.html`

3. **Modifica los estilos:** Agrega CSS en `public/gate.html`

### Deshabilitar Temporalmente la Verificación

⚠️ **ADVERTENCIA:** Solo para desarrollo, nunca en producción

1. **Comenta la verificación:**
```javascript
app.whenReady().then(() => {
  // storage.get('license', async function (error, data) {
  //   ...
  // })
  createWindow()  // Abrir directamente
})
```

## Solución de Problemas

### Problema: "La licencia ya ha sido activada en otro equipo"

**Causas posibles:**
- La licencia ya fue usada en otro equipo
- El fingerprint cambió (poco común)

**Soluciones:**
- Usar la licencia en el equipo original
- Contactar al desarrollador para resetear la activación
- Verificar que no se haya cambiado hardware significativo

### Problema: "La licencia no existe"

**Causas posibles:**
- Clave incorrecta
- Error al escribir la clave
- La licencia fue eliminada del sistema

**Soluciones:**
- Verificar que la clave sea correcta
- Copiar y pegar la clave en lugar de escribirla
- Contactar soporte

### Problema: La aplicación no inicia

**Causas posibles:**
- Error al leer el almacenamiento
- Problema con el fingerprint
- Error de conexión a internet (en primera activación)

**Soluciones:**
- Verificar conexión a internet
- Eliminar el archivo de licencia y reactivar
- Revisar los logs de error en la consola

### Problema: Necesito usar la licencia en otro equipo

**Solución:**
- Contactar al desarrollador para transferir la licencia
- El sistema actual no permite transferencias automáticas

## Resumen del Flujo Completo

```
INICIO DE APLICACIÓN
    ↓
¿Existe licencia guardada?
    ↓ NO                    ↓ SÍ
MOSTRAR VENTANA        ¿Fingerprint coincide?
DE ACTIVACIÓN              ↓ NO        ↓ SÍ
    ↓                    MOSTRAR    ABRIR
INGRESAR CLAVE         ACTIVACIÓN   APLICACIÓN
    ↓
VALIDAR CON SERVIDOR
    ↓
¿Clave válida?
    ↓ NO              ↓ SÍ
ERROR          ¿Ya tiene máquina?
                  ↓ SÍ        ↓ NO
            ERROR      REGISTRAR MÁQUINA
                            ↓
                    GUARDAR LICENCIA
                            ↓
                    ABRIR APLICACIÓN
```

## Archivos Relacionados

| Archivo | Propósito | Dónde Modificar Para... |
|---------|-----------|------------------------|
| `public/electron.js` | Lógica principal de verificación | Cambiar validación, mensajes, límites |
| `public/license.js` | Lógica del formulario | Cambiar cómo se envían los datos |
| `public/gate.html` | Interfaz de activación | Cambiar diseño, agregar campos |
| `package.json` | Dependencias | Agregar/quitar paquetes relacionados |

## Dependencias Relacionadas

- `electron-json-storage`: Almacenamiento local de licencias
- `node-machine-id`: Generación del fingerprint único
- `node-fetch`: Peticiones HTTP al servidor de Keygen

---

*Última actualización: Este documento explica el sistema completo de verificación de claves. Para cambios importantes, consulta primero con el desarrollador principal.*

