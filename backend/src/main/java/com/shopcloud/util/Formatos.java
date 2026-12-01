package com.shopcloud.util;

/**
 * Expresiones regulares compartidas por las validaciones de los DTO (@Pattern y @Email).
 * El frontend repite las mismas reglas en src/utils/validacion.js.
 */
public final class Formatos {

    /** usuario@dominio.ext: exige un punto en el dominio (el @Email por defecto acepta "a@b"). */
    public static final String CORREO = "^[^\\s@]+@[^\\s@]+\\.[^\\s@.]{2,}$";

    /**
     * "+código número": solo dígitos y la cantidad exacta del país. Vacío permitido.
     * Mismos países que PAISES en el frontend (src/utils/telefono.js): Perú, Argentina, Bolivia,
     * Brasil, Chile, Colombia, Ecuador, España, EE. UU./Canadá, México, Paraguay, Uruguay y Venezuela.
     */
    public static final String TELEFONO = "^$|^\\+(?:51 \\d{9}|54 \\d{10}|591 \\d{8}|55 \\d{11}|56 \\d{9}"
            + "|57 \\d{10}|593 \\d{9}|34 \\d{9}|1 \\d{10}|52 \\d{10}|595 \\d{9}|598 \\d{8}|58 \\d{10})$";

    /** Letras (con tildes y ñ), espacios, apóstrofos, puntos y guiones; sin números. Vacío permitido. */
    public static final String SOLO_LETRAS = "^$|^(?=.*\\p{L})[\\p{L}\\s'.-]+$";

    /** URL absoluta http(s) sin espacios. Vacío permitido. */
    public static final String URL_HTTP = "^$|^https?://[^\\s/$.?#][^\\s]*$";

    /** Color hexadecimal de 6 dígitos, como lo entrega <input type="color">. Vacío permitido. */
    public static final String COLOR_HEX = "^$|^#[0-9a-fA-F]{6}$";

    public static final String MSG_CORREO = "Ingrese un correo electrónico válido";
    public static final String MSG_TELEFONO =
            "Ingrese un teléfono válido: código de país y solo números, con los dígitos que corresponden al país";
    public static final String MSG_SOLO_LETRAS = "Solo puede contener letras, sin números ni símbolos";
    public static final String MSG_URL = "La URL debe empezar con http:// o https://";
    public static final String MSG_COLOR = "El color debe tener el formato #RRGGBB";

    private Formatos() {
    }
}
