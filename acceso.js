
// CONEXIÓN DE LA PÁGINA DE ACCESO CON SUPABASE

const URL_SUPABASE = "https://wueeylidpudzwlqtjvlu.supabase.co";

// Coloca aquí la misma Publishable key de tu script.js
const CLAVE_PUBLICA = "sb_publishable_CdLZJtOxAgVJvLrt4qnR9A_t3Ca4jRW";

const clienteSupabaseAcceso = window.supabase.createClient(
    URL_SUPABASE,
    CLAVE_PUBLICA
);

// MENSAJES

const mensaje = document.getElementById("mensaje-acceso");

function mostrarMensaje(texto) {
    mensaje.textContent = texto;
}

// REGISTRO DE USUARIOS

document.getElementById("form-registro").addEventListener("submit", async function(event) {
    event.preventDefault();

    const correo = document.getElementById("correo-registro").value.trim();
    const password = document.getElementById("password-registro").value;

    mostrarMensaje("Creando tu cuenta...");

    const { data, error } = await clienteSupabaseAcceso.auth.signUp({
        email: correo,
        password: password
    });

    if (error) {
        mostrarMensaje("No se pudo crear la cuenta: " + error.message);
        return;
    }

    mostrarMensaje("¡Registro realizado! Revisa tu correo para confirmar tu cuenta.");
});

// INICIO DE SESIÓN

document.getElementById("form-login").addEventListener("submit", async function(event) {
    event.preventDefault();

    const correo = document.getElementById("correo-login").value.trim();
    const password = document.getElementById("password-login").value;

    mostrarMensaje("Iniciando sesión...");

    const { data, error } = await clienteSupabaseAcceso.auth.signInWithPassword({
        email: correo,
        password: password
    });

    if (error) {
        mostrarMensaje("No se pudo iniciar sesión: " + error.message);
        return;
    }

    // BUSCAR EL NEGOCIO DEL USUARIO

    const { data: negocio, error: errorBusqueda } = await clienteSupabaseAcceso
        .from("negocios")
        .select("id")
        .eq("usuario_id", data.user.id)
        .maybeSingle();

    if (errorBusqueda) {
        mostrarMensaje("La sesión inició, pero no se pudo consultar el negocio: " + errorBusqueda.message);
        return;
    }

    // CREAR EL NEGOCIO SI ES SU PRIMER ACCESO

    if (!negocio) {
        const { error: errorCreacion } = await clienteSupabaseAcceso
            .from("negocios")
            .insert({
                usuario_id: data.user.id,
                nombre: ""
            });

        if (errorCreacion) {
            mostrarMensaje("La sesión inició, pero no se pudo crear el negocio: " + errorCreacion.message);
            return;
        }
    }

    mostrarMensaje("¡Sesión iniciada correctamente! Tu cuenta está conectada.");

    window.location.href = "index.html";
});
