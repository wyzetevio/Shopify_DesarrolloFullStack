package com.shopcloud.util;

import com.shopcloud.exception.ReglaNegocioException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.HashMap;
import java.util.Map;

/**
 * Envía correos con EmailJS (https://www.emailjs.com): el correo sale de la cuenta de Gmail
 * conectada en EmailJS, sin dominio propio ni datos de empresa. Plan gratuito: 200 correos al mes.
 *
 * Se usa su API por HTTPS porque Render bloquea los puertos SMTP (25, 465, 587) en el plan gratuito.
 * La plantilla de EmailJS recibe: to_email, to_name, asunto, mensaje y codigo
 * (ver docs/correo.md para configurarla).
 *
 * Sin las cuatro variables EMAILJS_* (por ejemplo, en local) el correo no se envía: se escribe en el log.
 */
@Slf4j
@Service
public class CorreoService {

    private static final String URL_EMAILJS = "https://api.emailjs.com/api/v1.0/email/send";

    private final String servicio;
    private final String plantilla;
    private final String clavePublica;
    private final String clavePrivada;
    private final RestClient http = RestClient.create();

    public CorreoService(
            @Value("${app.correo.emailjs.servicio:}") String servicio,
            @Value("${app.correo.emailjs.plantilla:}") String plantilla,
            @Value("${app.correo.emailjs.clave-publica:}") String clavePublica,
            @Value("${app.correo.emailjs.clave-privada:}") String clavePrivada
    ) {
        this.servicio = limpio(servicio);
        this.plantilla = limpio(plantilla);
        this.clavePublica = limpio(clavePublica);
        this.clavePrivada = limpio(clavePrivada);
        if (!configurado()) {
            log.warn("Sin EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY y EMAILJS_PRIVATE_KEY: "
                    + "los correos no se envían, se escriben en el log.");
        }
    }

    public boolean configurado() {
        return !servicio.isEmpty() && !plantilla.isEmpty() && !clavePublica.isEmpty() && !clavePrivada.isEmpty();
    }

    /**
     * @param codigo código de verificación que la plantilla muestra destacado (puede ser vacío)
     */
    public void enviar(String destinatario, String nombre, String asunto, String mensaje, String codigo) {
        if (!configurado()) {
            log.warn("[Correo no enviado] Para: {} | Asunto: {} | {}", destinatario, asunto, mensaje);
            return;
        }
        Map<String, String> parametros = new HashMap<>();
        parametros.put("to_email", destinatario);
        parametros.put("to_name", nombre);
        parametros.put("asunto", asunto);
        parametros.put("mensaje", mensaje);
        parametros.put("codigo", codigo == null ? "" : codigo);
        try {
            http.post()
                    .uri(URL_EMAILJS)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "service_id", servicio,
                            "template_id", plantilla,
                            "user_id", clavePublica,
                            "accessToken", clavePrivada,
                            "template_params", parametros
                    ))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException e) {
            log.error("No se pudo enviar el correo a {}: {}", destinatario, e.getMessage());
            throw new ReglaNegocioException("No se pudo enviar el correo. Inténtalo de nuevo en unos minutos.");
        }
    }

    private static String limpio(String valor) {
        return valor == null ? "" : valor.trim();
    }
}
