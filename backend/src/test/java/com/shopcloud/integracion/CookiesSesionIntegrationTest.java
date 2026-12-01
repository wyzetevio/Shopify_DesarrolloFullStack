package com.shopcloud.integracion;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** La sesión del navegador viaja en cookies HttpOnly, sin cabecera Authorization. */
class CookiesSesionIntegrationTest extends IntegracionBase {

    private Cookie cookieDe(MockHttpServletResponse respuesta, String nombre) {
        Cookie cookie = respuesta.getCookie(nombre);
        assertThat(cookie).as("cookie %s", nombre).isNotNull();
        return cookie;
    }

    @Test
    void elPropietarioUsaLaCookieYLaPierdeAlCerrarSesion() throws Exception {
        registrarPropietario("cookie@tienda.pe");

        MockHttpServletResponse login = mvc.perform(MockMvcRequestBuilders.post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correoElectronico\":\"cookie@tienda.pe\",\"contrasena\":\"" + CLAVE + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse();

        Cookie sesion = cookieDe(login, "sc_propietario");
        assertThat(sesion.isHttpOnly()).isTrue();
        assertThat(sesion.getSecure()).isTrue();
        assertThat(sesion.getPath()).isEqualTo("/api");
        assertThat(login.getHeader("Set-Cookie")).contains("SameSite=Lax");

        mvc.perform(MockMvcRequestBuilders.get("/api/auth/me").cookie(sesion))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correoElectronico").value("cookie@tienda.pe"));

        MockHttpServletResponse logout = mvc.perform(MockMvcRequestBuilders.post("/api/auth/logout").cookie(sesion))
                .andExpect(status().isNoContent())
                .andReturn().getResponse();
        assertThat(cookieDe(logout, "sc_propietario").getMaxAge()).isZero();

        mvc.perform(MockMvcRequestBuilders.get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void elClienteUsaLaCookieDeSuTiendaSegunLaCabeceraXTienda() throws Exception {
        String propietario = registrarPropietario("duena@tienda.pe");
        crearTiendaPublicada(propietario, "galletas");

        MockHttpServletResponse registro = mvc.perform(MockMvcRequestBuilders.post("/api/publico/tiendas/galletas/clientes/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(new tools.jackson.databind.json.JsonMapper().writeValueAsString(Map.of(
                                "nombre", "Ana", "correoElectronico", "ana@correo.pe", "contrasena", CLAVE))))
                .andExpect(status().isCreated())
                .andReturn().getResponse();
        Cookie cliente = cookieDe(registro, "sc_cliente_galletas");

        // Con la cabecera de su tienda, la cookie del cliente autentica.
        mvc.perform(MockMvcRequestBuilders.get("/api/mi-cuenta/perfil").cookie(cliente).header("X-Tienda", "galletas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Ana"));

        // Sin la cabecera se busca la cookie del propietario, que no está.
        mvc.perform(MockMvcRequestBuilders.get("/api/mi-cuenta/perfil").cookie(cliente)).andExpect(status().isUnauthorized());
        // Con otra tienda, tampoco.
        mvc.perform(MockMvcRequestBuilders.get("/api/mi-cuenta/perfil").cookie(cliente).header("X-Tienda", "otra"))
                .andExpect(status().isUnauthorized());
    }
}
