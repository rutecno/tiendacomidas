// ===== LÓGICA DE CHECKOUT =====

const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    cargarResumenCarrito();
    establecerEventos();
});

// Establecer eventos
function establecerEventos() {
    const form = document.getElementById('checkoutForm');
    if (form) {
        form.addEventListener('submit', procesarPedido);
    }
}

// Cargar resumen del carrito
function cargarResumenCarrito() {
    const carrito = obtenerCarrito();

    // Mostrar productos
    let html = '<ul class="list-unstyled">';
    carrito.forEach(p => {
        html += `
            <li class="d-flex justify-content-between mb-2">
                <span>${p.nombre} x${p.cantidad}</span>
                <strong>$${(parseFloat(p.precio) * p.cantidad).toFixed(2)}</strong>
            </li>
        `;
    });
    html += '</ul>';

    document.getElementById('resumenProductos').innerHTML = html;

    // Calcular totales
    const subtotal = carrito.reduce((sum, p) => sum + (parseFloat(p.precio) * p.cantidad), 0);
    const domicilio = subtotal > 0 ? 5.00 : 0;
    const descuentos = 0;
    const total = subtotal + domicilio - descuentos;

    document.getElementById('resumenSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('resumenDomicilio').textContent = `$${domicilio.toFixed(2)}`;
    document.getElementById('resumenDescuentos').textContent = `-$${descuentos.toFixed(2)}`;
    document.getElementById('resumenTotal').textContent = `$${total.toFixed(2)}`;

    // Si el carrito está vacío, deshabilitar botón
    if (carrito.length === 0) {
        document.getElementById('placeOrderBtn').disabled = true;
        document.getElementById('placeOrderBtn').textContent = 'Carrito vacío';
    }
}

// Procesar pedido
async function procesarPedido(e) {
    e.preventDefault();

    // Obtener datos del formulario
    const nombres = document.getElementById('nombres').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const email = document.getElementById('email').value.trim();
    const celular = document.getElementById('celular').value.trim();
    const direccion = document.getElementById('direccion').value.trim();
    const ciudad = document.getElementById('ciudad').value.trim();
    const metodoPago = document.querySelector('input[name="metodoPago"]:checked').value;
    const notas = document.getElementById('notas').value.trim();

    // Validaciones
    if (!nombres || !apellidos || !email || !celular || !direccion || !ciudad) {
        mostrarAlerta('warning', '⚠️ Todos los campos marcados con * son obligatorios');
        return;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        mostrarAlerta('warning', '⚠️ Email inválido');
        return;
    }

    // Obtener carrito
    const carrito = obtenerCarrito();
    if (carrito.length === 0) {
        mostrarAlerta('warning', '⚠️ El carrito está vacío');
        return;
    }

    // Calcular total
    const subtotal = carrito.reduce((sum, p) => sum + (parseFloat(p.precio) * p.cantidad), 0);
    const domicilio = 5.00;
    const total = subtotal + domicilio;

    try {
        // Mostrar estado de carga
        const btn = document.getElementById('placeOrderBtn');
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm mr-2"></span>Procesando...';

        // Primero, crear o buscar cliente
        let idCliente = localStorage.getItem('cliente_id');
        
        if (!idCliente) {
            // Crear nuevo cliente
            const clienteRes = await fetch(`${API_URL}/clientes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nombre: nombres,
                    apellido: apellidos,
                    email: email,
                    celular: celular,
                    direccion: direccion
                })
            });

            if (!clienteRes.ok) {
                const error = await clienteRes.json();
                throw new Error(error.error || 'Error al crear cliente');
            }

            const clienteData = await clienteRes.json();
            idCliente = clienteData.id_cliente;
            localStorage.setItem('cliente_id', idCliente);
        }

        // Crear pedido
        const productos = carrito.map(p => ({
            id_producto: p.id,
            cantidad: p.cantidad,
            precio: p.precio
        }));

        const pedidoRes = await fetch(`${API_URL}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_cliente: parseInt(idCliente),
                metodo_pago: metodoPago,
                total: total,
                notas: notas,
                productos: productos
            })
        });

        if (!pedidoRes.ok) {
            const error = await pedidoRes.json();
            throw new Error(error.error || 'Error al crear pedido');
        }

        const pedidoData = await pedidoRes.json();

        // Guardar información para la página de confirmación
        localStorage.setItem('ultimo_pedido_id', pedidoData.id_pedido);
        localStorage.setItem('cliente_email', email);

        // Limpiar carrito
        limpiarCarrito();

        // Redirigir a página de confirmación
        window.location.href = 'thankyou.html';

    } catch (error) {
        console.error('Error:', error);
        mostrarAlerta('danger', `❌ Error: ${error.message}`);

        // Restaurar botón
        const btn = document.getElementById('placeOrderBtn');
        btn.disabled = false;
        btn.textContent = 'Realizar Pedido';
    }
}

// Mostrar alerta
function mostrarAlerta(tipo, mensaje) {
    const alertHTML = `
        <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
            ${mensaje}
            <button type="button" class="close" data-dismiss="alert">
                <span>&times;</span>
            </button>
        </div>
    `;

    const container = document.getElementById('alertContainer');
    if (container) {
        container.innerHTML = alertHTML;
    }
}
