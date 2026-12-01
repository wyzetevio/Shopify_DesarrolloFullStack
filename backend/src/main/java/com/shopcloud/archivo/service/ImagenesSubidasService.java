package com.shopcloud.archivo.service;

import com.shopcloud.exception.RecursoNoEncontradoException;
import com.shopcloud.exception.ReglaNegocioException;
import com.shopcloud.util.AlmacenamientoArchivosService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

/**
 * Imágenes que suben los propietarios (logo y banner de la tienda).
 * Se guardan en el bucket de Neon si está configurado (AWS_ENDPOINT_URL_S3);
 * si no, en una carpeta local, útil para desarrollo.
 * Solo se aceptan PNG, JPG, WEBP y GIF (se revisa el contenido, no solo la extensión):
 * nada de SVG, que puede llevar scripts.
 */
@Slf4j
@Service
public class ImagenesSubidasService {

    public static final long TAMANO_MAXIMO = 2L * 1024 * 1024;
    private static final String PREFIJO_CLAVE = "imagenes/";
    private static final Pattern NOMBRE_VALIDO = Pattern.compile("^[0-9a-f-]{36}\\.(png|jpg|webp|gif)$");
    private static final Map<String, String> TIPOS = Map.of(
            "png", "image/png",
            "jpg", "image/jpeg",
            "webp", "image/webp",
            "gif", "image/gif"
    );

    private final AlmacenamientoArchivosService bucket;
    private final Path carpetaLocal;

    public ImagenesSubidasService(
            ObjectProvider<AlmacenamientoArchivosService> bucket,
            @Value("${app.subidas.carpeta:subidas}") String carpetaLocal
    ) {
        this.bucket = bucket.getIfAvailable();
        this.carpetaLocal = Path.of(carpetaLocal).toAbsolutePath();
        if (this.bucket == null) {
            log.warn("Sin AWS_ENDPOINT_URL_S3: las imágenes subidas se guardan en {}", this.carpetaLocal);
        }
    }

    /** Guarda la imagen y devuelve su nombre (uuid.ext), con el que luego se lee. */
    public String guardar(MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) {
            throw new ReglaNegocioException("Selecciona una imagen");
        }
        if (archivo.getSize() > TAMANO_MAXIMO) {
            throw new ReglaNegocioException("La imagen no puede pesar más de 2 MB");
        }
        byte[] contenido;
        try {
            contenido = archivo.getBytes();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        String extension = detectarExtension(contenido);
        if (extension == null) {
            throw new ReglaNegocioException("El archivo debe ser una imagen PNG, JPG, WEBP o GIF");
        }

        String nombre = UUID.randomUUID() + "." + extension;
        if (bucket != null) {
            bucket.subir(PREFIJO_CLAVE + nombre, contenido, TIPOS.get(extension));
        } else {
            try {
                Files.createDirectories(carpetaLocal);
                Files.write(carpetaLocal.resolve(nombre), contenido);
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
        }
        return nombre;
    }

    public byte[] leer(String nombre) {
        if (!NOMBRE_VALIDO.matcher(nombre).matches()) {
            throw new RecursoNoEncontradoException("Imagen no encontrada");
        }
        try {
            if (bucket != null) {
                return bucket.descargar(PREFIJO_CLAVE + nombre);
            }
            return Files.readAllBytes(carpetaLocal.resolve(nombre));
        } catch (Exception e) {
            throw new RecursoNoEncontradoException("Imagen no encontrada");
        }
    }

    public String tipoDe(String nombre) {
        return TIPOS.getOrDefault(nombre.substring(nombre.lastIndexOf('.') + 1), "application/octet-stream");
    }

    /** Reconoce el formato por los primeros bytes del archivo. */
    static String detectarExtension(byte[] b) {
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') {
            return "png";
        }
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return "webp";
        }
        if (b.length >= 6 && b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8') {
            return "gif";
        }
        return null;
    }
}
