const API_URL = 'https://retoolapi.dev/LNfYbw/BD-Recu-kenneth';



async function obtenerProductos() {
    const res = await fetch(API_URL);
    return await res.json();
}

async function obtenerProductoPorId(id) {
    const res = await fetch(`${API_URL}/${id}`);
    return await res.json();
}

async function crearProducto(data) {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return res;
}

async function actualizarProducto(id, data) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    return res;
}

async function eliminarProducto(id) {
    const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });
    return res;
}

document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById('modalProducto');
    const btnAgregar = document.getElementById('btnAgregar');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const formProducto = document.getElementById('formProducto');
    const tabla = document.getElementById('productTable');
    const modalTitulo = document.querySelector('.modal-header h2');
    const btnSubmit = document.querySelector('.btn-primary');

    // 
    const inputNombre = document.getElementById('nombreProducto');
    const inputCategoria = document.getElementById('categoriaProducto');
    const inputDescripcion = document.getElementById('descripcionProducto');
    const inputPrecio = document.getElementById('precioProducto');
    const inputStock = document.getElementById('stockProducto');

    let productoEditandoId = null;
    let todosProductos = [];


    inputNombre.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s]/g, '');
        if (e.target.value.length > 100) {
            e.target.value = e.target.value.substring(0, 100);
        }
    });

    inputCategoria.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');
        if (e.target.value.length > 50) {
            e.target.value = e.target.value.substring(0, 50);
        }
    });

    inputDescripcion.addEventListener('input', (e) => {
        if (e.target.value.length > 500) {
            e.target.value = e.target.value.substring(0, 500);
        }
    });

    inputPrecio.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9.]/g, '');
        

        const parts = e.target.value.split('.');
        if (parts.length > 2) {
            e.target.value = parts[0] + '.' + parts.slice(1).join('');
        }
        
        // Limitar a 2 decimales
        if (parts[1] && parts[1].length > 2) {
            e.target.value = parts[0] + '.' + parts[1].substring(0, 2);
        }
        
        if (parseFloat(e.target.value) > 999999.99) {
            e.target.value = '9999.99';
        }
    });

    inputStock.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
        
        if (parseInt(e.target.value) > 999) {
            e.target.value = '999';
        }
    });

    function validarFormulario() {
        let errores = [];

        if (!inputNombre.value.trim()) {
            errores.push('El nombre del producto es obligatorio');
        } else if (inputNombre.value.trim().length < 3) {
            errores.push('El nombre debe tener al menos 3 caracteres');
        } else if (inputNombre.value.trim().length > 100) {
            errores.push('El nombre no puede superar los 100 caracteres');
        }

        if (!inputCategoria.value.trim()) {
            errores.push('La categoría es obligatoria');
        } else if (inputCategoria.value.trim().length < 3) {
            errores.push('La categoría debe tener al menos 3 caracteres');
        } else if (inputCategoria.value.trim().length > 50) {
            errores.push('La categoría no puede superar los 50 caracteres');
        }

        if (!inputDescripcion.value.trim()) {
            errores.push('La descripción es obligatoria');
        } else if (inputDescripcion.value.trim().length < 10) {
            errores.push('La descripción debe tener al menos 10 caracteres');
        } else if (inputDescripcion.value.trim().length > 500) {
            errores.push('La descripción no puede superar los 500 caracteres');
        }

        // Validar precio
        if (!inputPrecio.value) {
            errores.push('El precio es obligatorio');
        } else {
            const precio = parseFloat(inputPrecio.value);
            if (isNaN(precio) || precio <= 0) {
                errores.push('El precio debe ser mayor a 0');
            } else if (precio > 999999.99) {
                errores.push('El precio no puede superar $999,999.99');
            }
        }


        if (!inputStock.value) {
            errores.push('El stock es obligatorio');
        } else {
            const stock = parseInt(inputStock.value);
            if (isNaN(stock) || stock < 0) {
                errores.push('El stock no puede ser negativo');
            } else if (stock > 99999) {
                errores.push('El stock no puede superar 99,999 unidades');
            }
        }

        // Validar nombres duplicados (solo al crear)
        if (productoEditandoId === null) {
            const nombreExiste = todosProductos.some(p => 
                p.nombreProducto.toLowerCase() === inputNombre.value.trim().toLowerCase()
            );
            if (nombreExiste) {
                errores.push('Ya existe un producto con ese nombre');
            }
        }

        return errores;
    }

    loadProductos();

    async function loadProductos() {
        try {
            const data = await obtenerProductos();
            console.log(' Datos recibidos:', data);
            
            if (data && Array.isArray(data)) {
                todosProductos = data;
                renderizarProductos();
            } else {
                console.error(' Formato de datos inesperado:', data);
                todosProductos = [];
                renderizarProductos();
            }
        } catch (error) {
            console.error(' Error al cargar productos:', error);
            tabla.innerHTML = '<tr><td colspan="6" class="text-center" style="color: red; padding: 20px;">Error al cargar productos</td></tr>';
        }
    }

    function renderizarProductos() {
        tabla.innerHTML = '';

        if (todosProductos.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="empty-state">
                            <i class="fas fa-box-open"></i>
                            <p>No hay productos disponibles</p>
                            <small>Agrega un nuevo producto para comenzar</small>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        todosProductos.forEach(producto => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${producto.nombreProducto}</td>
                <td>${producto.categoriaProducto}</td>
                <td>${producto.descripcionProducto}</td>
                <td>$${parseFloat(producto.precioProducto).toFixed(2)}</td>
                <td>${producto.stockProducto}</td>
                <td>
                    <div class="actions">
                        <button class="btn-action btn-edit btnEditar" data-id="${producto.id}" title="Editar producto">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action btn-delete btnEliminar" data-id="${producto.id}" title="Eliminar producto">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tabla.appendChild(tr);
        });
        
        console.log(' Productos renderizados:', todosProductos.length);
    }


    btnAgregar.addEventListener('click', () => {
        limpiarFormulario();
        productoEditandoId = null;
        modalTitulo.innerHTML = '<i class="fas fa-box"></i> Agregar Nuevo Producto';
        btnSubmit.innerHTML = '<i class="fas fa-save"></i> Guardar Producto';
        cancelBtn.style.display = 'none';
        modal.classList.add('show');
        inputNombre.focus();
    });

    function cerrarModal() {
        modal.classList.remove('show');
        limpiarFormulario();
        productoEditandoId = null;
        cancelBtn.style.display = 'none';
    }

    closeModal.addEventListener('click', cerrarModal);
    cancelBtn.addEventListener('click', cerrarModal);

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            cerrarModal();
        }
    });

    // Cerrar con tecla ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('show') === false) {
            cerrarModal();
        }
    });


    formProducto.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Validar formulario
        const errores = validarFormulario();
        
        if (errores.length > 0) {
            alert(' Errores de validación:\n\n' + errores.join('\n'));
            return;
        }

        const productoData = {
            nombreProducto: inputNombre.value.trim(),
            categoriaProducto: inputCategoria.value.trim(),
            descripcionProducto: inputDescripcion.value.trim(),
            precioProducto: parseFloat(inputPrecio.value),
            stockProducto: parseInt(inputStock.value)
        };

        try {
            let response;
            if (productoEditandoId === null) {
                response = await crearProducto(productoData);
                if (response.ok) {
                    alert(' Producto agregado exitosamente');
                    cerrarModal();
                    loadProductos();
                } else {
                    throw new Error('Error al crear producto');
                }
            } else {
                response = await actualizarProducto(productoEditandoId, productoData);
                if (response.ok) {
                    alert(' Producto actualizado exitosamente');
                    cerrarModal();
                    loadProductos();
                } else {
                    throw new Error('Error al actualizar producto');
                }
            }
        } catch (error) {
            console.error(' Error:', error);
            alert(' Error al guardar el producto');
        }
    });



    tabla.addEventListener('click', async (e) => {
        if (e.target.closest('.btnEditar')) {
            const id = parseInt(e.target.closest('.btnEditar').dataset.id);
            editarProducto(id);
        } else if (e.target.closest('.btnEliminar')) {
            const id = parseInt(e.target.closest('.btnEliminar').dataset.id);
            eliminarProductoConfirm(id);
        }
    });

    async function editarProducto(id) {
        try {
            const producto = todosProductos.find(p => p.id === id);
            if (producto) {
                productoEditandoId = id;
                modalTitulo.innerHTML = '<i class="fas fa-edit"></i> Editar Producto';
                btnSubmit.innerHTML = '<i class="fas fa-save"></i> Actualizar Producto';
                
                inputNombre.value = producto.nombreProducto;
                inputCategoria.value = producto.categoriaProducto;
                inputDescripcion.value = producto.descripcionProducto;
                inputPrecio.value = producto.precioProducto;
                inputStock.value = producto.stockProducto;

                cancelBtn.style.display = 'block';
                modal.classList.add('show');
                inputNombre.focus();
            }
        } catch (error) {
            console.error(' Error al editar:', error);
            alert(' Error al cargar datos del producto');
        }
    }

    function eliminarProductoConfirm(id) {
        const producto = todosProductos.find(p => p.id === id);
        if (!producto) return;

        const confirmacion = confirm(`¿Estás seguro de que deseas eliminar "${producto.nombreProducto}"?\n\nEsta acción no se puede deshacer.`);
        
        if (confirmacion) {
            eliminarProductoAccion(id);
        } else {
            console.log('Eliminación cancelada por el usuario');
        }
    }

    async function eliminarProductoAccion(id) {
        try {
            const response = await eliminarProducto(id);
            if (response.ok) {
                alert('✅ Producto eliminado exitosamente');
                loadProductos();
            } else {
                throw new Error('Error al eliminar');
            }
        } catch (error) {
            console.error(' Error:', error);
            alert(' Error al eliminar el producto');
        }
    }

    function limpiarFormulario() {
        inputNombre.value = '';
        inputCategoria.value = '';
        inputDescripcion.value = '';
        inputPrecio.value = '';
        inputStock.value = '';
    }
});