package com.shopcloud.archivo.controller;

import com.shopcloud.archivo.service.ImagenesSubidasService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.util.Map;

/**
 * Subida de imágenes (logo, banner) y su lectura pública.
 * La respuesta da la ruta relativa a la API; el frontend la convierte en URL absoluta y la guarda
 * en urlLogo / urlBanner como cualquier otra URL.
 */
@RestController
@RequiredArgsConstructor
public class ImagenesSubidasController {

    private final ImagenesSubidasService imagenes;

    /** POST multipart con el campo "archivo" → 201 { ruta: "/api/publico/imagenes/uuid.png" } */
    @PostMapping(value = "/api/imagenes", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('PROPIETARIO_TIENDA', 'SUPER_ADMINISTRADOR')")
    public ResponseEntity<Map<String, String>> subir(@RequestParam("archivo") MultipartFile archivo) {
        String nombre = imagenes.guardar(archivo);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("ruta", "/api/publico/imagenes/" + nombre));
    }

    /** Los nombres son UUID y el contenido no cambia: se puede guardar en caché mucho tiempo. */
    @GetMapping("/api/publico/imagenes/{nombre:.+}")
    public ResponseEntity<byte[]> leer(@PathVariable String nombre) {
        byte[] contenido = imagenes.leer(nombre);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(imagenes.tipoDe(nombre)))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .header("X-Content-Type-Options", "nosniff")
                .body(contenido);
    }
}
