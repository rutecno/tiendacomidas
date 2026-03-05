const pool = require('../config/database');

// GET - Obtener todos los pedidos con info del cliente
exports.getAll = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [pedidos] = await connection.execute(`
      SELECT p.*, c.nombre, c.apellido, c.email 
      FROM pedidos p
      LEFT JOIN clientes c ON p.id_cliente = c.id_cliente
      ORDER BY p.fecha DESC
    `);
    connection.release();
    res.json(pedidos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET - Obtener un pedido por ID con sus productos
exports.getById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [pedido] = await connection.execute('SELECT * FROM pedidos WHERE id_pedido = ?', [req.params.id]);
    
    if (pedido.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }

    const [productos] = await connection.execute(
      'SELECT * FROM productos_pedidos WHERE id_pedido = ?',
      [req.params.id]
    );
    connection.release();
    
    res.json({ ...pedido[0], productos });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST - Crear nuevo pedido
exports.create = async (req, res) => {
  const { id_cliente, metodo_pago, total, notas, productos } = req.body;
  
  if (!id_cliente || !total || !productos || productos.length === 0) {
    return res.status(400).json({ error: 'Datos incompletos del pedido' });
  }

  const connection = await pool.getConnection();
  await connection.beginTransaction();

  try {
    // Crear el pedido
    const [result] = await connection.execute(
      'INSERT INTO pedidos (id_cliente, metodo_pago, total, notas, estado) VALUES (?, ?, ?, ?, "pendiente")',
      [id_cliente, metodo_pago || 'contra-entrega', total, notas || '']
    );

    const id_pedido = result.insertId;

    // Insertar productos del pedido
    for (const producto of productos) {
      await connection.execute(
        'INSERT INTO productos_pedidos (id_pedido, id_producto, cantidad, subtotal) VALUES (?, ?, ?, ?)',
        [id_pedido, producto.id_producto, producto.cantidad, producto.subtotal || (producto.cantidad * producto.precio)]
      );
    }

    await connection.commit();
    connection.release();
    res.status(201).json({ id_pedido, ...req.body });
  } catch (error) {
    await connection.rollback();
    connection.release();
    res.status(500).json({ error: error.message });
  }
};

// PUT - Actualizar pedido
exports.update = async (req, res) => {
  const { metodo_pago, total, notas } = req.body;
  
  try {
    const connection = await pool.getConnection();
    await connection.execute(
      'UPDATE pedidos SET metodo_pago = ?, total = ?, notas = ? WHERE id_pedido = ?',
      [metodo_pago, total, notas, req.params.id]
    );
    connection.release();
    res.json({ id_pedido: req.params.id, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PATCH - Cambiar estado del pedido
exports.updateStatus = async (req, res) => {
  const { estado } = req.body;
  const estados_validos = ['pendiente', 'procesando', 'completado', 'cancelado'];

  if (!estado || !estados_validos.includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      'UPDATE pedidos SET estado = ? WHERE id_pedido = ?',
      [estado, req.params.id]
    );
    connection.release();
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }
    res.json({ id_pedido: req.params.id, estado });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE - Eliminar pedido
exports.delete = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute('DELETE FROM pedidos WHERE id_pedido = ?', [req.params.id]);
    connection.release();
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Pedido no encontrado' });
    }
    res.json({ message: 'Pedido eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
