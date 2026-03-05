const pool = require('../config/database');

// GET - Obtener todos los clientes
exports.getAll = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [clientes] = await connection.execute('SELECT * FROM clientes');
    connection.release();
    res.json(clientes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET - Obtener un cliente por ID
exports.getById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [cliente] = await connection.execute('SELECT * FROM clientes WHERE id_cliente = ?', [req.params.id]);
    connection.release();
    if (cliente.length === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json(cliente[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST - Crear nuevo cliente
exports.create = async (req, res) => {
  const { nombre, apellido, email, celular, direccion, descripcion } = req.body;
  
  if (!nombre || !apellido || !email) {
    return res.status(400).json({ error: 'Nombre, apellido y email son requeridos' });
  }

  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      'INSERT INTO clientes (nombre, apellido, email, celular, direccion, descripcion) VALUES (?, ?, ?, ?, ?, ?)',
      [nombre, apellido, email, celular || '', direccion || '', descripcion || '']
    );
    connection.release();
    res.status(201).json({ id_cliente: result.insertId, ...req.body });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }
    res.status(500).json({ error: error.message });
  }
};

// PUT - Actualizar cliente
exports.update = async (req, res) => {
  const { nombre, apellido, email, celular, direccion, descripcion } = req.body;
  
  try {
    const connection = await pool.getConnection();
    await connection.execute(
      'UPDATE clientes SET nombre = ?, apellido = ?, email = ?, celular = ?, direccion = ?, descripcion = ? WHERE id_cliente = ?',
      [nombre, apellido, email, celular, direccion, descripcion, req.params.id]
    );
    connection.release();
    res.json({ id_cliente: req.params.id, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE - Eliminar cliente
exports.delete = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute('DELETE FROM clientes WHERE id_cliente = ?', [req.params.id]);
    connection.release();
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    res.json({ message: 'Cliente eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
