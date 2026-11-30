package com.shopcloud.catalogo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;
import com.shopcloud.util.Formatos;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ImagenProductoDTO {

    @NotBlank(message = "La URL de la imagen es obligatoria")
    @Size(
        max = 500,
        message = "La URL no puede superar los 500 caracteres"
    )
    @Pattern(regexp = Formatos.URL_HTTP, message = Formatos.MSG_URL)
    private String urlImagen;

    private Boolean esPrincipal;
}