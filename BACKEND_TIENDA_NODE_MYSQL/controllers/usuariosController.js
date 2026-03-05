const pool = require('../config/database');

// GET - Obtener todos los usuarios
exports.getAll = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [usuarios] = await connection.execute('SELECT id_usuario, usuario, rol, creado_en FROM usuarios');
    connection.release();
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET - Obtener un usuario por ID
exports.getById = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [usuario] = await connection.execute('SELECT id_usuario, usuario, rol, creado_en FROM usuarios WHERE id_usuario = ?', [req.params.id]);
    connection.release();
    if (usuario.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(usuario[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST - Crear nuevo usuario
exports.create = async (req, res) => {
  const { usuario, contrasena, rol } = req.body;
  
  if (!usuario || !contrasena) {
    return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
  }

  if (contrasena.length < 6) {
    return res.status(400).json({ error: 'La contraseña debe tener mínimo 6 caracteres' });
  }

  const roles_validos = ['administrador', 'vendedor', 'cajero'];
  const rol_asignado = (rol && roles_validos.includes(rol)) ? rol : 'vendedor';

  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      'INSERT INTO usuarios (usuario, contrasena, rol) VALUES (?, ?, ?)',
      [usuario, contrasena, rol_asignado]
    );
    connection.release();
    res.status(201).json({ id_usuario: result.insertId, usuario, rol: rol_asignado });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'El usuario ya existe' });
    }
    res.status(500).json({ error: error.message });
  }
};

// PUT - Actualizar usuario
exports.update = async (req, res) => {
  const { usuario, contrasena, rol } = req.body;
  
  try {
    const connection = await pool.getConnection();
    
    let query = 'UPDATE usuarios SET usuario = ?, rol = ?';
    let params = [usuario, rol];
    
    if (contrasena) {
      if (contrasena.length < 6) {
        connection.release();
        return res.status(400).json({ error: 'La contraseña debe tener mínimo 6 caracteres' });
      }
      query += ', contrasena = ?';
      params.push(contrasena);
    }
    
    query += ' WHERE id_usuario = ?';
    params.push(req.params.id);

    await connection.execute(query, params);
    connection.release();
    res.json({ id_usuario: req.params.id, usuario, rol });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE - Eliminar usuario
exports.delete = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute('DELETE FROM usuarios WHERE id_usuario = ?', [req.params.id]);
    connection.release();
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({ message: 'Usuario eliminado' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
