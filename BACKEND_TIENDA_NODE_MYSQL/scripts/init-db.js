const mysql = require('mysql2/promise');
require('dotenv').config();

async function initializeDatabase() {
  try {
    console.log('Conectando a MySQL...');
    
    // Conexión sin base de datos para crear la BD
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || ''
    });

    console.log('✓ Conexión establecida');

    // Crear base de datos
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log('✓ Base de datos creada');

    // Usar la base de datos
    await connection.execute(`USE ${process.env.DB_NAME}`);

    // Crear tabla productos
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS productos (
        id_producto INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(255) NOT NULL,
        precio DECIMAL(10, 2) NOT NULL,
        descripcion TEXT,
        imagen VARCHAR(255),
        disponible TINYINT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Tabla productos creada');

    // Crear tabla clientes
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS clientes (
        id_cliente INT PRIMARY KEY AUTO_INCREMENT,
        nombre VARCHAR(100) NOT NULL,
        apellido VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE,
        celular VARCHAR(20),
        direccion VARCHAR(255),
        descripcion TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Tabla clientes creada');

    // Crear tabla usuarios
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id_usuario INT PRIMARY KEY AUTO_INCREMENT,
        usuario VARCHAR(100) UNIQUE NOT NULL,
        contrasena VARCHAR(255) NOT NULL,
        rol ENUM('administrador', 'vendedor', 'cajero') DEFAULT 'vendedor',
        creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Tabla usuarios creada');

    // Crear tabla pedidos
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS pedidos (
        id_pedido INT PRIMARY KEY AUTO_INCREMENT,
        id_cliente INT NOT NULL,
        metodo_pago VARCHAR(50),
        estado ENUM('pendiente', 'procesando', 'completado', 'cancelado') DEFAULT 'pendiente',
        total DECIMAL(10, 2) NOT NULL,
        notas TEXT,
        fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente) ON DELETE CASCADE
      )
    `);
    console.log('✓ Tabla pedidos creada');

    // Crear tabla productos_pedidos
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS productos_pedidos (
        id INT PRIMARY KEY AUTO_INCREMENT,
        id_pedido INT NOT NULL,
        id_producto INT NOT NULL,
        cantidad INT NOT NULL,
        subtotal DECIMAL(10, 2) NOT NULL,
        FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
        FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE
      )
    `);
    console.log('✓ Tabla productos_pedidos creada');

    // Insertar datos de prueba
    await connection.execute(`
      INSERT IGNORE INTO productos (id_producto, nombre, precio, descripcion, imagen, disponible)
      VALUES
      (1, 'Hamburguesa Clásica', 10.50, 'Hamburguesa de carne con lechuga y tomate', 'hamburguesa.jpg', 1),
      (2, 'Pizza Margarita', 12.00, 'Pizza con queso mozzarella y tomate', 'pizza.jpg', 1),
      (3, 'Pollo Frito', 8.99, 'Pollo frito crujiente con papas', 'pollo.jpg', 1),
      (4, 'Ensalada César', 7.50, 'Ensalada fresca con aderezo César', 'ensalada.jpg', 1),
      (5, 'Sandwich de Jamón', 6.99, 'Sandwich con jamón, queso y vegetales', 'sandwich.jpg', 1)
    `);
    console.log('✓ Datos de productos insertados');

    // Insertar usuario administrador por defecto
    await connection.execute(`
      INSERT IGNORE INTO usuarios (id_usuario, usuario, contrasena, rol)
      VALUES
      (1, 'admin', 'admin123', 'administrador'),
      (2, 'vendedor1', 'vendor123', 'vendedor'),
      (3, 'cajero1', 'cajero123', 'cajero')
    `);
    console.log('✓ Usuarios de prueba insertados');

    // Insertar clientes de prueba
    await connection.execute(`
      INSERT IGNORE INTO clientes (id_cliente, nombre, apellido, email, celular, direccion)
      VALUES
      (1, 'Juan', 'Pérez', 'juan@example.com', '3001234567', 'Calle 10 #20-30'),
      (2, 'María', 'González', 'maria@example.com', '3009876543', 'Carrera 5 #50-40'),
      (3, 'Carlos', 'López', 'carlos@example.com', '3005555555', 'Avenida Siempre Viva 123')
    `);
    console.log('✓ Clientes de prueba insertados');

    await connection.end();
    console.log('\n✅ Base de datos inicializada correctamente');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

initializeDatabase();
