package com.shopcloud.cliente.controller;

import com.shopcloud.auth.dto.LoginDTO;
import com.shopcloud.cliente.dto.ClienteAuthRespuestaDTO;
import com.shopcloud.cliente.dto.RegistroClienteDTO;
import com.shopcloud.cliente.service.ClienteAuthService;
import com.shopcloud.security.CookiesSesion;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/publico/tiendas/{slug}/clientes")
@RequiredArgsConstructor
public class ClienteAuthController {

    private final ClienteAuthService clienteAuthService;
    private final CookiesSesion cookies;

    @PostMapping("/registro")
    public ResponseEntity<ClienteAuthRespuestaDTO> registrar(
            @PathVariable String slug,
            @Valid @RequestBody RegistroClienteDTO dto
    ) {
        return conSesion(HttpStatus.CREATED, clienteAuthService.registrar(slug, dto));
    }

    @PostMapping("/login")
    public ResponseEntity<ClienteAuthRespuestaDTO> login(
            @PathVariable String slug,
            @Valid @RequestBody LoginDTO dto
    ) {
        return conSesion(HttpStatus.OK, clienteAuthService.login(slug, dto));
    }

    /** Borra la cookie de la sesión del cliente en esta tienda. */
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@PathVariable String slug) {
        return CookiesSesion.nombreCliente(slug)
                .map(cookies::cerrarSesion)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    /** La cookie lleva el slug real de la tienda (el de la URL puede venir con otras mayúsculas). */
    private ResponseEntity<ClienteAuthRespuestaDTO> conSesion(HttpStatus estado, ClienteAuthRespuestaDTO r) {
        String nombre = CookiesSesion.nombreCliente(r.getTiendaSlug())
                .orElseThrow(() -> new IllegalStateException("Slug de tienda inválido"));
        return cookies.responder(estado, r, r.getToken(), nombre, x -> x.toBuilder().token(null).build());
    }
}
