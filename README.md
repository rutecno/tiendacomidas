# 🍔 TIENDA DE COMIDAS - Examen Final

Sistema completo de tienda de comidas con carrito de compras, API REST y MySQL.

## 📁 Estructura del Proyecto

```
TIENDA_COMIDAS/
├── BACKEND_TIENDA_NODE_MYSQL/  # Backend con Node.js
│   ├── config/
│   │   └── database.js         # Configuración de BD
│   ├── controllers/            # Lógica de endpoints
│   ├── routes/                 # Rutas de la API
│   ├── scripts/
│   │   └── init-db.js         # Script para crear BD
│   ├── package.json
│   ├── .env                    # Variables de entorno
│   └── server.js              # Servidor principal
│
├── DASHBOARD/                  # Frontend administrativo
│   ├── js/
│   │   ├── main.js            # Funciones utilitarias
│   │   ├── productos.js       # CRUD Productos
│   │   ├── clientes.js        # CRUD Clientes
│   │   ├── pedidos.js         # CRUD Pedidos
│   │   └── usuarios.js        # CRUD Usuarios
│   ├── css/
│   │   └── style.css          # Estilos dashboard
│   ├── index.html             # Dashboard principal
│   ├── listado-pro.html       # Gestión productos
│   ├── listado-clientes.html  # Gestión clientes
│   ├── listado-pedidos.html   # Gestión pedidos
│   └── listado-usuarios.html  # Gestión usuarios
│
└── TIENDA_COMIDAS_COMPRAS/     # Frontend tienda
    ├── js/
    │   ├── carrito.js         # Lógica del carrito
    │   └── checkout.js        # Lógica del checkout
    ├── css/
    │   └── tienda.css         # Estilos tienda
    ├── index.html             # Página principal
    ├── cart.html              # Carrito
    ├── checkout.html          # Formulario compra
    ├── thankyou.html          # Confirmación
    └── images/                # Imágenes
```

## 🚀 Instalación y Ejecución

### 1️⃣ Requisitos Previos

- **Node.js** v14+ ([Descargar](https://nodejs.org/))
- **MySQL Server** corriendo ([Descargar](https://www.mysql.com/downloads/))
- **npm** (incluido con Node.js)

### 2️⃣ Configurar Backend

```bash
# Entrar a la carpeta del backend
cd BACKEND_TIENDA_NODE_MYSQL

# Instalar dependencias
npm install

# Crear variables de entorno (.env ya está configurado)
# Verificar que sean:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=tienda_db
# PORT=3000

# Inicializar base de datos
node scripts/init-db.js

# Iniciar servidor
npm start
# O en modo desarrollo:
npm run dev
```

✅ El servidor debe mostrar: `✓ Servidor corriendo en puerto 3000`

### 3️⃣ Abrir Frontend

**Dashboard (Administración):**
```
Abrir: file:///C:/Users/desarrollo/Music/TIENDA_COMIDAS/DASHBOARD/index.html
```

**Tienda (Cliente):**
```
Abrir: file:///C:/Users/desarrollo/Music/TIENDA_COMIDAS/TIENDA_COMIDAS_COMPRAS/index.html
```

## 📋 Endpoints de la API

### Productos
- `GET /api/productos` - Listar todos
- `GET /api/productos/:id` - Obtener uno
- `POST /api/productos` - Crear
- `PUT /api/productos/:id` - Actualizar
- `DELETE /api/productos/:id` - Eliminar

### Clientes
- `GET /api/clientes` - Listar todos
- `GET /api/clientes/:id` - Obtener uno
- `POST /api/clientes` - Crear
- `PUT /api/clientes/:id` - Actualizar
- `DELETE /api/clientes/:id` - Eliminar

### Pedidos
- `GET /api/pedidos` - Listar todos
- `GET /api/pedidos/:id` - Obtener uno
- `POST /api/pedidos` - Crear
- `PUT /api/pedidos/:id` - Actualizar
- `PATCH /api/pedidos/:id/estado` - Cambiar estado
- `DELETE /api/pedidos/:id` - Eliminar

### Usuarios
- `GET /api/usuarios` - Listar todos
- `GET /api/usuarios/:id` - Obtener uno
- `POST /api/usuarios` - Crear
- `PUT /api/usuarios/:id` - Actualizar
- `DELETE /api/usuarios/:id` - Eliminar

## ✨ Características Implementadas

### ✅ Backend
- [x] Servidor Node.js con Express
- [x] Conexión MySQL con pool
- [x] CORS habilitado
- [x] Validaciones en endpoints
- [x] Transacciones en pedidos
- [x] Manejo de errores
- [x] Base de datos con datos iniciales

### ✅ Dashboard
- [x] CRUD completo de Productos
- [x] CRUD completo de Clientes
- [x] CRUD completo de Pedidos
- [x] Cambio de estado de pedidos
- [x] CRUD completo de Usuarios
- [x] Dashboard con estadísticas
- [x] Validación de formularios
- [x] Mensajes de éxito/error
- [x] Interfaz responsiva

### ✅ Tienda de Compras
- [x] Catálogo de productos desde API
- [x] Carrito con localStorage
- [x] Agregar/quitar productos
- [x] Cambiar cantidad
- [x] Cálculo de totales automático
- [x] Domicilio incluido
- [x] Formulario de checkout validado
- [x] Creación automática de clientes
- [x] Registro de pedidos en BD
- [x] Página de confirmación
- [x] Interfaz responsiva

## 🧪 Datos de Prueba

### Usuarios Predefinidos
```
Usuario: admin
Contraseña: admin123
Rol: administrador

Usuario: vendedor1
Contraseña: vendor123
Rol: vendedor

Usuario: cajero1
Contraseña: cajero123
Rol: cajero
```

### Productos de Prueba
- Hamburguesa Clásica - $10.50
- Pizza Margarita - $12.00
- Pollo Frito - $8.99
- Ensalada César - $7.50
- Sandwich de Jamón - $6.99

### Clientes de Prueba
- Juan Pérez - juan@example.com
- María González - maria@example.com
- Carlos López - carlos@example.com

## 🐛 Solución de Problemas

### Error: "Cannot find module"
```bash
npm install
```

### Error: "Connection refused"
- Verifica que MySQL esté corriendo
- En Windows: Services → MySQL80 (o tu versión)

### Error: "Database does not exist"
```bash
node scripts/init-db.js
```

### Error: "CORS error" o "Cannot GET /api/"
- Verifica que el backend esté corriendo en puerto 3000
- Abre la consola (F12) para ver detalles del error

### Carrito no persiste
- Verifica que localStorage esté habilitado en el navegador
- En la consola: `console.log(JSON.parse(localStorage.getItem('carrito')))`

## 📊 Checklist de Entrega

### Backend ✅
- [x] Servidor corriendo en puerto 3000
- [x] Base de datos creada y poblada
- [x] Todos los endpoints funcionan
- [x] CORS habilitado
- [x] Validaciones implementadas

### Dashboard ✅
- [x] Módulo Productos: CRUD completo
- [x] Módulo Clientes: CRUD completo
- [x] Módulo Pedidos: CRUD + cambio de estado
- [x] Módulo Usuarios: CRUD
- [x] Formularios validan datos
- [x] Mensajes de error/éxito
- [x] Interfaz responsiva

### Tienda ✅
- [x] Se pueden agregar productos
- [x] Carrito persiste al cambiar página
- [x] Se puede modificar cantidad
- [x] Se pueden eliminar productos
- [x] Totales calculan correctamente
- [x] Checkout valida datos
- [x] Pedido se guarda en BD
- [x] Muestra confirmación

### Código ✅
- [x] Código indentado y legible
- [x] Funciones documentadas
- [x] Variables descriptivas
- [x] Sin errores en consola
- [x] Manejo de errores

## 💡 Consejos

1. **Abre la consola (F12)** para ver errores de conexión
2. **Usa Network tab** para ver peticiones a la API
3. **Prueba primero en el Dashboard** para entender los datos
4. **Luego prueba la Tienda** con los datos populados
5. **Mantén la console abierta** durante pruebas

## 📚 Recursos

- [Fetch API](https://developer.mozilla.org/es/docs/Web/API/Fetch_API)
- [localStorage](https://developer.mozilla.org/es/docs/Web/API/Storage)
- [Express.js](https://expressjs.com/)
- [MySQL](https://www.mysql.com/)
- [Bootstrap 4](https://getbootstrap.com/docs/4.6/)

## 👨‍💻 Autor

Examen Final - Desarrollo Web Full Stack

## 📅 Fecha

Marzo 2026

---

**¡Éxito en el examen!** 🎉
