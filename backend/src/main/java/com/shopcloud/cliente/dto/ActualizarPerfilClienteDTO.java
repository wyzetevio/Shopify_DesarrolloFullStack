package com.shopcloud.cliente.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import com.shopcloud.util.Formatos;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ActualizarPerfilClienteDTO {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 150, message = "El nombre no puede superar los 150 caracteres")
    @Pattern(regexp = Formatos.SOLO_LETRAS, message = Formatos.MSG_SOLO_LETRAS)
    private String nombre;

    @Size(max = 30, message = "El teléfono no puede superar los 30 caracteres")
    @Pattern(regexp = Formatos.TELEFONO, message = Formatos.MSG_TELEFONO)
    private String telefono;
}
