# Documentación del Sistema de Impresión de Recibos

## Introducción

El sistema de impresión de recibos genera y imprime tickets físicos cuando se cierra una transacción (cuando un cliente sale de una habitación). Los recibos se imprimen automáticamente en una impresora térmica POS.

**Archivos relacionados:**
- `public/receipt.js` - Genera la estructura del recibo
- `public/electron.js` - Maneja la impresión física
- `public/preload.js` - Expone funciones para generar e imprimir recibos

## ¿Cómo Funciona el Sistema?

El proceso de impresión tiene varios pasos:

1. **Al cerrar una transacción**, se calculan los totales
2. **Se genera la estructura del recibo** con todos los datos
3. **Se envía a la impresora** que imprime 2 copias automáticamente
4. **Se muestra una vista previa** en pantalla

## Flujo Completo de Impresión

### Paso 1: Cierre de Transacción

Cuando se cierra una transacción (desde la interfaz o por puerto serial), se ejecuta:

```javascript
const receipt = window.api.generateReceipt(transactionData)
window.api.createPDF(receipt)
```

**Ubicación:** `src/views/theme/habitaciones/CloseTransaction.js` (línea ~155)

### Paso 2: Generación del Recibo

La función `generateReceipt` crea la estructura de datos que la impresora entiende:

**Función:** `generateReceipt(transaction)`

**Ubicación:** `public/receipt.js`

**Parámetros:**
- `transaction`: Objeto con todos los datos de la transacción

**Estructura del objeto transaction:**
```javascript
{
  business: {
    company_name: "Nombre del Negocio"
  },
  room_name: "101",
  opened_at: Date,
  closed_at: Date,
  time_details: [horas, minutos, fracciones, costo],
  total_time_cost: 50000,
  total_products_cost: 15000,
  total_price: 65000,
  products: [
    { product_name: "Coca Cola", quantity: 2, price: 5000 },
    // ...
  ],
  config: {
    name: "Tarifa Normal",
    hour_value: 20000,
    fraction_value: 5000,
    fraction_time: 15
  }
}
```

### Paso 3: Estructura del Recibo

El recibo se construye como un array de objetos. Cada objeto representa un elemento visual en el recibo.

**Tipos de elementos disponibles:**
- `text`: Texto simple
- `image`: Imagen (logo)
- `table`: Tabla con filas y columnas

### Paso 4: Envío a la Impresora

La función `createPDF` envía el recibo a la impresora:

**Función:** `createPDF(html)`

**Ubicación:** `public/preload.js` (línea ~42) y `public/electron.js` (línea ~217)

**Proceso:**
1. El preload envía el recibo al proceso principal mediante IPC
2. El proceso principal usa `electron-pos-printer` para imprimir
3. Se imprimen 2 copias automáticamente
4. Se muestra 1 vista previa en pantalla

## Estructura Detallada del Recibo

### 1. Logo del Negocio

**Ubicación en el código:** `public/receipt.js` (línea ~43-50)

```javascript
{
  type: 'image',
  path: path+'/logo.png',
  position: 'center',
  width: '60px',
  height: '60px',
  style: {marginTop: "5px", marginBottom: "5px"}
}
```

**¿Qué muestra?**
- El logo del negocio centrado en la parte superior

**Cómo modificarlo:**
- **Cambiar tamaño:** Modifica `width` y `height`
- **Cambiar posición:** Cambia `position` a 'left' o 'right'
- **Cambiar márgenes:** Modifica los valores en `style`

**Nota:** El logo se guarda en `app.getPath('userData')/logo.png`

### 2. Nombre del Negocio

**Ubicación:** `public/receipt.js` (línea ~51-55)

```javascript
{
  type: 'text',
  value: transaction.business.company_name,
  style: {
    fontWeight: "bold",
    textAlign: 'center',
    fontSize: "1.3em",
    borderBottom: "1px dashed #ddd",
    paddingBottom: "5px",
    fontFamily: "monospace"
  }
}
```

**¿Qué muestra?**
- El nombre de la empresa en negrita y centrado
- Con una línea punteada debajo

**Cómo modificarlo:**
- **Cambiar fuente:** Modifica `fontSize` (ej: "1.5em" para más grande)
- **Cambiar estilo:** Modifica `fontWeight`, `textAlign`
- **Quitar borde:** Elimina `borderBottom` del style

### 3. Número de Habitación

**Ubicación:** `public/receipt.js` (línea ~56-60)

```javascript
{
  type: 'text',
  value: `Habitación: ${transaction.room_name}`,
  style: {
    fontSize: "1.15em",
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: "10px",
    marginTop: "10px",
    fontFamily: "monospace"
  }
}
```

**¿Qué muestra?**
- "Habitación: 101" (o el número correspondiente)

**Cómo modificarlo:**
- **Cambiar texto:** Modifica el string `Habitación: ${transaction.room_name}`
- **Ejemplo:** `Cuarto: ${transaction.room_name}` o solo `${transaction.room_name}`

### 4. Tabla de Fechas y Horas

**Ubicación:** `public/receipt.js` (línea ~61-111)

Esta tabla muestra:
- Fecha de entrada
- Hora de entrada
- Hora de salida
- Tiempo total

**Estructura:**
```javascript
{
  type: 'table',
  style: {borderSpacing: 0, borderCollapse: "separate"},
  tableBody: [
    // Fila 1: Fecha Entrada
    [{
      type: 'text',
      value: "Fecha Entrada",
      style: {...}
    },
    {
      type: 'text',
      value: `${transaction.opened_at.getDate()}/${transaction.opened_at.getMonth() + 1}/${transaction.opened_at.getFullYear()}`,
      style: {...}
    }],
    // Más filas...
  ]
}
```

**Cómo modificarlo:**

**Cambiar formato de fecha:**
```javascript
// Formato actual: DD/MM/YYYY
value: `${transaction.opened_at.getDate()}/${transaction.opened_at.getMonth() + 1}/${transaction.opened_at.getFullYear()}`

// Formato alternativo: YYYY-MM-DD
value: `${transaction.opened_at.getFullYear()}-${String(transaction.opened_at.getMonth() + 1).padStart(2, '0')}-${String(transaction.opened_at.getDate()).padStart(2, '0')}`
```

**Agregar nuevas filas:**
Agrega un nuevo array dentro de `tableBody`:
```javascript
[
  {
    type: 'text',
    value: "Nuevo Campo",
    style: {fontSize: "1.15em", fontWeight: "bold", textAlign: "left", padding: "0 10px", margin: "0", fontFamily: "monospace"}
  },
  {
    type: 'text',
    value: "Valor del Campo",
    style: {fontSize: "1.15em", textAlign: "right", fontWeight:"450", padding: "0 10px", margin: "0", fontFamily: "monospace"}
  }
]
```

### 5. Tabla de Productos

**Ubicación:** `public/receipt.js` (línea ~120-145)

Muestra todos los productos vendidos durante la estadía.

**Estructura:**
```javascript
{
  type: 'table',
  tableHeader: [
    { type: 'text', value: "Producto", style: {...} },
    { type: 'text', value: "Cntd", style: {...} },
    { type: 'text', value: "Precio", style: {...} }
  ],
  tableBody: products,  // Array de productos procesados
  // ...
}
```

**Cómo se procesan los productos:**
```javascript
products = products.map((product) => {
  return [{
    type: 'text',
    value: product.product_name,
    style: {...}
  },
  {
    type: 'text',
    value: `${product.quantity}`,
    style: {...}
  },
  {
    type: 'text',
    value: `${formater.format(product.price)}`,
    style: {...}
  }]
})
```

**Cómo modificarlo:**

**Cambiar nombres de columnas:**
```javascript
tableHeader: [
  { type: 'text', value: "Artículo", style: {...} },  // Cambiar "Producto"
  { type: 'text', value: "Cantidad", style: {...} },  // Cambiar "Cntd"
  { type: 'text', value: "Valor", style: {...} }       // Cambiar "Precio"
]
```

**Agregar columna de subtotal:**
Modifica el mapeo de productos:
```javascript
products = products.map((product) => {
  const subtotal = product.price * product.quantity
  return [
    { type: 'text', value: product.product_name, style: {...} },
    { type: 'text', value: `${product.quantity}`, style: {...} },
    { type: 'text', value: `${formater.format(product.price)}`, style: {...} },
    { type: 'text', value: `${formater.format(subtotal)}`, style: {...} }  // Nueva columna
  ]
})
```

Y agrega la columna al header:
```javascript
tableHeader: [
  { type: 'text', value: "Producto", style: {...} },
  { type: 'text', value: "Cntd", style: {...} },
  { type: 'text', value: "Precio", style: {...} },
  { type: 'text', value: "Subtotal", style: {...} }  // Nueva columna
]
```

**Ocultar tabla si no hay productos:**
La tabla ya tiene esta funcionalidad (línea ~122):
```javascript
style: {display: products.length > 1 ? "" : "none", ...}
```

### 6. Información de Tarifa

**Ubicación:** `public/receipt.js` (línea ~146-155)

Muestra el nombre de la tarifa y el tiempo calculado.

```javascript
{
  type: 'text',
  value: `Tarifa ${transaction.config.name}`,
  style: {...}
},
{
  type: 'text',
  value: `${transaction.time_details[0] > 0 ? transaction.time_details[0] : 1} Hrs y ${transaction.time_details[2]} Fracs`,
  style: {...}
}
```

**Cómo modificarlo:**
- **Cambiar formato de tiempo:** Modifica el string de `value`
- **Ejemplo:** Mostrar solo horas: `${transaction.time_details[0]} Horas`

### 7. Tabla de Detalles de Tarifa

**Ubicación:** `public/receipt.js` (línea ~156-214)

Muestra:
- Valor por hora
- Valor por fracción
- Intervalo de fracción
- Total del tiempo

**Estructura similar a la tabla de fechas**, con filas para cada valor.

**Cómo modificarlo:**
- Agrega o elimina filas del `tableBody`
- Cambia los textos de las etiquetas
- Modifica el formato de los valores

### 8. Resumen Final

**Ubicación:** `public/receipt.js` (línea ~215-271)

Tabla que muestra:
- Total de productos
- Total de tiempo
- **TOTAL GENERAL** (en negrita)

**Cómo modificarlo:**
- Agrega nuevas filas para mostrar otros totales
- Cambia el formato del total general
- Agrega descuentos o impuestos si es necesario

### 9. Mensaje de Despedida

**Ubicación:** `public/receipt.js` (línea ~272-276)

```javascript
{
  type: 'text',
  value: "Vuelva pronto!!!",
  style: {...}
}
```

**Cómo modificarlo:**
- Cambia el texto a cualquier mensaje personalizado
- Ejemplos: "¡Gracias por su visita!", "Esperamos verlo pronto"

## Formato de Moneda

El sistema usa `Intl.NumberFormat` para formatear los precios:

**Ubicación:** `public/receipt.js` (línea ~5-9)

```javascript
const formater = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0
})
```

**Cómo modificarlo:**

**Cambiar moneda:**
```javascript
// Para USD
const formater = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2
})
```

**Cambiar formato:**
```javascript
// Sin símbolo de moneda, solo números
const formater = new Intl.NumberFormat('es-CO', {
  style: 'decimal',
  minimumFractionDigits: 0
})
// Luego usar: `$${formater.format(value)}`
```

## Configuración de Impresión

### En electron.js

**Ubicación:** `public/electron.js` (línea ~217-232)

```javascript
ipcMain.on('print', async (event, data) => {
  // Primera impresión (2 copias, silenciosa)
  await PosPrinter.print(data, {
    pageSize: 'auto',
    silent: true,          
    width: "95%", 
    margin: 'auto',            
    copies: 2,                   
  })
  // Segunda impresión (vista previa)
  await PosPrinter.print(data, {
    pageSize: 'auto',
    preview: true,
    width: "95%",
    silent: true,
    margin: 'auto',
    copies: 1
  })
})
```

**Opciones disponibles:**
- `pageSize`: Tamaño de página ('auto', 'A4', etc.)
- `silent`: Si es `true`, imprime sin mostrar diálogo
- `width`: Ancho del contenido (porcentaje o píxeles)
- `margin`: Márgenes ('auto', o valores específicos)
- `copies`: Número de copias a imprimir
- `preview`: Si es `true`, muestra vista previa en lugar de imprimir

**Cómo modificarlo:**

**Cambiar número de copias:**
```javascript
copies: 1  // Solo 1 copia
```

**Cambiar ancho:**
```javascript
width: "80%",  // Más estrecho
width: "100%", // Más ancho
```

**Agregar márgenes:**
```javascript
margin: '10mm',  // Márgenes de 10mm
```

## Cómo Agregar Nuevos Elementos al Recibo

### Agregar un Texto Simple

Agrega un objeto al array del recibo:

```javascript
{
  type: 'text',
  value: "Tu texto aquí",
  style: {
    fontSize: "1em",
    textAlign: "center",
    marginTop: "10px",
    fontFamily: "monospace"
  }
}
```

### Agregar una Línea Separadora

```javascript
{
  type: 'text',
  value: "─────────────────",
  style: {
    textAlign: "center",
    marginTop: "5px",
    marginBottom: "5px",
    fontFamily: "monospace"
  }
}
```

### Agregar Información Adicional

```javascript
{
  type: 'table',
  style: {borderSpacing: 0, borderCollapse: "separate"},
  tableBody: [
    [{
      type: 'text',
      value: "Teléfono",
      style: {fontSize: "1em", textAlign: "left", padding: "0 10px", fontFamily: "monospace"}
    },
    {
      type: 'text',
      value: transaction.business.phone || "N/A",
      style: {fontSize: "1em", textAlign: "right", padding: "0 10px", fontFamily: "monospace"}
    }]
  ]
}
```

## Ejemplo Completo: Recibo Personalizado

Aquí tienes un ejemplo de cómo podría verse un recibo completamente personalizado:

```javascript
exports.generateReceipt = (transaction) => {
  var args = process.argv[2]
  var path = args.split('=')[1]
  const formater = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  })
  
  return [
    // Logo
    {
      type: 'image',
      path: path+'/logo.png',
      position: 'center',
      width: '80px',
      height: '80px',
      style: {marginTop: "10px", marginBottom: "10px"}
    },
    // Nombre del negocio
    {
      type: 'text',
      value: transaction.business.company_name,
      style: {fontWeight: "bold", textAlign: 'center', fontSize: "1.5em", marginBottom: "10px", fontFamily: "monospace"}
    },
    // Línea separadora
    {
      type: 'text',
      value: "═══════════════════",
      style: {textAlign: "center", marginBottom: "10px", fontFamily: "monospace"}
    },
    // Habitación
    {
      type: 'text',
      value: `Habitación: ${transaction.room_name}`,
      style: {fontSize: "1.2em", textAlign: "center", fontWeight: "bold", marginBottom: "15px", fontFamily: "monospace"}
    },
    // ... resto de elementos ...
    // Mensaje personalizado
    {
      type: 'text',
      value: "¡Gracias por elegirnos!",
      style: {fontSize: "1em", textAlign: "center", marginTop: "15px", fontFamily: "monospace"}
    }
  ]
}
```

## Solución de Problemas

### Problema: El recibo no se imprime

**Causas posibles:**
- Impresora no conectada
- Impresora no configurada como predeterminada
- Error en la estructura del recibo

**Soluciones:**
1. Verifica que la impresora esté conectada y encendida
2. Configura la impresora como predeterminada en Windows
3. Revisa la consola de Electron para ver errores
4. Verifica que la estructura del recibo sea correcta

### Problema: El logo no aparece

**Causas posibles:**
- El archivo logo.png no existe
- Ruta incorrecta del logo

**Soluciones:**
1. Verifica que exista `logo.png` en la carpeta de datos de usuario
2. Revisa la ruta en el código (línea ~45 de receipt.js)
3. Asegúrate de que el logo se haya guardado correctamente

### Problema: Los precios no se formatean correctamente

**Causas posibles:**
- Error en el formateador de moneda
- Valores no numéricos

**Soluciones:**
1. Verifica que los valores sean números
2. Revisa la configuración del `Intl.NumberFormat`
3. Asegúrate de que la moneda esté configurada correctamente

### Problema: El recibo es muy largo o muy corto

**Soluciones:**
- Ajusta los márgenes en la configuración de impresión
- Modifica el `width` en las opciones de `PosPrinter.print`
- Agrega o elimina elementos del recibo según necesites

## Resumen de Archivos

| Archivo | Propósito | Dónde Modificar Para... |
|---------|-----------|------------------------|
| `public/receipt.js` | Genera estructura del recibo | Cambiar diseño, agregar elementos, modificar formato |
| `public/electron.js` | Maneja impresión física | Cambiar configuración de impresora, número de copias |
| `public/preload.js` | Expone funciones a React | Agregar nuevas funciones de impresión |

## Dependencias

- `electron-pos-printer`: Librería para imprimir en impresoras térmicas POS

---

*Última actualización: Este documento cubre el sistema completo de impresión de recibos. Para cambios importantes en el diseño, prueba primero con una transacción de prueba.*

