
/* DISEÑO GENERAL */

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    background-color: #F4F1EC;
    font-family: Arial, sans-serif;
    color: #3F3A36;
    padding: 20px;
}

/* ENCABEZADO */

header {
    background-color: #76533D;
    color: white;
    text-align: center;
    padding: 30px 15px;
    border-radius: 12px;
    margin-bottom: 25px;
}

header h1 {
    font-size: 32px;
    margin-bottom: 10px;
}

/* CONTENIDO */

main {
    max-width: 800px;
    margin: auto;
}

/* SECCIONES */

section {
    background-color: white;
    padding: 25px;
    margin-bottom: 20px;
    border-radius: 12px;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.08);
}

h2 {
    color: #76533D;
    margin-bottom: 20px;
}

/* CAMPOS */

label {
    display: block;
    margin-top: 15px;
    margin-bottom: 7px;
    font-weight: bold;
}

input {
    width: 100%;
    padding: 12px;
    border: 1px solid #D5CCC3;
    border-radius: 7px;
    font-size: 15px;
}

/* LOGO */

#vista-logo {
    display: none;
    max-width: 150px;
    max-height: 120px;
    object-fit: contain;
    margin-top: 15px;
}

/* LISTA DE PRODUCTOS */

#lista-productos {
    margin-top: 20px;
}

.item-producto {
    background-color: #F8F5F1;
    border: 1px solid #E3D9CF;
    padding: 18px;
    margin-bottom: 12px;
    border-radius: 10px;
}

.item-producto p {
    margin-bottom: 8px;
}

.item-producto button {
    background-color: #A64B43;
    color: white;
    border: none;
    padding: 9px 15px;
    border-radius: 6px;
    cursor: pointer;
}


/* DOCUMENTO DE COTIZACIÓN */

.documento-cotizacion {
    background-color: white;
    padding: 30px;
    border: 1px solid #E3D9CF;
    border-radius: 12px;
    margin-top: 20px;
}

.documento-cotizacion h2 {
    color: #76533D;
    font-size: 26px;
    margin-bottom: 8px;
}

.documento-cotizacion h3 {
    color: #76533D;
    margin: 18px 0;
}

.documento-cotizacion p {
    margin-bottom: 12px;
}

.documento-cotizacion table {
    width: 100%;
    border-collapse: collapse;
    margin: 25px 0;
}

.documento-cotizacion th,
.documento-cotizacion td {
    border: 1px solid #E3D9CF;
    padding: 12px 8px;
    text-align: left;
}

.documento-cotizacion th {
    background-color: #76533D;
    color: white;
}

.documento-cotizacion tr:nth-child(even) {
    background-color: #F8F5F1;
}
/* MEJORAS PROFESIONALES DE LA COTIZACIÓN */

.documento-cotizacion {
    line-height: 1.6;
    color: #3F3A36;
}

.documento-cotizacion img {
    display: block;
    max-width: 120px;
    max-height: 100px;
    object-fit: contain;
    margin: 0 auto 15px;
}

.documento-cotizacion h2 {
    text-align: center;
    font-size: 28px;
    margin-bottom: 5px;
}

.documento-cotizacion h3:first-of-type {
    text-align: center;
    margin-bottom: 25px;
}

.documento-cotizacion table {
    margin-top: 30px;
    margin-bottom: 30px;
}

.documento-cotizacion h3:last-of-type {
    text-align: right;
    font-size: 24px;
    border-top: 2px solid #76533D;
    padding-top: 15px;
    margin-top: 20px;
}
/* DISEÑO ESPECIAL PARA IMPRESIÓN */

@media print {

    body {
        background: white;
        padding: 0;
    }

   header,
    #datos-negocio,
    #datos-cliente,
    #productos,
    #resumen,
    #acciones,
    #historial {
        display: none !important;
    }

    main {
        max-width: 100%;
        margin: 0;
    }

    #cotizacion-generada {
        padding: 0;
        margin: 0;
        box-shadow: none;
        border: none;
    }

    .documento-cotizacion {
    border: none;
    box-shadow: none;
    margin: 0 auto; 
    padding: 25px;
    width: 100%;
    max-width: 800px;
}
    .boton-whatsapp {
        display: none !important;
    }
}
/* DISEÑO DE CADA COTIZACIÓN DEL HISTORIAL */

#lista-historial {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.item-historial {
    background-color: #FFFFFF;
    border: 1px solid #D5CCC3;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 5px;
    box-shadow: 0 3px 8px rgba(0, 0, 0, 0.06);
}

.item-historial h3 {
    color: #76533D;
    margin-bottom: 15px;
}

.item-historial p {
    margin-bottom: 10px;
}
.boton-whatsapp {
    display: inline-block;
    background-color: #25D366;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    text-decoration: none;
    font-weight: bold;
    margin-top: 15px;
    transition: background-color 0.3s ease;
}

.boton-whatsapp:hover {
    background-color: #1DA851;
}

/* AJUSTE DE TABLA PARA CELULARES */


/* AJUSTE PROFESIONAL DE TABLAS EN CELULARES */

@media screen and (max-width: 600px) {

    #cotizacion-generada {
        padding: 12px;
    }

    .documento-cotizacion {
        width: 100%;
        max-width: 100%;
        min-width: 0;
        padding: 10px;
        overflow: hidden;
    }

    .documento-cotizacion table {
        width: 100%;
        max-width: 100%;
        table-layout: fixed;
        border-collapse: collapse;
        font-size: 10px;
    }

    .documento-cotizacion th,
    .documento-cotizacion td {
        padding: 7px 2px;
        overflow-wrap: anywhere;
        word-break: break-word;
        text-align: center;
    }

    .documento-cotizacion th:nth-child(1),
    .documento-cotizacion td:nth-child(1) {
        width: 40%;
    }

    .documento-cotizacion th:nth-child(2),
    .documento-cotizacion td:nth-child(2) {
        width: 16%;
    }

    .documento-cotizacion th:nth-child(3),
    .documento-cotizacion td:nth-child(3) {
        width: 22%;
    }

    .documento-cotizacion th:nth-child(4),
    .documento-cotizacion td:nth-child(4) {
        width: 22%;
    }
}

