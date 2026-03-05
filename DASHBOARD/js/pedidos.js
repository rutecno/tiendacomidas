// Variables globales
let pedidos = [];
let productos = [];
let clientes = [];
let pedidoEditar = null;
let productosSeleccionados = [];

// Cargar datos al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    cargarPedidos();
    cargarClientesSelect();
    cargarProductosSelect();
    establecerEventos();
});

// Establecer eventos
function establecerEventos() {
    const guardarBtn = document.getElementById('guardarBtn');
    if (guardarBtn) {
        guardarBtn.addEventListener('click', guardarPedido);
    }

    const agregarBtn = document.getElementById('agregarProductoBtn');
    if (agregarBtn) {
        agregarBtn.addEventListener('click', agregarProductoFila);
    }

    const guardarEstadoBtn = document.getElementById('guardarEstadoBtn');
    if (guardarEstadoBtn) {
        guardarEstadoBtn.addEventListener('click', guardarEstado);
    }

    const modal = document.getElementById('pedidoModal');
    if (modal) {
        modal.addEventListener('show.bs.modal', () => {
            pedidoEditar = null;
            productosSeleccionados = [];
            document.getElementById('modalTitle').textContent = 'Nuevo Pedido';
            limpiarFormulario('pedidoForm');
            document.getElementById('pedidoId').value = '';
            document.getElementById('productosBody').innerHTML = '';
            document.getElementById('totalPedido').textContent = '0.00';
        });
    }
}

// Cargar lista de pedidos
async function cargarPedidos() {
    try {
        pedidos = await hacerPeticion(`${API_URL}/pedidos`);
        mostrarPedidos();
    } catch (error) {
        console.error('Error al cargar pedidos:', error);
    }
}

// Cargar clientes en el select
async function cargarClientesSelect() {
    try {
        clientes = await hacerPeticion(`${API_URL}/clientes`);
        const select = document.getElementById('idCliente');
        if (select) {
            select.innerHTML = '<option value="">Seleccionar cliente...</option>';
            clientes.forEach(c => {
                const option = document.createElement('option');
                option.value = c.id_cliente;
                option.textContent = `${c.nombre} ${c.apellido} (${c.email})`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error al cargar clientes:', error);
    }
}

// Cargar productos en el select
async function cargarProductosSelect() {
    try {
        productos = await hacerPeticion(`${API_URL}/productos`);
    } catch (error) {
        console.error('Error al cargar productos:', error);
    }
}

// Agregar fila de producto
function agregarProductoFila() {
    const html = `
        <tr class="fila-producto">
            <td>
                <select class="form-control form-control-sm producto-select" onchange="actualizarSubtotal(this)">
                    <option value="">Seleccionar...</option>
                    ${productos.map(p => `<option value="${p.id_producto}" data-precio="${p.precio}">${p.nombre}</option>`).join('')}
                </select>
            </td>
            <td><input type="number" class="form-control form-control-sm cantidad" min="1" value="1" onchange="actualizarSubtotal(this)"></td>
            <td><span class="precio-unitario">0.00</span></td>
            <td><span class="subtotal">0.00</span></td>
            <td><button type="button" class="btn btn-sm btn-danger" onclick="eliminarProductoFila(this)">✕</button></td>
        </tr>
    `;
    document.getElementById('productosBody').innerHTML += html;
}

// Actualizar subtotal de fila
function actualizarSubtotal(elemento) {
    const fila = elemento.closest('.fila-producto');
    const select = fila.querySelector('.producto-select');
    const cantidadInput = fila.querySelector('.cantidad');
    const precioSpan = fila.querySelector('.precio-unitario');
    const subtotalSpan = fila.querySelector('.subtotal');

    const precio = parseFloat(select.options[select.selectedIndex].dataset.precio) || 0;
    const cantidad = parseInt(cantidadInput.value) || 0;
    const subtotal = precio * cantidad;

    precioSpan.textContent = precio.toFixed(2);
    subtotalSpan.textContent = subtotal.toFixed(2);

    calcularTotalPedido();
}

// Calcular total del pedido
function calcularTotalPedido() {
    let total = 0;
    document.querySelectorAll('.subtotal').forEach(span => {
        total += parseFloat(span.textContent) || 0;
    });
    document.getElementById('totalPedido').textContent = total.toFixed(2);
}

// Eliminar fila de producto
function eliminarProductoFila(btn) {
    btn.closest('.fila-producto').remove();
    calcularTotalPedido();
}

// Mostrar pedidos en la tabla
function mostrarPedidos() {
    const tbody = document.getElementById('pedidosBody');
    
    if (pedidos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No hay pedidos</td></tr>';
        return;
    }

    tbody.innerHTML = pedidos.map(p => `
        <tr>
            <td>${p.id_pedido}</td>
            <td>${p.nombre || 'N/A'} ${p.apellido || ''}</td>
            <td>${p.email || 'N/A'}</td>
            <td>${formatearFecha(p.fecha)}</td>
            <td>$${parseFloat(p.total).toFixed(2)}</td>
            <td>
                <select class="form-control form-control-sm" onchange="abrirModalEstado(${p.id_pedido}, this.value)">
                    <option value="${p.estado}" selected>${p.estado}</option>
                    <option value="">-- Cambiar Estado --</option>
                </select>
            </td>
            <td>
                <button class="btn btn-sm btn-info" onclick="verPedido(${p.id_pedido})">👁️ Ver</button>
                <button class="btn btn-sm btn-danger" onclick="eliminarPedido(${p.id_pedido})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

// Guardar pedido (crear o actualizar)
async function guardarPedido() {
    const id = document.getElementById('pedidoId').value;
    const idCliente = document.getElementById('idCliente').value;
    const metodoPago = document.getElementById('metodoPago').value;
    const notas = document.getElementById('notas').value;
    const total = parseFloat(document.getElementById('totalPedido').textContent);

    // Validaciones
    if (!idCliente) {
        mostrarAlerta('warning', '⚠️ Debes seleccionar un cliente');
        return;
    }

    if (total === 0) {
        mostrarAlerta('warning', '⚠️ Debes agregar productos al pedido');
        return;
    }

    // Recopilar productos
    const productos_pedido = [];
    document.querySelectorAll('.fila-producto').forEach(fila => {
        const select = fila.querySelector('.producto-select');
        const cantidad = parseInt(fila.querySelector('.cantidad').value);
        const precio = parseFloat(fila.querySelector('.precio-unitario').textContent);
        
        if (select.value) {
            productos_pedido.push({
                id_producto: parseInt(select.value),
                cantidad,
                precio,
                subtotal: precio * cantidad
            });
        }
    });

    if (productos_pedido.length === 0) {
        mostrarAlerta('warning', '⚠️ Debes agregar al menos un producto');
        return;
    }

    try {
        const datos = {
            id_cliente: parseInt(idCliente),
            metodo_pago: metodoPago,
            total,
            notas,
            productos: productos_pedido
        };

        if (id) {
            // Actualizar
            await hacerPeticion(`${API_URL}/pedidos/${id}`, {
                method: 'PUT',
                body: JSON.stringify(datos)
            });
            mostrarAlerta('success', '✓ Pedido actualizado correctamente');
        } else {
            // Crear
            await hacerPeticion(`${API_URL}/pedidos`, {
                method: 'POST',
                body: JSON.stringify(datos)
            });
            mostrarAlerta('success', '✓ Pedido creado correctamente');
        }

        $('#pedidoModal').modal('hide');
        cargarPedidos();
    } catch (error) {
        console.error('Error al guardar:', error);
    }
}

// Abrir modal para cambiar estado
function abrirModalEstado(id, nuevoEstado) {
    if (nuevoEstado) {
        document.getElementById('pedidoIdEstado').value = id;
        document.getElementById('nuevoEstado').value = nuevoEstado;
        $('#estadoModal').modal('show');
    }
}

// Guardar cambio de estado
async function guardarEstado() {
    const id = document.getElementById('pedidoIdEstado').value;
    const estado = document.getElementById('nuevoEstado').value;

    try {
        await hacerPeticion(`${API_URL}/pedidos/${id}/estado`, {
            method: 'PATCH',
            body: JSON.stringify({ estado })
        });
        mostrarAlerta('success', '✓ Estado actualizado correctamente');
        $('#estadoModal').modal('hide');
        cargarPedidos();
    } catch (error) {
        console.error('Error al cambiar estado:', error);
    }
}

// Ver detalles del pedido
async function verPedido(id) {
    try {
        const pedido = await hacerPeticion(`${API_URL}/pedidos/${id}`);
        alert(`Pedido #${pedido.id_pedido}\nCliente: ${pedido.id_cliente}\nEstado: ${pedido.estado}\nTotal: $${pedido.total}`);
    } catch (error) {
        console.error('Error al ver pedido:', error);
    }
}

// Eliminar pedido
async function eliminarPedido(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este pedido?')) {
        return;
    }

    try {
        await hacerPeticion(`${API_URL}/pedidos/${id}`, {
            method: 'DELETE'
        });
        mostrarAlerta('success', '✓ Pedido eliminado correctamente');
        cargarPedidos();
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}
