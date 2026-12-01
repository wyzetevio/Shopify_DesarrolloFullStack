package com.shopcloud.auth.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import com.shopcloud.auth.dto.AuthRespuestaDTO;
import com.shopcloud.auth.dto.LoginDTO;
import com.shopcloud.auth.dto.ReenviarCodigoDTO;
import com.shopcloud.auth.dto.RegistroDTO;
import com.shopcloud.auth.dto.VerificarCodigoDTO;
import com.shopcloud.auth.dto.UsuarioRespuestaDTO;

import com.shopcloud.auth.service.AuthService;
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

    @PostMapping("/registro")
    public ResponseEntity<AuthRespuestaDTO> registrar(
            @Valid @RequestBody RegistroDTO dto
    ) {

        AuthRespuestaDTO respuesta =
                authService.registrar(dto);

        // 202 si falta confirmar el código del correo (la cuenta aún no existe); 201 si ya se creó.
        return ResponseEntity
                .status(respuesta.isRequiereCodigo() ? HttpStatus.ACCEPTED : HttpStatus.CREATED)
                .body(respuesta);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthRespuestaDTO> login(
            @Valid @RequestBody LoginDTO dto
    ) {

        return ResponseEntity.ok(
                authService.login(dto)
        );
    }

    /** Segundo paso del registro: con el código del correo se crea la cuenta → 201 con el token. */
    @PostMapping("/registro/verificar")
    public ResponseEntity<AuthRespuestaDTO> confirmarRegistro(
            @Valid @RequestBody VerificarCodigoDTO dto
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.confirmarRegistro(dto));
    }

    /** Segundo paso del login: el código del correo → mismo cuerpo que /registro, con el token. */
    @PostMapping("/login/verificar")
    public ResponseEntity<AuthRespuestaDTO> confirmarLogin(
            @Valid @RequestBody VerificarCodigoDTO dto
    ) {
        return ResponseEntity.ok(authService.confirmarLogin(dto));
    }

    /** Envía un código nuevo para un registro o un login pendiente. */
    @PostMapping("/codigo/reenviar")
    public ResponseEntity<Void> reenviarCodigo(
            @Valid @RequestBody ReenviarCodigoDTO dto
    ) {
        authService.reenviarCodigo(dto);
        return ResponseEntity.noContent().build();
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