package com.shopcloud.cliente.dto;

import jakarta.validation.constraints.Email;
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
public class ClienteDTO {

    private Long id;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(
            max = 150,
            message = "El nombre no puede superar los 150 caracteres"
    )
    @Pattern(regexp = Formatos.SOLO_LETRAS, message = Formatos.MSG_SOLO_LETRAS)
    private String nombre;

    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(regexp = Formatos.CORREO, message = "El correo electrónico no es válido")
    @Size(
            max = 150,
            message = "El correo electrónico no puede superar los 150 caracteres"
    )
    private String correoElectronico;

    @Size(
            max = 30,
            message = "El teléfono no puede superar los 30 caracteres"
    )
    @Pattern(regexp = Formatos.TELEFONO, message = Formatos.MSG_TELEFONO)
    private String telefono;
}