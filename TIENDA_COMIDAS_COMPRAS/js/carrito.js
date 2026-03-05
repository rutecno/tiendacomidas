// ===== GESTIÓN DEL CARRITO =====

/**
 * Obtener carrito desde localStorage
 * @returns {Array} Array de productos en el carrito
 */
function obtenerCarrito() {
    const carritoJSON = localStorage.getItem('carrito');
    return carritoJSON ? JSON.parse(carritoJSON) : [];
}

/**
 * Guardar carrito en localStorage
 * @param {Array} carrito - Array de productos
 */
function guardarCarrito(carrito) {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

/**
 * Limpiar carrito completamente
 */
function limpiarCarrito() {
    localStorage.removeItem('carrito');
    localStorage.removeItem('carrito_total');
}

/**
 * Obtener total del carrito
 * @returns {number} Total del carrito
 */
function obtenerTotalCarrito() {
    const carrito = obtenerCarrito();
    const subtotal = carrito.reduce((sum, p) => sum + (parseFloat(p.precio) * p.cantidad), 0);
    const domicilio = subtotal > 0 ? 5.00 : 0;
    return subtotal + domicilio;
}

/**
 * Contar items en el carrito
 * @returns {number} Total de items
 */
function contarItems() {
    const carrito = obtenerCarrito();
    return carrito.reduce((sum, p) => sum + p.cantidad, 0);
}

// Actualizar contador en el navbar
function actualizarContadorNavbar() {
    const contadores = document.querySelectorAll('.contar-pro');
    const total = contarItems();
    contadores.forEach(contador => {
        contador.textContent = total;
    });
}

// Ejecutar cuando se carga la página
document.addEventListener('DOMContentLoaded', actualizarContadorNavbar);
