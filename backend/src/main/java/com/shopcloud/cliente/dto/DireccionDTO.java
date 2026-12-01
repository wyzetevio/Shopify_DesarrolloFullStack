package com.shopcloud.cliente.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import com.shopcloud.util.Formatos;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DireccionDTO {

    private Long id;

    @NotBlank(message = "La dirección es obligatoria")
    @Size(max = 255)
    private String lineaDireccion;

    @NotBlank(message = "La ciudad es obligatoria")
    @Size(max = 100)
    @Pattern(regexp = Formatos.SOLO_LETRAS, message = Formatos.MSG_SOLO_LETRAS)
    private String ciudad;

    @Size(max = 100)
    @Pattern(regexp = Formatos.SOLO_LETRAS, message = Formatos.MSG_SOLO_LETRAS)
    private String distrito;

    @Size(max = 100)
    @Pattern(regexp = Formatos.SOLO_LETRAS, message = Formatos.MSG_SOLO_LETRAS)
    private String departamento;

    @Size(max = 20)
    private String codigoPostal;

    @Size(max = 255)
    private String referencia;
}