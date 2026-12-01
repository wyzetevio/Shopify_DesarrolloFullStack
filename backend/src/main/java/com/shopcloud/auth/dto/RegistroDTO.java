package com.shopcloud.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import com.shopcloud.util.Formatos;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegistroDTO {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100)
    @Pattern(regexp = Formatos.SOLO_LETRAS, message = Formatos.MSG_SOLO_LETRAS)
    private String nombre;

    @NotBlank(message = "El correo electrónico es obligatorio")
    @Email(regexp = Formatos.CORREO, message = Formatos.MSG_CORREO)
    @Size(max = 150)
    private String correoElectronico;

    @NotBlank(message = "La contraseña es obligatoria")
    @Size(
        min = 8,
        max = 100,
        message = "La contraseña debe tener entre 8 y 100 caracteres"
    )
    private String contrasena;
}