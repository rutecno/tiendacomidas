// Variables globales
let productos = [];
let productoEditar = null;

// Cargar productos al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
    establecerEventos();
});

// Establecer eventos
function establecerEventos() {
    const guardarBtn = document.getElementById('guardarBtn');
    if (guardarBtn) {
        guardarBtn.addEventListener('click', guardarProducto);
    }

    const modal = document.getElementById('productoModal');
    if (modal) {
        modal.addEventListener('show.bs.modal', (e) => {
            productoEditar = null;
            document.getElementById('modalTitle').textContent = 'Nuevo Producto';
            limpiarFormulario('productoForm');
            document.getElementById('productoId').value = '';
        });
    }
}

// Cargar lista de productos
async function cargarProductos() {
    try {
        productos = await hacerPeticion(`${API_URL}/productos`);
        mostrarProductos();
    } catch (error) {
        console.error('Error al cargar productos:', error);
    }
}

// Mostrar productos en la tabla
function mostrarProductos() {
    const tbody = document.getElementById('productosBody');
    
    if (productos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay productos</td></tr>';
        return;
    }

    tbody.innerHTML = productos.map(p => `
        <tr>
            <td>${p.id_producto}</td>
            <td>${p.nombre}</td>
            <td>$${parseFloat(p.precio).toFixed(2)}</td>
            <td>${p.descripcion || 'N/A'}</td>
            <td><span class="badge ${p.disponible ? 'badge-success' : 'badge-danger'}">${p.disponible ? 'Sí' : 'No'}</span></td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="editarProducto(${p.id_producto})">✏️ Editar</button>
                <button class="btn btn-sm btn-danger" onclick="eliminarProducto(${p.id_producto})">🗑️ Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// Editar producto
async function editarProducto(id) {
    try {
        productoEditar = await hacerPeticion(`${API_URL}/productos/${id}`);
        
        document.getElementById('productoId').value = productoEditar.id_producto;
        document.getElementById('nombre').value = productoEditar.nombre;
        document.getElementById('precio').value = productoEditar.precio;
        document.getElementById('descripcion').value = productoEditar.descripcion || '';
        document.getElementById('imagen').value = productoEditar.imagen || '';
        document.getElementById('disponible').checked = productoEditar.disponible === 1;
        
        document.getElementById('modalTitle').textContent = 'Editar Producto';
        $('#productoModal').modal('show');
    } catch (error) {
        console.error('Error al editar:', error);
    }
}

// Guardar producto (crear o actualizar)
async function guardarProducto() {
    const id = document.getElementById('productoId').value;
    const nombre = document.getElementById('nombre').value;
    const precio = document.getElementById('precio').value;
    const descripcion = document.getElementById('descripcion').value;
    const imagen = document.getElementById('imagen').value;
    const disponible = document.getElementById('disponible').checked ? 1 : 0;

    // Validaciones
    if (!nombre || !precio) {
        mostrarAlerta('warning', '⚠️ Nombre y precio son requeridos');
        return;
    }

    try {
        const datos = { nombre, precio: parseFloat(precio), descripcion, imagen, disponible };

        if (id) {
            // Actualizar
            await hacerPeticion(`${API_URL}/productos/${id}`, {
                method: 'PUT',
                body: JSON.stringify(datos)
            });
            mostrarAlerta('success', '✓ Producto actualizado correctamente');
        } else {
            // Crear
            await hacerPeticion(`${API_URL}/productos`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
            mostrarAlerta('success', '✓ Producto creado correctamente');
        }

        $('#productoModal').modal('hide');
        cargarProductos();
    } catch (error) {
        console.error('Error al guardar:', error);
    }
}

// Eliminar producto
async function eliminarProducto(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) {
        return;
    }

    try {
        await hacerPeticion(`${API_URL}/productos/${id}`, {
            method: 'DELETE'
        });
        mostrarAlerta('success', '✓ Producto eliminado correctamente');
        cargarProductos();
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}
