package com.shopcloud.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

/** Segundo paso del login: el código de 6 dígitos que llegó al correo. */
@Getter
@Setter
public class VerificarCodigoDTO {

    @NotBlank(message = "Falta el identificador del inicio de sesión")
    private String desafioId;

    @NotBlank(message = "Ingresa el código que te enviamos")
    @Pattern(regexp = "^[0-9]{6}$", message = "El código tiene 6 dígitos")
    private String codigo;
}
