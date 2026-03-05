// Variables globales
let usuarios = [];
let usuarioEditar = null;

// Cargar usuarios al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    cargarUsuarios();
    establecerEventos();
});

// Establecer eventos
function establecerEventos() {
    const guardarBtn = document.getElementById('guardarBtn');
    if (guardarBtn) {
        guardarBtn.addEventListener('click', guardarUsuario);
    }

    const modal = document.getElementById('usuarioModal');
    if (modal) {
        modal.addEventListener('show.bs.modal', () => {
            usuarioEditar = null;
            document.getElementById('modalTitle').textContent = 'Nuevo Usuario';
            limpiarFormulario('usuarioForm');
            document.getElementById('usuarioId').value = '';
            document.getElementById('contrasena').required = true;
            document.getElementById('confirmar').required = true;
            document.getElementById('passHint').style.display = 'inline';
        });
    }
}

// Cargar lista de usuarios
async function cargarUsuarios() {
    try {
        usuarios = await hacerPeticion(`${API_URL}/usuarios`);
        mostrarUsuarios();
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
    }
}

// Mostrar usuarios en la tabla
function mostrarUsuarios() {
    const tbody = document.getElementById('usuariosBody');
    
    if (usuarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay usuarios</td></tr>';
        return;
    }

    tbody.innerHTML = usuarios.map(u => `
        <tr>
            <td>${u.id_usuario}</td>
            <td>${u.usuario}</td>
            <td><span class="badge badge-${u.rol === 'administrador' ? 'danger' : u.rol === 'vendedor' ? 'info' : 'warning'}">${u.rol}</span></td>
            <td>${formatearFecha(u.creado_en)}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editarUsuario(${u.id_usuario})">✏️ Editar</button>
                <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${u.id_usuario})">🗑️ Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// Editar usuario
async function editarUsuario(id) {
    try {
        usuarioEditar = await hacerPeticion(`${API_URL}/usuarios/${id}`);
        
        document.getElementById('usuarioId').value = usuarioEditar.id_usuario;
        document.getElementById('usuario').value = usuarioEditar.usuario;
        document.getElementById('rol').value = usuarioEditar.rol;
        
        // En edición, password es opcional
        document.getElementById('contrasena').required = false;
        document.getElementById('confirmar').required = false;
        document.getElementById('passHint').style.display = 'none';
        
        document.getElementById('modalTitle').textContent = 'Editar Usuario';
        $('#usuarioModal').modal('show');
    } catch (error) {
        console.error('Error al editar:', error);
    }
}

// Guardar usuario (crear o actualizar)
async function guardarUsuario() {
    const id = document.getElementById('usuarioId').value;
    const usuario = document.getElementById('usuario').value;
    const contrasena = document.getElementById('contrasena').value;
    const confirmar = document.getElementById('confirmar').value;
    const rol = document.getElementById('rol').value;

    // Validaciones
    if (!usuario) {
        mostrarAlerta('warning', '⚠️ El usuario es requerido');
        return;
    }

    if (!id && !contrasena) {
        mostrarAlerta('warning', '⚠️ La contraseña es requerida para nuevos usuarios');
        return;
    }

    if (contrasena && contrasena.length < 6) {
        mostrarAlerta('warning', '⚠️ La contraseña debe tener mínimo 6 caracteres');
        return;
    }

    if (contrasena && contrasena !== confirmar) {
        mostrarAlerta('warning', '⚠️ Las contraseñas no coinciden');
        return;
    }

    try {
        const datos = { usuario, rol };
        
        if (contrasena) {
            datos.contrasena = contrasena;
        }

        if (id) {
            // Actualizar
            await hacerPeticion(`${API_URL}/usuarios/${id}`, {
                method: 'PUT',
                body: JSON.stringify(datos)
            });
            mostrarAlerta('success', '✓ Usuario actualizado correctamente');
        } else {
            // Crear
            await hacerPeticion(`${API_URL}/usuarios`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
            mostrarAlerta('success', '✓ Usuario creado correctamente');
        }

        $('#usuarioModal').modal('hide');
        cargarUsuarios();
    } catch (error) {
        console.error('Error al guardar:', error);
    }
}

// Eliminar usuario
async function eliminarUsuario(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
        return;
    }

    try {
        await hacerPeticion(`${API_URL}/usuarios/${id}`, {
            method: 'DELETE'
        });
        mostrarAlerta('success', '✓ Usuario eliminado correctamente');
        cargarUsuarios();
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}
