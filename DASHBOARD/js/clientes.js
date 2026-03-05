// Variables globales
let clientes = [];
let clienteEditar = null;

// Cargar clientes al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    cargarClientes();
    establecerEventos();
});

// Establecer eventos
function establecerEventos() {
    const guardarBtn = document.getElementById('guardarBtn');
    if (guardarBtn) {
        guardarBtn.addEventListener('click', guardarCliente);
    }

    const modal = document.getElementById('clienteModal');
    if (modal) {
        modal.addEventListener('show.bs.modal', () => {
            clienteEditar = null;
            document.getElementById('modalTitle').textContent = 'Nuevo Cliente';
            limpiarFormulario('clienteForm');
            document.getElementById('clienteId').value = '';
        });
    }
}

// Cargar lista de clientes
async function cargarClientes() {
    try {
        clientes = await hacerPeticion(`${API_URL}/clientes`);
        mostrarClientes();
    } catch (error) {
        console.error('Error al cargar clientes:', error);
    }
}

// Mostrar clientes en la tabla
function mostrarClientes() {
    const tbody = document.getElementById('clientesBody');
    
    if (clientes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay clientes</td></tr>';
        return;
    }

    tbody.innerHTML = clientes.map(c => `
        <tr>
            <td>${c.id_cliente}</td>
            <td>${c.nombre}</td>
            <td>${c.apellido}</td>
            <td>${c.email}</td>
            <td>${c.celular || 'N/A'}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editarCliente(${c.id_cliente})">✏️ Editar</button>
                <button class="btn btn-sm btn-danger" onclick="eliminarCliente(${c.id_cliente})">🗑️ Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// Editar cliente
async function editarCliente(id) {
    try {
        clienteEditar = await hacerPeticion(`${API_URL}/clientes/${id}`);
        
        document.getElementById('clienteId').value = clienteEditar.id_cliente;
        document.getElementById('nombre').value = clienteEditar.nombre;
        document.getElementById('apellido').value = clienteEditar.apellido;
        document.getElementById('email').value = clienteEditar.email;
        document.getElementById('celular').value = clienteEditar.celular || '';
        document.getElementById('direccion').value = clienteEditar.direccion || '';
        document.getElementById('descripcion').value = clienteEditar.descripcion || '';
        
        document.getElementById('modalTitle').textContent = 'Editar Cliente';
        $('#clienteModal').modal('show');
    } catch (error) {
        console.error('Error al editar:', error);
    }
}

// Guardar cliente (crear o actualizar)
async function guardarCliente() {
    const id = document.getElementById('clienteId').value;
    const nombre = document.getElementById('nombre').value;
    const apellido = document.getElementById('apellido').value;
    const email = document.getElementById('email').value;
    const celular = document.getElementById('celular').value;
    const direccion = document.getElementById('direccion').value;
    const descripcion = document.getElementById('descripcion').value;

    // Validaciones
    if (!nombre || !apellido || !email) {
        mostrarAlerta('warning', '⚠️ Nombre, apellido y email son requeridos');
        return;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        mostrarAlerta('warning', '⚠️ Email inválido');
        return;
    }

    try {
        const datos = { nombre, apellido, email, celular, direccion, descripcion };

        if (id) {
            // Actualizar
            await hacerPeticion(`${API_URL}/clientes/${id}`, {
                method: 'PUT',
                body: JSON.stringify(datos)
            });
            mostrarAlerta('success', '✓ Cliente actualizado correctamente');
        } else {
            // Crear
            await hacerPeticion(`${API_URL}/clientes`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
            mostrarAlerta('success', '✓ Cliente creado correctamente');
        }

        $('#clienteModal').modal('hide');
        cargarClientes();
    } catch (error) {
        console.error('Error al guardar:', error);
    }
}

// Eliminar cliente
async function eliminarCliente(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este cliente?')) {
        return;
    }

    try {
        await hacerPeticion(`${API_URL}/clientes/${id}`, {
            method: 'DELETE'
        });
        mostrarAlerta('success', '✓ Cliente eliminado correctamente');
        cargarClientes();
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}
