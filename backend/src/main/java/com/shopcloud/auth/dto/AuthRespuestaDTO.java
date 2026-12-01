package com.shopcloud.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

/** Respuesta del login y del registro. */
@Getter
@Builder(toBuilder = true)
@AllArgsConstructor
public class AuthRespuestaDTO {

    private String token;
    private String tipo;
    private Long usuarioId;
    private String nombre;
    private String correoElectronico;
    private List<String> roles;

    /**
     * true cuando falta el segundo paso: no hay token todavía, hay que enviar a
     * /api/auth/login/verificar el código que llegó al correo junto con este desafioId.
     */
    private boolean requiereCodigo;
    private String desafioId;
    /** Correo enmascarado ("j***@gmail.com") para decirle al usuario dónde buscar el código. */
    private String correoEnmascarado;
}