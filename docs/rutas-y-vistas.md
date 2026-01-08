# Documentación de Rutas y Vistas de React

## Introducción

Este documento explica cómo funciona el sistema de rutas y vistas en la aplicación React del Administrador de Motel. La aplicación utiliza React Router para navegar entre diferentes pantallas (vistas) y cada vista muestra información diferente relacionada con la gestión del motel.

## ¿Qué es una Ruta?

Una **ruta** es como una dirección URL que te lleva a una página específica de la aplicación. Por ejemplo, cuando escribes `/dashboard` en el navegador, te lleva a la pantalla del Dashboard.

## ¿Qué es una Vista?

Una **vista** es un componente de React que representa una pantalla completa de la aplicación. Cada vista tiene su propio archivo y contiene la lógica y la interfaz de usuario para esa sección específica.

## Estructura del Sistema de Rutas

### Archivo Principal: `src/routes.js`

Este archivo es el corazón del sistema de navegación. Aquí se definen todas las rutas disponibles en la aplicación y se asocian con sus respectivas vistas.

**Ubicación:** `src/routes.js`

**Contenido principal:**
- Importa todos los componentes de las vistas
- Define un array llamado `routes` con todas las rutas disponibles
- Cada ruta tiene propiedades como `path` (la URL), `name` (nombre descriptivo) y `element` (el componente a mostrar)

### Archivo de Navegación: `src/_nav.js`

Este archivo define el menú lateral (sidebar) que aparece en la aplicación. Controla qué opciones aparecen en el menú y cómo se ven.

**Ubicación:** `src/_nav.js`

**Contenido principal:**
- Define los elementos del menú lateral
- Cada elemento tiene un nombre, una ruta (`to`) y un ícono
- Controla la apariencia visual del menú de navegación

## Cómo Funciona el Enrutamiento

### 1. Punto de Entrada: `src/App.js`

El archivo `App.js` es el componente principal de la aplicación. Aquí se configura el router que permite navegar entre páginas.

**Ubicación:** `src/App.js`

**Funcionalidad:**
- Configura `HashRouter` que permite el enrutamiento
- Define rutas especiales como Login, Register, 404, 500
- Carga el `DefaultLayout` que contiene el diseño principal de la aplicación

### 2. Layout Principal: `src/layout/DefaultLayout.js`

Este componente define la estructura visual de todas las páginas principales (header, sidebar, footer).

**Ubicación:** `src/layout/DefaultLayout.js`

**Componentes que incluye:**
- `AppSidebar`: El menú lateral
- `AppHeader`: La barra superior
- `AppContent`: El área donde se muestran las vistas
- `AppFooter`: El pie de página

### 3. Contenedor de Contenido: `src/components/AppContent.js`

Este componente es responsable de mostrar la vista correcta según la ruta actual.

**Ubicación:** `src/components/AppContent.js`

**Funcionalidad:**
- Lee el array de rutas desde `routes.js`
- Muestra el componente correspondiente según la URL actual
- Maneja la carga asíncrona de componentes (lazy loading)

## Lista Completa de Rutas y Vistas

### 1. Dashboard (Panel Principal)

**Ruta:** `/dashboard`  
**Archivo:** `src/views/dashboard/Dashboard.js`  
**Descripción:** Muestra estadísticas generales del negocio, gráficos y resúmenes de ventas.

**¿Qué muestra?**
- Resumen de ventas del día
- Gráficos de ingresos
- Estadísticas de habitaciones
- Información general del negocio

**Cómo modificarla:**
- Edita el archivo `src/views/dashboard/Dashboard.js`
- Puedes agregar nuevos gráficos, cambiar los datos mostrados o modificar el diseño

---

### 2. Panel de Control de Habitaciones

**Ruta:** `/theme/colors`  
**Archivo:** `src/views/theme/habitaciones/Habitaciones.js`  
**Descripción:** Vista principal para gestionar las habitaciones del motel.

**¿Qué muestra?**
- Grid de todas las habitaciones con su estado (Disponible, Ocupada, Cerrando, Apagada)
- Botones para abrir/cerrar habitaciones
- Información de transacciones activas

**Archivos relacionados:**
- `src/views/theme/habitaciones/CloseTransaction.js` - Modal para cerrar una transacción

**Cómo modificarla:**

**Para cambiar el diseño de las habitaciones:**
1. Abre `src/views/theme/habitaciones/Habitaciones.js`
2. Busca el componente `Habitacion` (línea ~29)
3. Modifica los estilos en el objeto `styles` (línea ~30-35)
4. Cambia los colores de fondo según el estado en las líneas 31-34

**Para agregar nuevas funcionalidades:**
1. Agrega nuevos estados en el objeto `roomStatus` (línea ~63)
2. Agrega funciones de manejo de eventos (como `handleClick`, `handleClickControl`)
3. Modifica los modales según sea necesario

**Para cambiar cómo se muestran las habitaciones:**
- Modifica el componente `Habitacion` que renderiza cada tarjeta de habitación
- Cambia el tamaño del grid modificando las clases de `CCol` (xs, sm, md, xl)

---

### 3. Productos

**Ruta:** `/theme/typography`  
**Archivo:** `src/views/theme/productos/Productos.js`  
**Descripción:** Gestión de productos que se pueden vender (bebidas, snacks, etc.).

**¿Qué muestra?**
- Lista de todos los productos disponibles
- Precios y descripciones
- Opciones para crear, editar y ocultar productos

**Archivos relacionados:**
- `src/views/theme/productos/CreateProduct.js` - Formulario para crear productos
- `src/views/theme/productos/EditProduct.js` - Formulario para editar productos
- `src/views/theme/productos/HideProduct.js` - Funcionalidad para ocultar productos

**Cómo modificarla:**

**Para agregar nuevos campos a los productos:**
1. Edita `src/views/theme/productos/CreateProduct.js` y `EditProduct.js`
2. Agrega nuevos campos en el formulario
3. Asegúrate de actualizar el modelo en `public/models/Product.js`

**Para cambiar la visualización de productos:**
1. Modifica `src/views/theme/productos/Productos.js`
2. Cambia la tabla o el diseño de la lista
3. Agrega filtros o búsquedas según necesites

---

### 4. Ventas de Hoy

**Ruta:** `/theme/today`  
**Archivo:** `src/views/theme/session/Today.js`  
**Descripción:** Muestra todas las transacciones realizadas en el día actual.

**¿Qué muestra?**
- Lista de transacciones del día
- Total de ventas
- Detalles de cada transacción

**Cómo modificarla:**
- Edita `src/views/theme/session/Today.js`
- Modifica los filtros de fecha si necesitas ver otros períodos
- Cambia el formato de la tabla o agrega nuevas columnas

---

### 5. Sesión de Trabajo

**Ruta:** `/session/:id`  
**Archivo:** `src/views/session/Session.js`  
**Descripción:** Vista detallada de una sesión de trabajo específica.

**¿Qué muestra?**
- Información de la sesión
- Transacciones asociadas
- Totales y resúmenes

**Archivos relacionados:**
- `src/views/session/DetailTransaction.js` - Detalle de una transacción específica

**Cómo modificarla:**
- Edita `src/views/session/Session.js` para cambiar la vista principal
- Modifica `DetailTransaction.js` para cambiar cómo se muestran los detalles

---

### 6. Configuración

**Ruta:** `/settings`  
**Archivo:** `src/views/configuracion/Configuracion.js`  
**Descripción:** Panel de configuración del sistema.

**¿Qué muestra?**
- Configuración de tarifas
- Configuración de fracciones de tiempo
- Datos del negocio
- Configuración de impresoras

**Cómo modificarla:**
- Edita `src/views/configuracion/Configuracion.js`
- Agrega nuevas opciones de configuración según necesites
- Conecta con los modelos correspondientes en `public/models/`

---

## Cómo Agregar una Nueva Vista

Si necesitas crear una nueva pantalla en la aplicación, sigue estos pasos:

### Paso 1: Crear el Componente de la Vista

1. Crea un nuevo archivo en `src/views/` (o en una subcarpeta apropiada)
2. Por ejemplo: `src/views/mi-nueva-vista/MiNuevaVista.js`

```javascript
import React from 'react'

const MiNuevaVista = () => {
  return (
    <div>
      <h1>Mi Nueva Vista</h1>
      {/* Tu contenido aquí */}
    </div>
  )
}

export default MiNuevaVista
```

### Paso 2: Agregar la Ruta

1. Abre `src/routes.js`
2. Importa tu nuevo componente al inicio del archivo:
```javascript
const MiNuevaVista = React.lazy(() => import('./views/mi-nueva-vista/MiNuevaVista'))
```

3. Agrega la ruta en el array `routes`:
```javascript
{ path: '/mi-nueva-ruta', name: 'Mi Nueva Vista', element: MiNuevaVista, exact: true }
```

### Paso 3: Agregar al Menú (Opcional)

Si quieres que aparezca en el menú lateral:

1. Abre `src/_nav.js`
2. Agrega un nuevo elemento al array `_nav`:
```javascript
{
  component: CNavItem,
  name: 'Mi Nueva Vista',
  to: '/mi-nueva-ruta',
  icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
}
```

## Cómo Modificar una Vista Existente

### Cambiar el Diseño Visual

1. **Localiza el archivo de la vista** en `src/views/`
2. **Busca los componentes de UI** (botones, tablas, cards, etc.)
3. **Modifica las propiedades de estilo:**
   - Cambia clases de CSS
   - Modifica propiedades `style` inline
   - Ajusta componentes de CoreUI (@coreui/react)

### Cambiar la Funcionalidad

1. **Encuentra las funciones** que manejan eventos (onClick, onSubmit, etc.)
2. **Modifica la lógica** dentro de esas funciones
3. **Actualiza las llamadas a la API** si es necesario (usando `window.api.*`)

### Agregar Nuevas Funcionalidades

1. **Agrega nuevos estados** con `useState` si necesitas guardar datos
2. **Crea nuevas funciones** para manejar eventos
3. **Conecta con la API** usando `window.api.*` (ver documentación de preload.js)
4. **Actualiza la interfaz** para mostrar los nuevos datos

## Estructura de Archivos por Vista

### Vista de Habitaciones
```
src/views/theme/habitaciones/
├── Habitaciones.js          # Vista principal
└── CloseTransaction.js      # Modal para cerrar transacción
```

### Vista de Productos
```
src/views/theme/productos/
├── Productos.js             # Vista principal (lista)
├── CreateProduct.js         # Formulario crear
├── EditProduct.js           # Formulario editar
└── HideProduct.js           # Funcionalidad ocultar
```

### Vista de Sesiones
```
src/views/session/
├── Session.js               # Vista de sesión
└── DetailTransaction.js    # Detalle de transacción
```

### Vista de Dashboard
```
src/views/dashboard/
├── Dashboard.js             # Vista principal
└── CustomStaticRanges.js    # Rangos de fechas personalizados
```

## Componentes Compartidos

Algunos componentes se reutilizan en múltiples vistas:

### Componentes de Layout
- `src/components/AppSidebar.js` - Menú lateral
- `src/components/AppHeader.js` - Barra superior
- `src/components/AppFooter.js` - Pie de página
- `src/components/AppContent.js` - Contenedor de contenido

### Componentes de UI
Todos los componentes de CoreUI están disponibles:
- Botones, Tablas, Modales, Formularios, etc.
- Ver documentación de CoreUI para más detalles

## Flujo de Navegación

1. **Usuario hace clic en el menú** → Se actualiza la URL
2. **React Router detecta el cambio** → Busca la ruta correspondiente
3. **AppContent renderiza la vista** → Carga el componente asociado
4. **La vista se muestra** → El usuario ve la nueva pantalla

## Consejos para Modificaciones

### Antes de Modificar

1. **Haz una copia de seguridad** del archivo que vas a modificar
2. **Entiende qué hace el código** leyendo los comentarios
3. **Prueba en modo desarrollo** antes de hacer cambios definitivos

### Durante la Modificación

1. **Haz cambios pequeños** y prueba frecuentemente
2. **Usa la consola del navegador** para ver errores (F12)
3. **Revisa la documentación** de React y CoreUI si es necesario

### Después de Modificar

1. **Prueba todas las funcionalidades** relacionadas
2. **Verifica que no rompiste** otras partes de la aplicación
3. **Documenta tus cambios** si son importantes

## Resumen de Archivos Clave

| Archivo | Propósito | Dónde Modificar Para... |
|---------|-----------|------------------------|
| `src/routes.js` | Define todas las rutas | Agregar nuevas rutas |
| `src/_nav.js` | Define el menú lateral | Agregar/eliminar opciones del menú |
| `src/App.js` | Punto de entrada principal | Cambiar estructura general |
| `src/layout/DefaultLayout.js` | Layout principal | Cambiar header/footer/sidebar |
| `src/components/AppContent.js` | Renderiza las vistas | Cambiar cómo se cargan las vistas |
| `src/views/*/` | Vistas individuales | Modificar cada pantalla específica |

## Preguntas Frecuentes

**P: ¿Cómo cambio el orden de las opciones en el menú?**  
R: Edita el array `_nav` en `src/_nav.js` y cambia el orden de los elementos.

**P: ¿Cómo oculto una vista del menú pero la mantengo accesible?**  
R: Elimina el elemento del array `_nav` pero mantén la ruta en `routes.js`. La vista seguirá siendo accesible escribiendo la URL directamente.

**P: ¿Cómo cambio el ícono de una opción del menú?**  
R: En `src/_nav.js`, cambia el componente `CIcon` y su propiedad `icon`. Los íconos disponibles están en `@coreui/icons`.

**P: ¿Cómo agrego un nuevo campo a un formulario?**  
R: Encuentra el componente del formulario (ej: `CreateProduct.js`), agrega un nuevo `CFormInput` o similar, y actualiza el estado y la función de envío.

**P: ¿Cómo cambio los colores de las habitaciones?**  
R: En `src/views/theme/habitaciones/Habitaciones.js`, modifica el objeto `styles` (línea ~30) y cambia las clases de Bootstrap/CoreUI.

---

*Última actualización: Este documento cubre la estructura básica del sistema de rutas y vistas. Para detalles específicos de cada vista, consulta los comentarios en los archivos fuente.*

