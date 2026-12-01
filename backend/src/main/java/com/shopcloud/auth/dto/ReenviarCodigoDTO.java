package com.shopcloud.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReenviarCodigoDTO {

    @NotBlank(message = "Falta el identificador del inicio de sesión")
    private String desafioId;
}
