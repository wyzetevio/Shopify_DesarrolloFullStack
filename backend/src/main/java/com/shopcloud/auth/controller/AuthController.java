package com.shopcloud.auth.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import com.shopcloud.auth.dto.AuthRespuestaDTO;
import com.shopcloud.auth.dto.LoginDTO;
import com.shopcloud.auth.dto.ReenviarCodigoDTO;
import com.shopcloud.auth.dto.RegistroDTO;
import com.shopcloud.auth.dto.VerificarCodigoDTO;
import com.shopcloud.auth.dto.UsuarioRespuestaDTO;

import com.shopcloud.auth.service.AuthService;
import com.shopcloud.security.CookiesSesion;
import com.shopcloud.security.UsuarioPrincipal;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final CookiesSesion cookies;

    /** 202 si falta confirmar el código del correo (la cuenta aún no existe); 201 si ya se creó. */
    @PostMapping("/registro")
    public ResponseEntity<AuthRespuestaDTO> registrar(@Valid @RequestBody RegistroDTO dto) {
        AuthRespuestaDTO respuesta = authService.registrar(dto);
        return conSesion(respuesta.isRequiereCodigo() ? HttpStatus.ACCEPTED : HttpStatus.CREATED, respuesta);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthRespuestaDTO> login(@Valid @RequestBody LoginDTO dto) {
        return conSesion(HttpStatus.OK, authService.login(dto));
    }

    /** Segundo paso del registro: con el código del correo se crea la cuenta y se inicia la sesión. */
    @PostMapping("/registro/verificar")
    public ResponseEntity<AuthRespuestaDTO> confirmarRegistro(@Valid @RequestBody VerificarCodigoDTO dto) {
        return conSesion(HttpStatus.CREATED, authService.confirmarRegistro(dto));
    }

    /** Segundo paso del login: con el código del correo se inicia la sesión. */
    @PostMapping("/login/verificar")
    public ResponseEntity<AuthRespuestaDTO> confirmarLogin(@Valid @RequestBody VerificarCodigoDTO dto) {
        return conSesion(HttpStatus.OK, authService.confirmarLogin(dto));
    }

    /** Envía un código nuevo para un registro o un login pendiente. */
    @PostMapping("/codigo/reenviar")
    public ResponseEntity<Void> reenviarCodigo(@Valid @RequestBody ReenviarCodigoDTO dto) {
        authService.reenviarCodigo(dto);
        return ResponseEntity.noContent().build();
    }

    /** Borra la cookie de la sesión. Público: también sirve con un token vencido. */
    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return cookies.cerrarSesion(CookiesSesion.PROPIETARIO);
    }

    /** El token va en una cookie HttpOnly, no en el cuerpo (ver CookiesSesion). */
    private ResponseEntity<AuthRespuestaDTO> conSesion(HttpStatus estado, AuthRespuestaDTO respuesta) {
        return cookies.responder(estado, respuesta, respuesta.getToken(), CookiesSesion.PROPIETARIO,
                r -> r.toBuilder().token(null).build());
    }

    @PreAuthorize("hasRole('PROPIETARIO_TIENDA')")
    @GetMapping("/me")
    public ResponseEntity<UsuarioRespuestaDTO> me(
            @AuthenticationPrincipal
            UsuarioPrincipal principal
    ) {

        return ResponseEntity.ok(
                authService.obtenerUsuarioActual(principal)
        );
    }
}