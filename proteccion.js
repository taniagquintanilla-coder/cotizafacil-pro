
// PROTEGER EL ACCESO A COTIZAFÁCIL

const URL_PROTECCION = "https://wueeylidpudzwlqtjvlu.supabase.co";

const CLAVE_PROTECCION = "sb_publishable_CdLZJtOxAgVJvLrt4qnR9A_t3Ca4jRW";

const clienteProteccion = window.supabase.createClient(
    URL_PROTECCION,
    CLAVE_PROTECCION
);

// COMPARTIR LA CONEXIÓN CON LOS DEMÁS ARCHIVOS
window.clienteSupabase = clienteProteccion;

// COMPROBAR SI EXISTE UNA SESIÓN

async function comprobarAcceso() {
    const { data, error } = await clienteProteccion.auth.getSession();

    if (error || !data.session) {
        window.location.replace("acceso.html");
        return;
    }

    document.documentElement.style.visibility = "visible";
}

window.promesaProteccion = comprobarAcceso();
