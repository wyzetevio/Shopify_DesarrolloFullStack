package com.shopcloud.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FormatosTest {

    private static boolean cumple(String regex, String valor) {
        return valor.matches(regex);
    }

    @Test
    void telefonoExigeCodigoDePaisSoloDigitosYLaCantidadDelPais() {
        assertTrue(cumple(Formatos.TELEFONO, ""));
        assertTrue(cumple(Formatos.TELEFONO, "+51 987654321"));
        assertTrue(cumple(Formatos.TELEFONO, "+57 3001234567"));
        assertTrue(cumple(Formatos.TELEFONO, "+591 71234567"));
        assertFalse(cumple(Formatos.TELEFONO, "987654321"));        // sin código de país
        assertFalse(cumple(Formatos.TELEFONO, "+51 98765432"));     // Perú: 9 dígitos
        assertFalse(cumple(Formatos.TELEFONO, "+51 9876543210"));
        assertFalse(cumple(Formatos.TELEFONO, "+51 987 654 321"));  // solo dígitos
        assertFalse(cumple(Formatos.TELEFONO, "+51 98765432a"));
        assertFalse(cumple(Formatos.TELEFONO, "+99 987654321"));    // país no admitido
    }

    @Test
    void soloLetrasRechazaNumeros() {
        assertTrue(cumple(Formatos.SOLO_LETRAS, ""));
        assertTrue(cumple(Formatos.SOLO_LETRAS, "María José Pérez-Ñique"));
        assertTrue(cumple(Formatos.SOLO_LETRAS, "San Juan de Lurigancho"));
        assertTrue(cumple(Formatos.SOLO_LETRAS, "O'Higgins"));
        assertFalse(cumple(Formatos.SOLO_LETRAS, "Juan 2"));
        assertFalse(cumple(Formatos.SOLO_LETRAS, "12345"));
        assertFalse(cumple(Formatos.SOLO_LETRAS, "..."));
        assertFalse(cumple(Formatos.SOLO_LETRAS, "Ana@"));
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
