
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

// COMPROBAR SESIÓN Y SUSCRIPCIÓN
async function comprobarAcceso() {
    try {
        const { data, error } =
            await clienteProteccion.auth.getSession();

        if (error || !data.session) {
            window.location.replace("acceso.html");
            return;
        }

        const usuarioId = data.session.user.id;

        const { data: negocio, error: errorNegocio } =
            await clienteProteccion
                .from("negocios")
                .select("id")
                .eq("usuario_id", usuarioId)
                .maybeSingle();

        if (errorNegocio || !negocio) {
            window.location.replace("acceso.html");
            return;
        }

        const { data: suscripcion, error: errorSuscripcion } =
            await clienteProteccion
                .from("suscripciones")
                .select("estado, fecha_fin")
                .eq("negocio_id", negocio.id)
                .maybeSingle();

        const suscripcionActiva =
            !errorSuscripcion &&
            suscripcion &&
            suscripcion.estado === "activa" &&
            suscripcion.fecha_fin &&
            new Date(suscripcion.fecha_fin).getTime() > Date.now();

        if (!suscripcionActiva) {
            window.location.replace("suscripcion.html");
            return;
        }

        document.documentElement.style.visibility = "visible";

    } catch (error) {
        console.error("Error al comprobar el acceso:", error);
        window.location.replace("acceso.html");
    }
}

window.promesaProteccion = comprobarAcceso();
