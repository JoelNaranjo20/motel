## Resumen del proyecto

Este proyecto es una **aplicación de escritorio basada en Electron** que utiliza una **SPA en React** como interfaz de usuario.  
La lógica de escritorio (ventanas, menú, empaquetado, etc.) se ejecuta en el **proceso principal de Electron** (`public/electron.js`), mientras que la UI se sirve como una aplicación React compilada (código fuente en `src/`).

El empaquetado final se realiza con **electron-builder**, generando un ejecutable para distribución en Windows (según la configuración actual de `package.json`).

### Arquitectura general

- **Proceso principal (Electron)**  
  - Punto de entrada: `public/electron.js` (definido como `main` en `package.json`).  
  - Se encarga de crear la ventana principal, cargar la aplicación React y gestionar la integración con el sistema operativo.  
  - Utiliza recursos adicionales definidos en la sección `build` de `package.json` (por ejemplo, íconos, archivos extra en `public/`, etc.).

- **Interfaz de usuario (React)**  
  - Código fuente en la carpeta `src/`.  
  - Usa el template de administración de **CoreUI React**, extendido para la administración del motel (habitaciones, productos, sesiones, transacciones, etc.).  
  - Se compila con `react-scripts` y se sirve:
    - En **modo desarrollo**: mediante un servidor de desarrollo en `http://localhost:3000`.  
    - En **modo producción**: como archivos estáticos dentro de la carpeta `build/`, que luego son cargados por Electron.

- **Recursos y configuración**  
  - Carpeta `public/`: contiene `index.html`, `electron.js`, íconos, plantillas HTML para recibos, configuración de base de datos, etc.  
  - Carpeta `public/models/`: modelos de negocio (por ejemplo `Business.js`, `Room.js`, `Sale.js`, `Session.js`, etc.) que describen la estructura de datos y la lógica asociada.

En conjunto, la aplicación ofrece una **interfaz de administración de motel** con vistas para habitaciones, productos, sesiones, ventas, configuración del negocio y reportes.

---

## Requisitos previos

Antes de ejecutar el proyecto, asegúrate de tener instalado:

- **Node.js** (versión **22** es necesaria).  
  - Puedes verificar tu versión actual con: `node --version`
  - Si necesitas instalar o cambiar de versión, se recomienda usar un gestor de versiones como `nvm` (Node Version Manager)
- **npm** (versión `>=6`, generalmente viene incluido con Node.js).  
- Sistema operativo: desarrollo principalmente orientado a **Windows** para el build final (según configuración de `electron-builder`), aunque el desarrollo con `electron-dev` se puede hacer también desde macOS/Linux.

---

## Instalación de dependencias

Dentro de la carpeta raíz del proyecto:

```bash
npm install
```

Esto instalará tanto las dependencias de **React** como las de **Electron** y **electron-builder** definidas en `package.json`.

---

## Ejecutar el proyecto en modo desarrollo (Electron + React)

Para ejecutar la aplicación de forma local, en modo desarrollo, se utiliza el script **`electron-dev`** definido en `package.json`.

### Comando

```bash
npm run electron-dev
```

### ¿Qué hace este comando?

Internamente, `electron-dev` ejecuta:

- **`npm start`** (servidor de desarrollo de React con hot reload en `http://localhost:3000`).  
- Espera a que el servidor esté disponible (`wait-on http://localhost:3000`).  
- Inicia **Electron** con la configuración del proyecto (`electron .`), cargando la UI de React dentro de una ventana de escritorio.

### Flujo de trabajo en desarrollo

1. Ejecutas `npm run electron-dev`.  
2. Se abre una ventana de Electron que muestra la interfaz de React.  
3. Cada vez que modifiques archivos en `src/`, la UI se recargará automáticamente gracias al servidor de desarrollo de React.  
4. Puedes depurar tanto la parte React (DevTools del navegador dentro de Electron) como el proceso principal de Electron.

---

## Generar build de producción (instalador / ejecutable)

Para generar un build listo para distribución, se utiliza el script **`publish`**.

### Comando

```bash
npm run publish
```

### ¿Qué hace este comando?

El script `publish` definido en `package.json` ejecuta dos pasos principales:

1. **`react-scripts build`**  
   - Compila la aplicación React en modo producción.  
   - Genera la carpeta `build/` con los archivos estáticos optimizados (minificados, empaquetados).

2. **`electron-builder build --win --publish never`**  
   - Usa **electron-builder** para empaquetar la aplicación Electron.  
   - Toma los archivos de:
     - `build/**/*` (React compilado),  
     - `node_modules/**/*` (dependencias),  
     - `public/**/*` (recursos adicionales).  
   - Genera un **ejecutable/instalador para Windows** (según la opción `--win`).  
   - `--publish never` indica que **no** se subirá automáticamente a ningún proveedor de releases; el artefacto queda local.

### Resultados del build

Al finalizar el comando:

- Tendrás en la carpeta de salida configurada por `electron-builder` (por defecto `dist/` o similar) los artefactos de instalación, como:
  - Instalador `.exe` o paquete comprimido para Windows.  
- Estos archivos pueden ser distribuidos a los usuarios finales para instalar la aplicación de escritorio.

---

## Resumen rápido de comandos útiles

- **Instalar dependencias**

  ```bash
  npm install
  ```

- **Modo desarrollo (Electron + React)**

  ```bash
  npm run electron-dev
  ```

- **Build de producción (aplicación empaquetada con Electron)**

  ```bash
  npm run publish
  ```

Con estos comandos puedes desarrollar, probar y generar el instalador de la aplicación de administración del motel basada en **Electron + React**.

---

## Documentación Adicional

Este proyecto incluye documentación detallada sobre diferentes aspectos del sistema. Consulta los siguientes documentos para más información:

### 📚 Documentación Disponible

- **[Rutas y Vistas de React](./rutas-y-vistas.md)**
  - Explicación del sistema de rutas y navegación
  - Lista completa de todas las vistas disponibles
  - Guía para modificar y agregar nuevas vistas
  - Estructura de archivos y componentes

- **[API de preload.js](./preload-api.md)**
  - Documentación completa de todas las funciones disponibles
  - Controladores para habitaciones, transacciones, productos, etc.
  - Cómo usar la API desde componentes React
  - Guía para agregar nuevas funciones

- **[Sistema de Verificación de Claves](./verificacion-claves.md)**
  - Cómo funciona el sistema de licencias
  - Proceso de activación y validación
  - Solución de problemas comunes
  - Configuración y personalización

- **[Sistema de Impresión de Recibos](./impresion-recibos.md)**
  - Estructura y diseño de los recibos
  - Cómo modificar el formato y contenido
  - Configuración de impresoras
  - Agregar nuevos elementos al recibo

- **[Comunicación Serial Port](./serial-port.md)**
  - Configuración del puerto serial
  - Formato de mensajes y protocolo
  - Manejo de eventos y errores
  - Agregar nuevos comandos

### 🚀 Inicio Rápido

Si eres nuevo en el proyecto, te recomendamos leer los documentos en este orden:

1. **Este documento (Resumen del Proyecto)** - Para entender la estructura general
2. **Rutas y Vistas** - Para entender cómo funciona la interfaz
3. **API de preload.js** - Para entender cómo se comunican React y Electron
4. Los demás documentos según tus necesidades específicas

---

*Última actualización: Este documento proporciona una visión general del proyecto. Para detalles específicos, consulta la documentación individual de cada componente.*


