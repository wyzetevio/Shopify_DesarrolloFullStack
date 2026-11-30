package com.shopcloud.tienda.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import com.shopcloud.util.Formatos;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CrearTiendaDTO {

    /** Plan elegido para los 7 días de prueba gratuita. */
    @NotNull(message = "El plan es obligatorio")
    private Long planId;

    @NotBlank(message = "El nombre de la tienda es obligatorio")
    @Size(max = 150)
    private String nombre;

    @Size(max = 100)
    private String slug;

    private String descripcion;

    @Size(max = 500)
    @Pattern(regexp = Formatos.URL_HTTP, message = Formatos.MSG_URL)
    private String urlLogo;

    @Size(max = 500)
    @Pattern(regexp = Formatos.URL_HTTP, message = Formatos.MSG_URL)
    private String urlBanner;

    @Size(max = 20)
    @Pattern(regexp = Formatos.COLOR_HEX, message = Formatos.MSG_COLOR)
    private String colorPrimario;

    @Email(regexp = Formatos.CORREO, message = "El correo de contacto no es válido")
    @Size(max = 150)
    private String correoContacto;

    @Size(max = 30)
    @Pattern(regexp = Formatos.TELEFONO, message = Formatos.MSG_TELEFONO)
    private String telefonoContacto;
}