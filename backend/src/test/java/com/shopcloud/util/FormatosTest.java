package com.shopcloud.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FormatosTest {

    private static boolean cumple(String regex, String valor) {
        return valor.matches(regex);
    }

    @Test
    void telefonoAceptaFormatosComunesYRechazaTexto() {
        assertTrue(cumple(Formatos.TELEFONO, ""));
        assertTrue(cumple(Formatos.TELEFONO, "987654321"));
        assertTrue(cumple(Formatos.TELEFONO, "+51 987 654 321"));
        assertTrue(cumple(Formatos.TELEFONO, "(01) 234-5678"));
        assertFalse(cumple(Formatos.TELEFONO, "12345"));
        assertFalse(cumple(Formatos.TELEFONO, "abc123456"));
        assertFalse(cumple(Formatos.TELEFONO, "1234567890123456"));
        assertFalse(cumple(Formatos.TELEFONO, "98+7654321"));
    }

    @Test
    void correoExigeDominioConExtension() {
        assertTrue(cumple(Formatos.CORREO, "ana@correo.com"));
        assertTrue(cumple(Formatos.CORREO, "ana.perez@empresa.com.pe"));
        assertFalse(cumple(Formatos.CORREO, "ana@correo"));
        assertFalse(cumple(Formatos.CORREO, "ana correo@x.com"));
        assertFalse(cumple(Formatos.CORREO, "ana@correo.c"));
    }

    @Test
    void urlSoloHttpOHttps() {
        assertTrue(cumple(Formatos.URL_HTTP, ""));
        assertTrue(cumple(Formatos.URL_HTTP, "https://cdn.ejemplo.com/logo.png"));
        assertTrue(cumple(Formatos.URL_HTTP, "http://ejemplo.com"));
        assertFalse(cumple(Formatos.URL_HTTP, "javascript:alert(1)"));
        assertFalse(cumple(Formatos.URL_HTTP, "ftp://ejemplo.com/a.png"));
        assertFalse(cumple(Formatos.URL_HTTP, "https://con espacio.com"));
    }

    @Test
    void colorHexDeSeisDigitos() {
        assertTrue(cumple(Formatos.COLOR_HEX, "#059669"));
        assertTrue(cumple(Formatos.COLOR_HEX, ""));
        assertFalse(cumple(Formatos.COLOR_HEX, "#fff"));
        assertFalse(cumple(Formatos.COLOR_HEX, "red"));
    }
}
