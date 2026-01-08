# Documentación del Sistema Administrador de Motel

Bienvenido a la documentación completa del sistema Administrador de Motel. Esta carpeta contiene documentación detallada sobre todos los aspectos del proyecto.

## 📑 Índice de Documentación

### 1. [Resumen del Proyecto](./resumen-proyecto.md)
**Punto de partida recomendado**

- Descripción general del proyecto
- Arquitectura Electron + React
- Requisitos previos e instalación
- Guía para ejecutar en desarrollo (`electron-dev`)
- Guía para generar build de producción (`publish`)
- Resumen de comandos útiles

**Ideal para:** Desarrolladores nuevos en el proyecto, configuración inicial

---

### 2. [Rutas y Vistas de React](./rutas-y-vistas.md)
**Documentación de la interfaz de usuario**

- Sistema de rutas y navegación
- Lista completa de todas las vistas disponibles
- Descripción de cada vista y su funcionalidad
- Guía paso a paso para modificar vistas existentes
- Cómo agregar nuevas vistas y rutas
- Estructura de archivos por vista
- Componentes compartidos

**Ideal para:** Modificar la interfaz, agregar nuevas pantallas, cambiar el diseño

---

### 3. [API de preload.js](./preload-api.md)
**Documentación completa de la API del sistema**

- Explicación de qué es preload.js y su función
- Documentación de todos los controladores disponibles:
  - `RoomsControl` - Gestión de habitaciones
  - `TransactionsControl` - Gestión de transacciones
  - `ProductsControl` - Gestión de productos
  - `SessionsControl` - Gestión de sesiones
  - `ConfigurationControl` - Configuración del sistema
  - `BusinessControl` - Datos del negocio
  - `UsersControl` - Usuarios y contraseñas
  - `SalesControl` - Ventas
  - `TurnControl` - Turnos
- Funciones especiales (createPDF, generateReceipt, writeonSer, etc.)
- Cómo usar cada función desde React
- Cómo agregar nuevas funciones a la API
- Manejo de errores

**Ideal para:** Entender cómo funciona la comunicación entre React y Electron, agregar nuevas funcionalidades

---

### 4. [Sistema de Verificación de Claves](./verificacion-claves.md)
**Documentación del sistema de licencias**

- Cómo funciona el sistema de verificación de claves
- Flujo completo del proceso de activación
- Integración con Keygen (servicio de licencias)
- Códigos de respuesta y su significado
- Identificador único de máquina (fingerprint)
- Almacenamiento de licencias
- Manejo de errores y solución de problemas
- Cómo modificar el sistema de licencias

**Ideal para:** Entender la seguridad del sistema, resolver problemas de activación, personalizar el sistema de licencias

---

### 5. [Sistema de Impresión de Recibos](./impresion-recibos.md)
**Documentación del sistema de recibos**

- Cómo funciona el sistema de impresión
- Estructura detallada del recibo
- Cada elemento del recibo explicado:
  - Logo del negocio
  - Información de la habitación
  - Tablas de fechas, productos y tarifas
  - Resumen y totales
- Cómo modificar el diseño del recibo
- Formato de moneda y números
- Configuración de impresoras
- Agregar nuevos elementos
- Solución de problemas

**Ideal para:** Personalizar el diseño de recibos, agregar información adicional, cambiar formato de impresión

---

### 6. [Comunicación Serial Port](./serial-port.md)
**Documentación del sistema de comunicación serial**

- Qué es un puerto serial y cómo funciona
- Configuración del puerto (puerto, baud rate)
- Formato de mensajes (abrir/cerrar habitaciones)
- Funciones principales:
  - `handleOpenTransaction` - Abrir habitación automáticamente
  - `handleCloseTransaction` - Cerrar habitación automáticamente
  - `writeonSer` - Enviar comandos
  - `testSerialPort` - Verificar estado
- Eventos del puerto serial (open, data, close, error)
- Uso desde la interfaz de React
- Protocolo de comunicación
- Cómo agregar nuevos comandos
- Solución de problemas
- Mejores prácticas

**Ideal para:** Integrar hardware externo, modificar el protocolo de comunicación, resolver problemas de conexión

---

## 🎯 Guías de Inicio Rápido

### Para Desarrolladores Nuevos

1. Lee [Resumen del Proyecto](./resumen-proyecto.md) para entender la arquitectura
2. Revisa [Rutas y Vistas](./rutas-y-vistas.md) para entender la interfaz
3. Consulta [API de preload.js](./preload-api.md) cuando necesites entender cómo funciona la comunicación

### Para Modificar la Interfaz

1. Consulta [Rutas y Vistas](./rutas-y-vistas.md) para encontrar la vista que necesitas modificar
2. Revisa [API de preload.js](./preload-api.md) para ver qué funciones están disponibles
3. Modifica los archivos correspondientes en `src/views/`

### Para Agregar Nuevas Funcionalidades

1. Revisa [API de preload.js](./preload-api.md) para ver cómo agregar nuevas funciones
2. Consulta [Rutas y Vistas](./rutas-y-vistas.md) si necesitas crear nuevas pantallas
3. Revisa los modelos en `public/models/` para entender la estructura de datos

### Para Personalizar Recibos

1. Lee [Sistema de Impresión de Recibos](./impresion-recibos.md)
2. Modifica `public/receipt.js` según las instrucciones
3. Prueba con una transacción de prueba

### Para Configurar Hardware Serial

1. Lee [Comunicación Serial Port](./serial-port.md)
2. Identifica el puerto serial correcto en tu sistema
3. Modifica la configuración en `public/preload.js`
4. Prueba la conexión

---

## 📁 Estructura de Archivos del Proyecto

```
motel-administrator-main/
├── docs/                          # 📚 Esta carpeta de documentación
│   ├── README.md                  # Este archivo (índice)
│   ├── resumen-proyecto.md        # Resumen general
│   ├── rutas-y-vistas.md          # Documentación de la UI
│   ├── preload-api.md             # Documentación de la API
│   ├── verificacion-claves.md     # Sistema de licencias
│   ├── impresion-recibos.md       # Sistema de recibos
│   └── serial-port.md             # Comunicación serial
│
├── src/                           # Código fuente de React
│   ├── views/                     # Vistas de la aplicación
│   ├── components/                # Componentes reutilizables
│   ├── layout/                    # Layouts principales
│   ├── routes.js                  # Configuración de rutas
│   └── App.js                     # Componente principal
│
├── public/                        # Recursos públicos
│   ├── electron.js                # Proceso principal de Electron
│   ├── preload.js                 # Bridge entre React y Electron
│   ├── receipt.js                 # Generación de recibos
│   ├── license.js                 # Lógica de licencias
│   ├── models/                    # Modelos de datos
│   └── gate.html                  # Interfaz de activación
│
└── package.json                   # Configuración del proyecto
```

---

## 🔍 Búsqueda Rápida

### ¿Dónde encontrar información sobre...?

| Tema | Documento | Sección |
|------|-----------|---------|
| Cómo ejecutar el proyecto | [Resumen](./resumen-proyecto.md) | Ejecutar en desarrollo |
| Cómo hacer un build | [Resumen](./resumen-proyecto.md) | Generar build |
| Agregar una nueva vista | [Rutas y Vistas](./rutas-y-vistas.md) | Cómo Agregar una Nueva Vista |
| Modificar una vista existente | [Rutas y Vistas](./rutas-y-vistas.md) | Cómo Modificar una Vista Existente |
| Obtener habitaciones | [API preload](./preload-api.md) | RoomsControl |
| Abrir una transacción | [API preload](./preload-api.md) | TransactionsControl |
| Modificar el recibo | [Recibos](./impresion-recibos.md) | Estructura Detallada |
| Cambiar puerto serial | [Serial Port](./serial-port.md) | Cambiar la Configuración |
| Problema con licencia | [Verificación Claves](./verificacion-claves.md) | Solución de Problemas |
| Agregar nueva función API | [API preload](./preload-api.md) | Cómo Agregar una Nueva Función |

---

## 💡 Consejos para Usar Esta Documentación

1. **Empieza por el resumen** si eres nuevo en el proyecto
2. **Usa la búsqueda rápida** para encontrar información específica
3. **Lee las secciones completas** para entender el contexto
4. **Consulta los archivos fuente** mencionados en cada documento
5. **Prueba los cambios** en modo desarrollo antes de producción

---

## 🆘 ¿Necesitas Ayuda?

Si después de leer la documentación aún tienes dudas:

1. Revisa los comentarios en el código fuente
2. Consulta la documentación de las librerías usadas:
   - [Electron](https://www.electronjs.org/docs)
   - [React](https://react.dev/)
   - [CoreUI React](https://coreui.io/react/)
   - [SerialPort](https://serialport.io/)
3. Revisa los logs de error en la consola de desarrollo

---

## 📝 Notas Importantes

- **Esta documentación está diseñada para personas con pocos conocimientos en desarrollo**, por lo que incluye explicaciones detalladas y ejemplos prácticos
- **Todos los ejemplos de código están basados en la versión actual del proyecto**
- **Antes de hacer cambios importantes, haz una copia de seguridad**
- **Prueba siempre en modo desarrollo antes de aplicar cambios en producción**

---

*Última actualización: Esta documentación cubre todos los aspectos principales del sistema. Para información más específica, consulta los documentos individuales.*

