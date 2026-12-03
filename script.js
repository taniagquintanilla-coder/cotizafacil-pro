// UTILIZAR LA CONEXIÓN COMPARTIDA DE SUPABASE

const clienteSupabase = window.clienteSupabase;

// IDENTIFICAR EL NEGOCIO DEL USUARIO

let negocioId = null;

let usuarioId = null;
// CREAR CLAVES DE ALMACENAMIENTO POR USUARIO

function clavePorUsuario(nombre) {
    if (!usuarioId) {
        throw new Error("El usuario todavía no está identificado.");
    }

    return `${nombre}_${usuarioId}`;
}
async function cargarNegocioActual() {
    try {
        // Esperar a que termine la comprobación de acceso
        await window.promesaProteccion;

        if (!window.clienteSupabase) {
            console.error("No se pudo cargar la conexión de Supabase.");
            return;
        }

        const { data: usuario, error: errorUsuario } =
            await clienteSupabase.auth.getUser();

        if (errorUsuario || !usuario.user) {
            console.error("No se pudo identificar al usuario:", errorUsuario);
            return;
        }

        const { data: negocio, error } = await clienteSupabase
            .from("negocios")
            .select("id, nombre, logo_url")
            .eq("usuario_id", usuario.user.id)
            .single();

        if (error) {
            console.error("Error al consultar el negocio:", error);
            return;
        }
        usuarioId = usuario.user.id;
        negocioId = negocio.id;

        console.log("Negocio conectado correctamente.");

    } catch (error) {
        console.error("Error inesperado:", error);
    }
}



cargarNegocioActual();


// ELEMENTOS DEL NEGOCIO

const nombreNegocio = document.getElementById("nombre-negocio");
const logoNegocio = document.getElementById("logo-negocio");
const vistaLogo = document.getElementById("vista-logo");

// Convertir fecha al formato DD/MM/AAAA
function formatearFecha(fecha) {
    if (!fecha) return "No especificado";

    const partes = fecha.split("-");

    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fecha;
}
// CONFIGURAR LOS DATOS DEL NEGOCIO POR USUARIO

async function configurarDatosNegocio() {

    await cargarNegocioActual();

    // GUARDAR EL NOMBRE DEL NEGOCIO
    nombreNegocio.addEventListener("input", function() {
        localStorage.setItem(
            clavePorUsuario("nombreNegocio"),
            nombreNegocio.value
        );
    });

    // RECUPERAR EL NOMBRE GUARDADO
    nombreNegocio.value =
        localStorage.getItem(clavePorUsuario("nombreNegocio")) || "";

    // MOSTRAR Y GUARDAR EL LOGO
    logoNegocio.addEventListener("change", function() {
        const archivo = logoNegocio.files[0];

        if (archivo) {
            const lector = new FileReader();

            lector.onload = function(evento) {
                vistaLogo.src = evento.target.result;
                vistaLogo.style.display = "block";

                localStorage.setItem(
                    clavePorUsuario("logoNegocio"),
                    evento.target.result
                );
            };

            lector.readAsDataURL(archivo);
        }
    });

    // RECUPERAR EL LOGO GUARDADO
    const logoGuardado =
        localStorage.getItem(clavePorUsuario("logoNegocio"));

    if (logoGuardado) {
        vistaLogo.src = logoGuardado;
        vistaLogo.style.display = "block";
    }
}

configurarDatosNegocio();

// LISTA DE PRODUCTOS

let productos = [];

// IDENTIFICAR COTIZACIÓN QUE SE ESTÁ EDITANDO
let cotizacionEnEdicion = null;

const productoInput = document.getElementById("producto");
const cantidadInput = document.getElementById("cantidad");
const precioInput = document.getElementById("precio");
const botonAgregar = document.getElementById("agregar-producto");
const listaProductos = document.getElementById("lista-productos");

// AGREGAR PRODUCTO

botonAgregar.addEventListener("click", function() {
    const nombre = productoInput.value.trim();
    const cantidad = Number(cantidadInput.value);
    const precio = Number(precioInput.value);

    if (nombre === "" || cantidad < 1 || precio < 0 || precioInput.value === "") {
        alert("Completa correctamente los datos del producto.");
        return;
    }

    productos.push({
        nombre: nombre,
        cantidad: cantidad,
        precio: precio
    });

    mostrarProductos();

    productoInput.value = "";
    cantidadInput.value = 1;
    precioInput.value = "";
});


// MOSTRAR PRODUCTOS

function mostrarProductos() {
    listaProductos.innerHTML = "";

    productos.forEach(function(producto, indice) {
        const importe = producto.cantidad * producto.precio;

        const elemento = document.createElement("div");
        elemento.className = "item-producto";

        elemento.innerHTML = `
            <p><strong>${producto.nombre}</strong></p>
            <p>Cantidad: ${producto.cantidad}</p>
            <p>Precio: $${producto.precio.toFixed(2)} MXN</p>
            <p>Importe: $${importe.toFixed(2)} MXN</p>

            <button type="button" data-editar="${indice}">
                Editar
            </button>

            <button type="button" data-indice="${indice}">
                Eliminar
            </button>
        `;

        listaProductos.appendChild(elemento);
    });

    calcularResumen();
}


// ELIMINAR PRODUCTO


 // EDITAR Y ELIMINAR PRODUCTOS

listaProductos.addEventListener("click", function(evento) {

    // EDITAR PRODUCTO
    if (evento.target.dataset.editar !== undefined) {

        const indice = Number(evento.target.dataset.editar);
        const producto = productos[indice];

        productoInput.value = producto.nombre;
        cantidadInput.value = producto.cantidad;
        precioInput.value = producto.precio;

        productos.splice(indice, 1);

        mostrarProductos();

        productoInput.focus();
        return;
    }

    // ELIMINAR PRODUCTO
    if (evento.target.dataset.indice !== undefined) {

        const indice = Number(evento.target.dataset.indice);

        productos.splice(indice, 1);
        mostrarProductos();
    }
});



// ELEMENTOS DEL RESUMEN

const subtotalTexto = document.getElementById("subtotal");
const descuentoInput = document.getElementById("descuento");
const ivaInput = document.getElementById("iva");
const totalFinal = document.getElementById("total-final");

// CALCULAR SUBTOTAL, DESCUENTO, IVA Y TOTAL

function calcularResumen() {
    const subtotal = productos.reduce(function(total, producto) {
        return total + producto.cantidad * producto.precio;
    }, 0);

    let descuento = Number(descuentoInput.value) || 0;
    let iva = Number(ivaInput.value) || 0;

    descuento = Math.min(100, Math.max(0, descuento));
    iva = Math.min(100, Math.max(0, iva));

    const cantidadDescuento = subtotal * descuento / 100;
    const baseConDescuento = subtotal - cantidadDescuento;
    const cantidadIVA = baseConDescuento * iva / 100;
    const total = baseConDescuento + cantidadIVA;

    subtotalTexto.textContent = subtotal.toFixed(2);
    totalFinal.textContent = total.toFixed(2);
}

// ACTUALIZAR AL CAMBIAR LOS PORCENTAJES

descuentoInput.addEventListener("input", calcularResumen);
ivaInput.addEventListener("input", calcularResumen);

// MOSTRAR EL RESUMEN INICIAL

calcularResumen();


// GENERAR COTIZACIÓN

const botonGenerar = document.getElementById("generar-cotizacion");
const cotizacionGenerada = document.getElementById("cotizacion-generada");

botonGenerar.addEventListener("click", async function() {

    const negocio = nombreNegocio.value.trim();
    const cliente = document.getElementById("nombre").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const vencimiento = document.getElementById("fecha-vencimiento").value;
    const vencimientoFormateado = formatearFecha(vencimiento);

    if (negocio === "" || cliente === "" || productos.length === 0) {
        alert("Completa el negocio, el cliente y agrega al menos un producto.");
        return;
    }

    const subtotal = productos.reduce(function(total, producto) {
        return total + producto.cantidad * producto.precio;
    }, 0);

    const porcentajeDescuento = Number(descuentoInput.value) || 0;
    const porcentajeIVA = Number(ivaInput.value) || 0;

    const cantidadDescuento = subtotal * porcentajeDescuento / 100;
    const baseConDescuento = subtotal - cantidadDescuento;
    const cantidadIVA = baseConDescuento * porcentajeIVA / 100;
    const total = baseConDescuento + cantidadIVA;

    const escaparHTML = function(texto) {
        return String(texto).replace(/[&<>"']/g, function(caracter) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[caracter];
        });
    };

    let filasProductos = "";

    productos.forEach(function(producto) {
        filasProductos += `
            <tr>
                <td>${escaparHTML(producto.nombre)}</td>
                <td>${producto.cantidad}</td>
                <td>$${producto.precio.toFixed(2)}</td>
                <td>$${(producto.cantidad * producto.precio).toFixed(2)}</td>
            </tr>
        `;
    });

  const logo = localStorage.getItem(clavePorUsuario("logoNegocio"));

    cotizacionGenerada.innerHTML = `
        
            <div class="documento-cotizacion">
            ${logo ? `<img src="${logo}" alt="Logo del negocio" style="max-width:120px;">` : ""}

            <h2>${escaparHTML(negocio)}</h2>
            <h3>Cotización</h3>

            <p><strong>Fecha:</strong> ${new Date().toLocaleDateString("es-MX")}</p>
            <p><strong>Cliente:</strong> ${escaparHTML(cliente)}</p>
            <p><strong>Teléfono:</strong> ${escaparHTML(telefono)}</p>
             <p><strong>Vencimiento:</strong> ${vencimientoFormateado}</p>

            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Cantidad</th>
                        <th>Precio</th>
                        <th>Importe</th>
                    </tr>
                </thead>
                <tbody>
                    ${filasProductos}
                </tbody>
            </table>

            <p>Subtotal: $${subtotal.toFixed(2)} MXN</p>
            <p>Descuento (${porcentajeDescuento}%): -$${cantidadDescuento.toFixed(2)} MXN</p>
            <p>IVA (${porcentajeIVA}%): $${cantidadIVA.toFixed(2)} MXN</p>

            <h3>Total: $${total.toFixed(2)} MXN</h3>

        </div>
    

    `;


    // PREPARAR ENVÍO POR WHATSAPP

    const telefonoLimpio = telefono.replace(/\D/g, "");

    let numeroWhatsApp = "";

    if (telefonoLimpio.length === 10) {
        numeroWhatsApp = "52" + telefonoLimpio;
    } else if (
        telefonoLimpio.length === 12 &&
        telefonoLimpio.startsWith("52")
    ) {
        numeroWhatsApp = telefonoLimpio;
    }

    if (numeroWhatsApp !== "") {

        const detalleProductos = productos.map(function(producto) {
            return `- ${producto.nombre} | Cantidad: ${producto.cantidad} | Importe: $${(producto.cantidad * producto.precio).toFixed(2)}`;
        }).join("\n");

        const mensajeWhatsApp = `
Hola ${cliente}.

Te compartimos tu cotización de ${negocio}.

${detalleProductos}

Subtotal: $${subtotal.toFixed(2)} MXN
Descuento: ${porcentajeDescuento}%
IVA: ${porcentajeIVA}%

TOTAL: $${total.toFixed(2)} MXN
ok 

¡Gracias por tu preferencia!
        `;

        const enlaceWhatsApp =
            "https://wa.me/" + numeroWhatsApp +
            "?text=" + encodeURIComponent(mensajeWhatsApp);

      cotizacionGenerada.insertAdjacentHTML(
    "beforeend",
    `
    <a href="${enlaceWhatsApp}"
       target="_blank"
       rel="noopener noreferrer"
       class="boton-whatsapp">
       🟢 Enviar cotización por WhatsApp
    </a>
    `
); 
    }


const cotizacionActualizada = {
    negocio: negocio,
    logo: logo,
    cliente: cliente,
    telefono: telefono,
    vencimiento: vencimiento,
    productos: productos.map(function(producto) {
        return { ...producto };
    }),
    subtotal: subtotal,
    descuento: porcentajeDescuento,
    iva: porcentajeIVA,
    total: total,
    fecha: new Date().toLocaleDateString("es-MX")
};

if (cotizacionEnEdicion) {
    const guardado = await actualizarCotizacionEnSupabase(
        cotizacionEnEdicion,
        cotizacionActualizada
    );

    if (guardado) {
        cotizacionEnEdicion = null;
    }
} else {
    guardarEnHistorial(cotizacionActualizada);
}



    cotizacionGenerada.scrollIntoView({ behavior: "smooth" });
});


// NUEVA COTIZACIÓN

const botonNueva = document.getElementById("nueva-cotizacion");

botonNueva.addEventListener("click", function() {

    const confirmar = confirm("¿Deseas comenzar una nueva cotización?");

    if (!confirmar) {
        return;
    }
    cotizacionEnEdicion = null; 
    
    // Limpiar datos del cliente
    document.getElementById("nombre").value = "";
    document.getElementById("telefono").value = "";
    document.getElementById("fecha-vencimiento").value = "";

    // Limpiar productos
    productos = [];
    mostrarProductos();

    // Reiniciar descuento e IVA
    descuentoInput.value = 0;
    ivaInput.value = 0;

    // Actualizar resumen
    calcularResumen();

    // Limpiar cotización generada
    cotizacionGenerada.innerHTML = `
        <h2>Tu cotización aparecerá aquí</h2>
    `;

    // Volver al inicio
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});

// HISTORIAL DE COTIZACIONES

const listaHistorial = document.getElementById("lista-historial");


let historialCotizaciones = [];


// GUARDAR COTIZACIÓN

async function guardarEnHistorial(cotizacion) {

    await cargarNegocioActual();

    if (!usuarioId || !negocioId) {
        console.error("No se pudo identificar la cuenta.");
        return;
    }

    historialCotizaciones.push(cotizacion);

    localStorage.setItem(
        clavePorUsuario("historialCotizaciones"),
        JSON.stringify(historialCotizaciones)
    );

    mostrarHistorial();

    await guardarCotizacionEnSupabase(cotizacion);
}


// GUARDAR COTIZACIÓN EN SUPABASE

async function guardarCotizacionEnSupabase(cotizacion) {
    try {
        if (!negocioId || !usuarioId) {
            await cargarNegocioActual();
        }

        if (!negocioId || !usuarioId) {
            console.error("No se encontró el negocio del usuario.");
            return;
        }

        const { data, error } = await clienteSupabase
            .from("cotizaciones")
            .insert({
                negocio_id: negocioId,
                cliente: cotizacion.cliente,
                telefono: cotizacion.telefono || "",
                vencimiento: cotizacion.vencimiento || null,
                productos: cotizacion.productos,
                subtotal: cotizacion.subtotal,
                descuento: cotizacion.descuento,
                iva: cotizacion.iva,
                total: cotizacion.total
            })
            .select("id")
            .single();

        if (error) throw error;

        cotizacion.idSupabase = data.id;

        localStorage.setItem(
            clavePorUsuario("historialCotizaciones"),
            JSON.stringify(historialCotizaciones)
        );

        console.log("Cotización guardada correctamente en la nube.");

    } catch (error) {
        console.error("Error al guardar en Supabase:", error);
    }
}


// ACTUALIZAR COTIZACIÓN EN SUPABASE

async function actualizarCotizacionEnSupabase(original, actualizada) {
    try {
        if (original.idSupabase) {
            if (!negocioId) {
                await cargarNegocioActual();
            }

            if (!negocioId) {
                alert("No se pudo identificar el negocio.");
                return false;
            } 

            const { error } = await clienteSupabase
                .from("cotizaciones")
                .update({
                    cliente: actualizada.cliente,
                    telefono: actualizada.telefono || "",
                    vencimiento: actualizada.vencimiento || null,
                    productos: actualizada.productos,
                    subtotal: actualizada.subtotal,
                    descuento: actualizada.descuento,
                    iva: actualizada.iva,
                    total: actualizada.total
                })
                .eq("id", original.idSupabase)
                .eq("negocio_id", negocioId);

            if (error) throw error;
        } 

        Object.assign(original, actualizada);

        localStorage.setItem(
    clavePorUsuario("historialCotizaciones"),
    JSON.stringify(historialCotizaciones)
);
        mostrarHistorial();

        console.log("Cotización actualizada correctamente.");
        return true;

    } catch (error) {
        console.error("Error al actualizar la cotización:", error);
        alert("No se pudieron guardar los cambios.");
        return false;
    }
}
// MOSTRAR HISTORIAL

function mostrarHistorial() {
    listaHistorial.innerHTML = "";

    if (historialCotizaciones.length === 0) {
        listaHistorial.innerHTML =
            "<p>Todavía no hay cotizaciones guardadas.</p>";
        return;
    }

    historialCotizaciones.forEach(function(cotizacion, indice) {
        const elemento = document.createElement("div");
        elemento.className = "item-historial";

        elemento.innerHTML = `
            <h3>Cotización #${indice + 1}</h3>
            <p>Cliente: ${cotizacion.cliente}</p>
            <p>Fecha: ${cotizacion.fecha}</p>
           
            
<p>Total: $${Number(cotizacion.total).toFixed(2)} MXN</p>

<button type="button" data-ver="${indice}">
    Ver cotización
</button>

<button type="button" data-duplicar="${indice}">
    Duplicar cotización
</button>

<button type="button" data-editar-cotizacion="${indice}">
    Editar cotización
</button>

<button type="button" data-eliminar="${indice}">
    Eliminar
</button>

        `;

        listaHistorial.appendChild(elemento);
    });
}



// RECUPERAR HISTORIAL DESDE SUPABASE

async function cargarHistorialDesdeSupabase() {
    try {
        await cargarNegocioActual();

        if (!negocioId || !usuarioId) {
            console.error("No se pudo identificar el negocio.");
            return;
        }

        // RECUPERAR EL HISTORIAL DE ESTA CUENTA
        historialCotizaciones = JSON.parse(
            localStorage.getItem(
                clavePorUsuario("historialCotizaciones")
            )
        ) || [];

        const nombreGuardado =
            localStorage.getItem(clavePorUsuario("nombreNegocio")) || "";

        const logoGuardado =
            localStorage.getItem(clavePorUsuario("logoNegocio")) || "";

        const { data, error } = await clienteSupabase
            .from("cotizaciones")
            .select("id, cliente, telefono, vencimiento, productos, subtotal, descuento, iva, total, fecha, creado_en")
            .eq("negocio_id", negocioId)
            .order("creado_en", { ascending: false });

        if (error) throw error;

        data.forEach(function(registro) {
            const yaExiste = historialCotizaciones.some(function(item) {
                return item.idSupabase === registro.id;
            });

            if (!yaExiste) {
                historialCotizaciones.push({
                    idSupabase: registro.id,
                    negocio: nombreGuardado,
                    logo: logoGuardado,
                    cliente: registro.cliente,
                    telefono: registro.telefono || "",
                    vencimiento: registro.vencimiento || "",
                    productos: registro.productos || [],
                    subtotal: Number(registro.subtotal),
                    descuento: Number(registro.descuento),
                    iva: Number(registro.iva),
                    total: Number(registro.total),
                    fecha: registro.fecha
                        ? formatearFecha(registro.fecha)
                        : new Date(registro.creado_en).toLocaleDateString("es-MX")
                });
            }
        });

        localStorage.setItem(
            clavePorUsuario("historialCotizaciones"),
            JSON.stringify(historialCotizaciones)
        );

        mostrarHistorial();

        console.log("Historial recuperado correctamente desde Supabase.");

    } catch (error) {
        console.error("Error al recuperar el historial:", error);
    }
}

// DUPLICAR COTIZACIÓN

listaHistorial.addEventListener("click", function(evento) {

    const boton = evento.target.closest("[data-duplicar]");

    if (!boton) return;

    const indice = Number(boton.dataset.duplicar);
    const original = historialCotizaciones[indice];

    if (!original) return;

    cotizacionEnEdicion = null;


    // Recuperar los datos de la cotización
    document.getElementById("nombre").value = "";
    document.getElementById("telefono").value = "";
    document.getElementById("fecha-vencimiento").value = "";

    productos = original.productos.map(function(producto) {
        return { ...producto };
    });

    descuentoInput.value = original.descuento;
    ivaInput.value = original.iva;

    mostrarProductos();
    calcularResumen();

    cotizacionGenerada.innerHTML = `
        <h2>Preparando una nueva cotización</h2>
        <p>Productos copiados correctamente.</p>
        <p>Escribe los datos del nuevo cliente.</p>
    `;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


// EDITAR COTIZACIÓN GUARDADA

listaHistorial.addEventListener("click", function(evento) {

    const boton = evento.target.closest("[data-editar-cotizacion]");

    if (!boton) return;

    const indice = Number(boton.dataset.editarCotizacion);
    const original = historialCotizaciones[indice];

    if (!original) return;
    cotizacionEnEdicion = original;

    // Recuperar datos del cliente
    document.getElementById("nombre").value = original.cliente;
    document.getElementById("telefono").value = original.telefono;
    document.getElementById("fecha-vencimiento").value =
        original.vencimiento || "";

    // Recuperar productos
    productos = original.productos.map(function(producto) {
        return { ...producto };
    });

    // Recuperar descuento e IVA
    descuentoInput.value = original.descuento;
    ivaInput.value = original.iva;

    // Actualizar pantalla
    mostrarProductos();
    calcularResumen();

  
        cotizacionGenerada.innerHTML = `
        <h2>Editando una cotización</h2>
        <p>Los datos se recuperaron correctamente.</p>
        <p>Realiza los cambios que necesites y genera una nueva cotización.</p>

        <button type="button" id="cancelar-edicion">
            Cancelar edición
        </button>
    `;
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});

// CANCELAR EDICIÓN

cotizacionGenerada.addEventListener("click", function(evento) {

    const boton = evento.target.closest("#cancelar-edicion");

    if (!boton) return;

    const confirmar = confirm("¿Deseas cancelar la edición? Los cambios que no hayas guardado se perderán.");

    if (!confirmar) return;

    cotizacionEnEdicion = null;

    document.getElementById("nombre").value = "";
    document.getElementById("telefono").value = "";
    document.getElementById("fecha-vencimiento").value = "";

    productos = [];
    mostrarProductos();

    descuentoInput.value = 0;
    ivaInput.value = 0;

    calcularResumen();

    cotizacionGenerada.innerHTML = `
        <h2>Tu cotización aparecerá aquí</h2>
    `;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});



// ELIMINAR COTIZACIÓN

listaHistorial.addEventListener("click", async function(evento) {
    if (evento.target.dataset.eliminar !== undefined) {
        const indice = Number(evento.target.dataset.eliminar);

        const cotizacion = historialCotizaciones[indice];

        // Eliminar de Supabase
        if (cotizacion.idSupabase) {
            const { error } = await clienteSupabase
                .from("cotizaciones")
               .delete()
.eq("id", cotizacion.idSupabase)
.eq("negocio_id", negocioId);
            if (error) {
                console.error("Error al eliminar en Supabase:", error);
                alert("No se pudo eliminar la cotización de la nube.");
                return;
            }
        }

        // Eliminar del historial local
        historialCotizaciones.splice(indice, 1);

       localStorage.setItem(
    clavePorUsuario("historialCotizaciones"),
    JSON.stringify(historialCotizaciones)
);

        mostrarHistorial();
    }
});


// CARGAR HISTORIAL

mostrarHistorial();
cargarHistorialDesdeSupabase();


// CONSULTAR UNA COTIZACIÓN GUARDADA

function verCotizacionGuardada(indice) {
    const cotizacion = historialCotizaciones[indice];

    if (!cotizacion) return;

    function escapar(texto) {
        return String(texto ?? "").replace(/[&<>"']/g, function(caracter) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[caracter];
        });
    }

    let filas = "";

    cotizacion.productos.forEach(function(producto) {
        filas += `
            <tr>
                <td>${escapar(producto.nombre)}</td>
                <td>${producto.cantidad}</td>
                <td>$${Number(producto.precio).toFixed(2)}</td>
                <td>$${(producto.cantidad * producto.precio).toFixed(2)}</td>
            </tr>
        `;
    });

    const descuento = Number(cotizacion.subtotal) *
        Number(cotizacion.descuento) / 100;

    const base = Number(cotizacion.subtotal) - descuento;
    const cantidadIVA = base * Number(cotizacion.iva) / 100;

    cotizacionGenerada.innerHTML = `
        <div class="documento-cotizacion">
           ${cotizacion.logo ? `<img src="${cotizacion.logo}" alt="Logo del negocio" style="max-width:120px;">` : ""}
            <h2>${escapar(cotizacion.negocio)}</h2>
            <h3>Cotización anterior</h3>

            <p>Fecha: ${escapar(cotizacion.fecha)}</p>
            <p>Cliente: ${escapar(cotizacion.cliente)}</p>
            <p>Teléfono: ${escapar(cotizacion.telefono)}</p>
            <p>Vencimiento: ${formatearFecha(cotizacion.vencimiento)}</p>

            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Cantidad</th>
                        <th>Precio</th>
                        <th>Importe</th>
                    </tr>
                </thead>
                <tbody>
                    ${filas}
                </tbody>
            </table>

            <p>Subtotal: $${Number(cotizacion.subtotal).toFixed(2)} MXN</p>
            <p>Descuento (${cotizacion.descuento}%): -$${descuento.toFixed(2)} MXN</p>
            <p>IVA (${cotizacion.iva}%): $${cantidadIVA.toFixed(2)} MXN</p>

            <h3>Total: $${Number(cotizacion.total).toFixed(2)} MXN</h3>
        </div>
    `;

    cotizacionGenerada.scrollIntoView({ behavior: "smooth" });
}

// DETECTAR CLIC EN VER COTIZACIÓN

listaHistorial.addEventListener("click", function(evento) {
    const boton = evento.target.closest("[data-ver]");

    if (boton) {
        verCotizacionGuardada(Number(boton.dataset.ver));
    }
});
// IMPRIMIR O GUARDAR COTIZACIÓN EN PDF

const botonImprimir = document.getElementById("imprimir-cotizacion");

botonImprimir.addEventListener("click", function() {

    if (!cotizacionGenerada.querySelector(".documento-cotizacion")) {
        alert("Primero debes generar o consultar una cotización.");
        return;
    }

    window.print();

});
// CERRAR SESIÓN
const botonCerrarSesion = document.getElementById("cerrar-sesion");

botonCerrarSesion.addEventListener("click", async function() {

    const confirmar = confirm("¿Deseas cerrar tu sesión?");

    if (!confirmar) return;

    const { error } = await clienteSupabase.auth.signOut();

    if (error) {
        console.error("Error al cerrar sesión:", error);
        alert("No se pudo cerrar la sesión.");
        return;
    }

    window.location.replace("acceso.html");
});
