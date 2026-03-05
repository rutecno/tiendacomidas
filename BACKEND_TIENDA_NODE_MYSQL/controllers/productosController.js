const pool = require('../config/database');

// GET - Obtener todos los productos
exports.getAll = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [productos] = await connection.execute('SELECT * FROM productos');
    connection.release();
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET - Obtener un producto por ID
exports.getById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [producto] = await connection.execute('SELECT * FROM productos WHERE id_producto = ?', [req.params.id]);
    connection.release();
    if (producto.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(producto[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST - Crear nuevo producto
exports.create = async (req, res) => {
  const { nombre, precio, descripcion, imagen, disponible } = req.body;
  
  if (!nombre || !precio) {
    return res.status(400).json({ error: 'Nombre y precio son requeridos' });
  }

  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      'INSERT INTO productos (nombre, precio, descripcion, imagen, disponible) VALUES (?, ?, ?, ?, ?)',
      [nombre, precio, descripcion || '', imagen || '', disponible !== undefined ? disponible : 1]
    );
    connection.release();
    res.status(201).json({ id_producto: result.insertId, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT - Actualizar producto
exports.update = async (req, res) => {
  const { nombre, precio, descripcion, imagen, disponible } = req.body;
  
  try {
    const connection = await pool.getConnection();
    await connection.execute(
      'UPDATE productos SET nombre = ?, precio = ?, descripcion = ?, imagen = ?, disponible = ? WHERE id_producto = ?',
      [nombre, precio, descripcion, imagen, disponible, req.params.id]
    );
    connection.release();
    res.json({ id_producto: req.params.id, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE - Eliminar producto
exports.delete = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute('DELETE FROM productos WHERE id_producto = ?', [req.params.id]);
    connection.release();
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ message: 'Producto eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
