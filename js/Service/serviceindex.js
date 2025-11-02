const API_URL = 'https://retoolapi.dev/LNfYbw/BD-Recu-kenneth';

// GET - Obtener todos los productos
export async function obtenerProductos() {
    try {
        const res = await fetch(API_URL);
        return await res.json();
    } catch (error) {
        console.error('Error al obtener productos:', error);
        throw error;
    }
}

// GET por ID - Obtener un producto específico
export async function obtenerProductoPorId(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        return await res.json();
    } catch (error) {
        console.error('Error al obtener producto:', error);
        throw error;
    }
}

// POST - Crear nuevo producto
export async function crearProducto(data) {
    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        return res;
    } catch (error) {
        console.error('Error al crear producto:', error);
        throw error;
    }
}

// PUT - Actualizar producto existente
export async function actualizarProducto(id, data) {
    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        return res;
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        throw error;
    }
}

// DELETE - Eliminar producto
export async function eliminarProducto(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });
        return res;
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        throw error;
    }
}