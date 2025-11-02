import {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} from '../Service/serviceindex.js';

document.addEventListener("DOMContentLoaded", () => {
    // Elementos del DOM
    const modal = document.getElementById('modalProducto');
    const btnAgregar = document.getElementById('btnAgregar');
    const closeModal = document.getElementById('closeModal');
    const cancelBtn = document.getElementById('cancelBtn');
    const formProducto = document.getElementById('formProducto');
    const tabla = document.getElementById('productTable');
    const modalTitulo = document.querySelector('.modal-header h2');
    const btnSubmit = document.querySelector('.btn-primary');

    // Inputs del formulario
    const inputNombre = document.getElementById('nombreProducto');
    const inputCategoria = document.getElementById('categoriaProducto');
    const inputDescripcion = document.getElementById('descripcionProducto');
    const inputPrecio = document.getElementById('precioProducto');
    const inputStock = document.getElementById('stockProducto');

    let productoEditandoId = null;
    let todosProductos = [];

    // Cargar productos al iniciar
    loadProductos();

    async function loadProductos() {
        try {
            const data = await obtenerProductos();
            console.log('Datos recibidos:', data);
            
            if (data && Array.isArray(data)) {
                todosProductos = data;
            } else {
                console.error('Formato de datos inesperado:', data);
                todosProductos = [];
            }
            
            renderizarProductos();
        } catch (error) {
            console.error('Error al cargar productos:', error);
            tabla.innerHTML = '<tr><td colspan="6" class="text-center text-red-500">Error al cargar productos</td></tr>';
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
                        <button class="btn-action btn-edit btnEditar" data-id="${producto.id}">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action btn-delete btnEliminar" data-id="${producto.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tabla.appendChild(tr);
        });
    }

    // Abrir modal para agregar
    btnAgregar.addEventListener('click', () => {
        limpiarFormulario();
        productoEditandoId = null;
        modalTitulo.innerHTML = '<i class="fas fa-box"></i> Agregar Nuevo Producto';
        btnSubmit.innerHTML = '<i class="fas fa-save"></i> Guardar Producto';
        cancelBtn.style.display = 'none';
        modal.classList.add('show');
        inputNombre.focus();
    });

    // Cerrar modal
    function cerrarModal() {
        modal.classList.remove('show');
        limpiarFormulario();
        productoEditandoId = null;
        cancelBtn.style.display = 'none';
    }

    closeModal.addEventListener('click', cerrarModal);
    cancelBtn.addEventListener('click', cerrarModal);

    // Cerrar modal al hacer click fuera
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            cerrarModal();
        }
    });

    // Submit del formulario
    formProducto.addEventListener('submit', async (e) => {
        e.preventDefault();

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
                // Crear nuevo producto
                response = await crearProducto(productoData);
                if (response.ok) {
                    alert('Producto agregado exitosamente');
                    cerrarModal();
                    loadProductos();
                } else {
                    throw new Error('Error al crear producto');
                }
            } else {
                // Actualizar producto existente
                response = await actualizarProducto(productoEditandoId, productoData);
                if (response.ok) {
                    alert('Producto actualizado exitosamente');
                    cerrarModal();
                    loadProductos();
                } else {
                    throw new Error('Error al actualizar producto');
                }
            }
        } catch (error) {
            console.error('Error al guardar producto:', error);
            alert('Error al guardar el producto');
        }
    });

    // Event delegation para botones de editar y eliminar
    tabla.addEventListener('click', async (e) => {
        if (e.target.closest('.btnEditar')) {
            const id = parseInt(e.target.closest('.btnEditar').dataset.id);
            editarProducto(id);
        } else if (e.target.closest('.btnEliminar')) {
            const id = parseInt(e.target.closest('.btnEliminar').dataset.id);
            eliminarProductoConfirm(id);
        }
    });

    // Editar producto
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
            console.error('Error al editar producto:', error);
            alert('Error al cargar datos del producto');
        }
    }

    // Eliminar producto con confirmación
    function eliminarProductoConfirm(id) {
        const producto = todosProductos.find(p => p.id === id);
        if (!producto) return;

        const confirmacion = confirm(`¿Estás seguro de que deseas eliminar el producto "${producto.nombreProducto}"?`);
        
        if (confirmacion) {
            eliminarProductoAccion(id);
        } else {
            console.log('Eliminación cancelada');
        }
    }

    // Acción de eliminar producto
    async function eliminarProductoAccion(id) {
        try {
            const response = await eliminarProducto(id);
            if (response.ok) {
                alert('Producto eliminado exitosamente');
                loadProductos();
            } else {
                throw new Error('Error al eliminar producto');
            }
        } catch (error) {
            console.error('Error al eliminar producto:', error);
            alert('Error al eliminar el producto');
        }
    }

    // Limpiar formulario
    function limpiarFormulario() {
        inputNombre.value = '';
        inputCategoria.value = '';
        inputDescripcion.value = '';
        inputPrecio.value = '';
        inputStock.value = '';
    }
});