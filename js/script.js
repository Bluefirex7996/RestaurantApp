
// =====================================
// PRODUCTOS DEL RESTAURANTE
// =====================================

const productos = [
    {
        id: 1,
        nombre: "Pizza de queso",
        precio: 12.99,
        descripcion: "Deliciosa pizza con queso mozzarella y salsa de tomate."
    },
    {
        id: 2,
        nombre: "Pasta Alfredo",
        precio: 11.50,
        descripcion: "Pasta cremosa con salsa Alfredo y queso parmesano."
    },
    {
        id: 3,
        nombre: "Limonada",
        precio: 2.50,
        descripcion: "Refrescante limonada preparada con limón natural."
    },
    {
        id: 4,
        nombre: "Hamburguesa clásica",
        precio: 8.99,
        descripcion: "Hamburguesa con carne, lechuga, tomate y cebolla."
    }
];


// =====================================
// IMÁGENES DE LOS PRODUCTOS
// =====================================

const imagenesProductos = {
    "pizza de queso":
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500",

    "pasta alfredo":
        "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500",

    "limonada":
        "https://images.unsplash.com/photo-1497534446932-c925b458314e?w=500",

    "hamburguesa clásica":
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500"
};


// =====================================
// CONFIGURACIÓN DE INGREDIENTES
// =====================================

const ingredientesProductos = {
    "pizza de queso": {
        base: ["Queso mozzarella", "Salsa de tomate"],
        extras: [
            "Pepperoni", "Jamón", "Tocino",
            "Cebolla", "Pimientos", "Aceitunas",
            "Champiñones"
        ]
    },

    "pasta alfredo": {
        base: ["Salsa Alfredo", "Queso parmesano"],
        extras: [
            "Pollo", "Camarones", "Tocino",
            "Champiñones", "Brócoli", "Queso extra"
        ]
    },

    "hamburguesa clásica": {
        base: ["Carne", "Pan", "Lechuga", "Tomate", "Cebolla"],
        extras: [
            "Queso", "Tocino", "Pepinillos",
            "Cebolla caramelizada"
        ]
    },

    "limonada": {
        base: ["Limón", "Agua", "Hielo"],
        extras: [
            "Azúcar adicional", "Sin hielo", "Más limón"
        ]
    }
};


// =====================================
// PRECIOS DE INGREDIENTES
// =====================================

const preciosIngredientes = {
    "pizza de queso": {
        "Pepperoni": 1.50,
        "Jamón": 1.25,
        "Tocino": 1.50,
        "Cebolla": 0.50,
        "Pimientos": 0.50,
        "Aceitunas": 0.75,
        "Champiñones": 0.75
    },

    "pasta alfredo": {
        "Pollo": 2.00,
        "Camarones": 3.50,
        "Tocino": 1.50,
        "Champiñones": 0.75,
        "Brócoli": 0.75,
        "Queso extra": 1.50
    },

    "hamburguesa clásica": {
        "Queso": 1.00,
        "Tocino": 1.50,
        "Pepinillos": 0.50,
        "Cebolla caramelizada": 0.75
    },

    "limonada": {
        "Azúcar adicional": 0.25,
        "Sin hielo": 0,
        "Más limón": 0.25
    }
};

let productoDetalleActual = null;


// =====================================
// FUNCIONES AUXILIARES
// =====================================

function obtenerPedido() {
    return JSON.parse(localStorage.getItem("pedido")) || [];
}

function guardarPedido(pedido) {
    localStorage.setItem("pedido", JSON.stringify(pedido));
}

function obtenerPropinaSeleccionada() {
    return JSON.parse(localStorage.getItem("propinaSeleccionada")) || {
        tipo: "porcentaje",
        valor: 0
    };
}

function guardarPropinaSeleccionada(propina) {
    localStorage.setItem(
        "propinaSeleccionada",
        JSON.stringify(propina)
    );
}

function dinero(cantidad) {
    return "$" + Number(cantidad).toFixed(2);
}


// =====================================
// CARGAR MENÚ DE PRODUCTOS
// =====================================

function cargarProductos() {
    const contenedor = document.getElementById("productos");

    if (!contenedor) return;

    contenedor.replaceChildren();

    productos.forEach(producto => {
        const tarjeta = document.createElement("div");
        tarjeta.className = "producto";

        const imagen = document.createElement("img");
        const nombreNormalizado = producto.nombre.toLowerCase();

        imagen.src = imagenesProductos[nombreNormalizado] || "";
        imagen.alt = producto.nombre;
        imagen.loading = "lazy";

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const descripcion = document.createElement("p");
        descripcion.textContent = producto.descripcion;

        const precio = document.createElement("p");
        precio.textContent = dinero(producto.precio);

        const botonAgregar = document.createElement("button");
        botonAgregar.type = "button";
        botonAgregar.textContent = "Agregar al pedido";

        botonAgregar.addEventListener("click", function () {
            agregarPedido(
                producto.id,
                producto.nombre,
                producto.precio
            );
        });

        const botonDetalle = document.createElement("button");
        botonDetalle.type = "button";
        botonDetalle.textContent = "Ver detalles";

        botonDetalle.addEventListener("click", function () {
            verDetalle(producto);
        });

        tarjeta.append(
            imagen,
            nombre,
            descripcion,
            precio,
            botonAgregar,
            botonDetalle
        );

        contenedor.appendChild(tarjeta);
    });
}


// =====================================
// AGREGAR PRODUCTO AL PEDIDO
// =====================================

function agregarPedido(
    productoId,
    nombre,
    precio,
    ingredientes = [],
    cantidad = 1
) {
    const pedido = obtenerPedido();

    const seleccion = [...ingredientes].sort();

    const existente = pedido.find(producto =>
        producto.productoId === productoId &&
        JSON.stringify([...(producto.ingredientes || [])].sort()) ===
        JSON.stringify(seleccion)
    );

    if (existente) {
        existente.cantidad = (existente.cantidad || 1) + cantidad;
    } else {
        pedido.push({
            lineaId: Date.now().toString() + Math.random().toString(16).slice(2),
            productoId: productoId,
            nombre: nombre,
            precio: Number(precio),
            cantidad: cantidad,
            ingredientes: seleccion
        });
    }

    guardarPedido(pedido);

    alert(nombre + " fue agregado a tu pedido.");

    mostrarPedido();
}


// =====================================
// ELIMINAR PRODUCTO DEL PEDIDO
// =====================================

function eliminarProducto(lineaId) {
    const pedido = obtenerPedido().filter(producto =>
        producto.lineaId !== lineaId
    );

    guardarPedido(pedido);
    mostrarPedido();
}


// =====================================
// MOSTRAR PEDIDO
// =====================================

function mostrarPedido() {
    const lista = document.getElementById("listaPedido");

    if (!lista) return;

    const pedido = obtenerPedido();

    lista.replaceChildren();

    pedido.forEach(producto => {
        const cantidad = producto.cantidad || 1;
        const subtotalProducto = Number(producto.precio) * cantidad;

        const elemento = document.createElement("div");
        elemento.className = "pedido-item";

        const informacion = document.createElement("div");

        const nombre = document.createElement("strong");
        nombre.textContent =
            producto.nombre + " x " + cantidad +
            " - " + dinero(subtotalProducto);

        const ingredientes = document.createElement("p");
        ingredientes.textContent =
            "Ingredientes: " +
            ((producto.ingredientes || []).length
                ? producto.ingredientes.join(", ")
                : "Sin ingredientes seleccionados");

        informacion.append(nombre, ingredientes);

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.textContent = "🗑️ Eliminar";
        botonEliminar.className = "btn-eliminar-producto";

        botonEliminar.addEventListener("click", function () {
            eliminarProducto(producto.lineaId);
        });

        elemento.append(informacion, botonEliminar);
        lista.appendChild(elemento);
    });

    actualizarResumenPedido();
}


// =====================================
// PROPINA
// =====================================

function calcularPropina(subtotal) {
    const seleccion = obtenerPropinaSeleccionada();

    let cantidad = 0;

    if (seleccion.tipo === "porcentaje") {
        cantidad = subtotal * (seleccion.valor / 100);
    } else {
        cantidad = seleccion.valor;
    }

    cantidad = Math.max(0, Math.min(cantidad, 1000));

    return Math.round(cantidad * 100) / 100;
}

function seleccionarPropina(valor) {
    if (valor === "custom") {
        guardarPropinaSeleccionada({
            tipo: "personalizada",
            valor: 0
        });
    } else {
        guardarPropinaSeleccionada({
            tipo: "porcentaje",
            valor: Number(valor)
        });
    }

    actualizarInterfazPropina();
    actualizarResumenPedido();
}

function actualizarInterfazPropina() {
    const seleccion = obtenerPropinaSeleccionada();

    const botones = document.querySelectorAll("[data-tip]");

    const contenedor = document.getElementById(
        "propinaPersonalizadaContenedor"
    );

    const campo = document.getElementById("propinaPersonalizada");

    botones.forEach(boton => {
        const valor = boton.dataset.tip;

        const seleccionado =
            (seleccion.tipo === "porcentaje" &&
                Number(valor) === seleccion.valor) ||
            (seleccion.tipo === "personalizada" &&
                valor === "custom");

        boton.classList.toggle("seleccionada", seleccionado);
    });

    if (contenedor) {
        contenedor.hidden = seleccion.tipo !== "personalizada";
    }

    if (campo) {
        campo.value = seleccion.tipo === "personalizada"
            ? seleccion.valor || ""
            : "";
    }
}

function configurarSelectorPropina() {
    document.querySelectorAll("[data-tip]").forEach(boton => {
        boton.addEventListener("click", function () {
            seleccionarPropina(boton.dataset.tip);
        });
    });

    const campo = document.getElementById("propinaPersonalizada");

    if (campo) {
        campo.addEventListener("input", function () {
            let cantidad = Number(campo.value);

            if (!Number.isFinite(cantidad) || cantidad < 0) {
                cantidad = 0;
            }

            cantidad = Math.min(cantidad, 1000);

            guardarPropinaSeleccionada({
                tipo: "personalizada",
                valor: Math.round(cantidad * 100) / 100
            });

            actualizarResumenPedido();
        });
    }

    actualizarInterfazPropina();
}


// =====================================
// ACTUALIZAR SUBTOTAL Y TOTAL
// =====================================

function actualizarResumenPedido() {
    const pedido = obtenerPedido();

    const subtotal = pedido.reduce((suma, producto) => {
        return suma +
            Number(producto.precio) * (producto.cantidad || 1);
    }, 0);

    const propina = calcularPropina(subtotal);
    const total = subtotal + propina;

    const elementoSubtotal = document.getElementById("subtotal");
    const elementoPropina = document.getElementById("propina");
    const elementoTotal = document.getElementById("total");

    if (elementoSubtotal) {
        elementoSubtotal.textContent = dinero(subtotal);
    }

    if (elementoPropina) {
        elementoPropina.textContent = dinero(propina);
    }

    if (elementoTotal) {
        elementoTotal.textContent = dinero(total);
    }
}


// =====================================
// CONFIRMAR PEDIDO SIN API NI SQL
// =====================================

function confirmarPedido() {
    const pedido = obtenerPedido();

    if (pedido.length === 0) {
        alert("Tu pedido está vacío.");
        return;
    }

    const subtotal = pedido.reduce((suma, producto) => {
        return suma +
            Number(producto.precio) * (producto.cantidad || 1);
    }, 0);

    const propina = calcularPropina(subtotal);
    const total = Math.round((subtotal + propina) * 100) / 100;

    const historial = JSON.parse(
        localStorage.getItem("historialPedidos")
    ) || [];

    const ahora = new Date();

    const fechaHoy = ahora.toLocaleDateString("en-CA", {
        timeZone: "America/Puerto_Rico"
    });

    const pedidosDeHoy = historial.filter(p => {
        return new Date(p.fecha).toLocaleDateString("en-CA", {
            timeZone: "America/Puerto_Rico"
        }) === fechaHoy;
    });

    const numeroDiario = pedidosDeHoy.length + 1;

    const pedidoConfirmado = {
        id: Date.now().toString(),
        numeroDiario: numeroDiario,
        fecha: ahora.toISOString(),
        estado: "Pendiente",
        productos: pedido.map(producto => ({
            productoId: producto.productoId,
            nombre: producto.nombre,
            cantidad: producto.cantidad || 1,
            precio: Number(producto.precio),
            ingredientes: producto.ingredientes || []
        })),
        subtotal: Math.round(subtotal * 100) / 100,
        propina: propina,
        total: total
    };

    historial.push(pedidoConfirmado);

    localStorage.setItem("historialPedidos", JSON.stringify(historial));
    localStorage.setItem("pedidoConfirmado", JSON.stringify(pedidoConfirmado));

    localStorage.removeItem("pedido");
    localStorage.removeItem("propinaSeleccionada");

    window.location.href = "confirmacion.html";
}


// =====================================
// ABRIR DETALLES DEL PRODUCTO
// =====================================

function verDetalle(producto) {
    const nombre = producto.nombre.toLowerCase();

    const productoSeleccionado = {
        ...producto,
        imagen: imagenesProductos[nombre] || ""
    };

    localStorage.setItem(
        "productoSeleccionado",
        JSON.stringify(productoSeleccionado)
    );

    window.location.href = "detalle.html";
}


// =====================================
// MOSTRAR DETALLES DEL PRODUCTO
// =====================================

function mostrarDetalle() {
    const nombreElemento = document.getElementById("nombreProducto");

    if (!nombreElemento) return;

    const guardado = localStorage.getItem("productoSeleccionado");

    if (!guardado) {
        nombreElemento.textContent = "Producto no encontrado";
        return;
    }

    const producto = JSON.parse(guardado);

    productoDetalleActual = producto;

    nombreElemento.textContent = producto.nombre;

    const descripcion = document.getElementById("descripcionProducto");
    const imagen = document.getElementById("imagenProducto");

    if (descripcion) {
        descripcion.textContent = producto.descripcion || "";
    }

    if (imagen) {
        imagen.src = producto.imagen || "";
        imagen.alt = producto.nombre;
    }

    mostrarIngredientes(producto);
    actualizarResumenDetalle();
}


// =====================================
// MOSTRAR INGREDIENTES
// =====================================

function mostrarIngredientes(producto) {
    const contenedor = document.getElementById("ingredientesProducto");

    if (!contenedor) return;

    contenedor.replaceChildren();

    const nombre = producto.nombre.toLowerCase();
    const configuracion = ingredientesProductos[nombre];
    const precios = preciosIngredientes[nombre] || {};

    if (!configuracion) {
        contenedor.textContent = "No hay ingredientes configurados.";
        return;
    }

    const tituloBase = document.createElement("h4");
    tituloBase.textContent = "Ingredientes incluidos";
    contenedor.appendChild(tituloBase);

    configuracion.base.forEach(ingrediente => {
        crearOpcionIngrediente(contenedor, ingrediente, true, 0);
    });

    const tituloExtras = document.createElement("h4");
    tituloExtras.textContent = "Ingredientes adicionales";
    contenedor.appendChild(tituloExtras);

    configuracion.extras.forEach(ingrediente => {
        crearOpcionIngrediente(
            contenedor,
            ingrediente,
            false,
            precios[ingrediente] || 0
        );
    });
}


// =====================================
// CREAR CASILLAS DE INGREDIENTES
// =====================================

function crearOpcionIngrediente(
    contenedor,
    ingrediente,
    seleccionado,
    precio = 0
) {
    const etiqueta = document.createElement("label");
    etiqueta.className = "opcion-ingrediente";

    const casilla = document.createElement("input");
    casilla.type = "checkbox";
    casilla.value = ingrediente;
    casilla.checked = seleccionado;

    casilla.addEventListener("change", actualizarResumenDetalle);

    const texto = document.createElement("span");
    texto.textContent = ingrediente +
        (precio > 0 ? " +$" + precio.toFixed(2) : " (Incluido)");

    etiqueta.append(casilla, texto);
    contenedor.appendChild(etiqueta);
}


// =====================================
// CALCULAR PRECIO DE PERSONALIZACIÓN
// =====================================

function actualizarResumenDetalle() {
    if (!productoDetalleActual) return;

    const nombre = productoDetalleActual.nombre.toLowerCase();
    const precios = preciosIngredientes[nombre] || {};
    const precioBase = Number(productoDetalleActual.precio) || 0;

    const casillas = document.querySelectorAll(
        "#ingredientesProducto input[type='checkbox']:checked"
    );

    let precioExtras = 0;

    casillas.forEach(casilla => {
        precioExtras += Number(precios[casilla.value] || 0);
    });

    const precioUnitario = precioBase + precioExtras;

    const elementoBase = document.getElementById("precioBase");
    const elementoExtras = document.getElementById("precioExtras");
    const elementoUnitario = document.getElementById("precioUnitario");
    const elementoTotal = document.getElementById("totalDetalle");

    if (elementoBase) {
        elementoBase.textContent = "Precio base: " + dinero(precioBase);
    }

    if (elementoExtras) {
        elementoExtras.textContent = "Ingredientes adicionales: " + dinero(precioExtras);
    }

    if (elementoUnitario) {
        elementoUnitario.textContent = "Precio por unidad: " + dinero(precioUnitario);
    }

    if (elementoTotal) {
        elementoTotal.textContent = "Total: " + dinero(precioUnitario);
    }
}


// =====================================
// AGREGAR PRODUCTO PERSONALIZADO
// =====================================

function agregarDetalleAlPedido() {
    const producto = productoDetalleActual;

    if (!producto) {
        alert("No se encontró el producto.");
        return;
    }

    const nombre = producto.nombre.toLowerCase();
    const precios = preciosIngredientes[nombre] || {};

    const casillas = document.querySelectorAll(
        "#ingredientesProducto input[type='checkbox']:checked"
    );

    const ingredientes = Array.from(casillas).map(casilla => casilla.value);

    let precioExtras = 0;

    ingredientes.forEach(ingrediente => {
        precioExtras += Number(precios[ingrediente] || 0);
    });

    const precioUnitario = Number(producto.precio) + precioExtras;

    agregarPedido(
        producto.id,
        producto.nombre,
        Math.round(precioUnitario * 100) / 100,
        ingredientes
    );

    window.location.href = "index.html";
}


// =====================================
// INICIAR LA APLICACIÓN
// =====================================

document.addEventListener("DOMContentLoaded", function () {
    cargarProductos();
    configurarSelectorPropina();
    mostrarPedido();
    mostrarDetalle();

    const botonConfirmar = document.getElementById("btnConfirmar");

    if (botonConfirmar) {
        botonConfirmar.addEventListener("click", confirmarPedido);
    }

    const botonAgregarDetalle = document.getElementById("btnAgregarDetalle");

    if (botonAgregarDetalle) {
        botonAgregarDetalle.addEventListener("click", agregarDetalleAlPedido);
    }
});
