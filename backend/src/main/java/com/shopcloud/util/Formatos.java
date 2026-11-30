package com.shopcloud.util;

/**
 * Expresiones regulares compartidas por las validaciones de los DTO (@Pattern y @Email).
 * El frontend repite las mismas reglas en src/utils/validacion.js.
 */
public final class Formatos {

    /** usuario@dominio.ext: exige un punto en el dominio (el @Email por defecto acepta "a@b"). */
    public static final String CORREO = "^[^\\s@]+@[^\\s@]+\\.[^\\s@.]{2,}$";

    /** Entre 6 y 15 dígitos, con espacios, guiones, paréntesis y un "+" inicial opcionales. Vacío permitido. */
    public static final String TELEFONO = "^$|^\\+?(?:[\\s()-]*\\d){6,15}[\\s()-]*$";

    /** URL absoluta http(s) sin espacios. Vacío permitido. */
    public static final String URL_HTTP = "^$|^https?://[^\\s/$.?#][^\\s]*$";

    /** Color hexadecimal de 6 dígitos, como lo entrega <input type="color">. Vacío permitido. */
    public static final String COLOR_HEX = "^$|^#[0-9a-fA-F]{6}$";

    public static final String MSG_CORREO = "Ingrese un correo electrónico válido";
    public static final String MSG_TELEFONO = "Ingrese un teléfono válido (entre 6 y 15 dígitos)";
    public static final String MSG_URL = "La URL debe empezar con http:// o https://";
    public static final String MSG_COLOR = "El color debe tener el formato #RRGGBB";

    private Formatos() {
    }
}
