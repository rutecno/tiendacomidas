// Variables globales
const API_URL = 'http://localhost:3000/api';

// Función para mostrar alertas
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
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    }
}

// Función para hacer peticiones fetch
async function hacerPeticion(url, opciones = {}) {
    try {
        const respuesta = await fetch(url, {
            ...opciones,
            headers: {
                'Content-Type': 'application/json',
                ...opciones.headers
            }
        });

        if (!respuesta.ok) {
            const error = await respuesta.json();
            throw new Error(error.error || `Error ${respuesta.status}`);
        }

        const datos = await respuesta.json();
        return datos;
    } catch (error) {
        console.error('Error en petición:', error);
        mostrarAlerta('danger', `❌ Error: ${error.message}`);
        throw error;
    }
}

// Función para formatear fechas
function formatearFecha(fecha) {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-CO');
}

// Función para limpiar formulario
function limpiarFormulario(formId) {
    document.getElementById(formId).reset();
    document.getElementById(formId).querySelectorAll('input, select').forEach(el => {
        el.value = '';
    });
}
