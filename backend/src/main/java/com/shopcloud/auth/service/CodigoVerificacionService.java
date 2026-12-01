package com.shopcloud.auth.service;

import com.shopcloud.exception.ReglaNegocioException;
import com.shopcloud.util.CorreoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Códigos de 6 dígitos enviados al correo del propietario, para iniciar sesión o para confirmar
 * el correo al crear la cuenta.
 *
 * Cada envío crea un "desafío" (id aleatorio) que guarda el código y los datos que se liberan al
 * confirmarlo: el id del usuario (login) o la cuenta pendiente de crear (registro). Los desafíos
 * viven en memoria: con una sola instancia del backend basta, y si se reinicia solo hay que volver
 * a empezar.
 */
@Service
@RequiredArgsConstructor
public class CodigoVerificacionService {

    public enum Motivo {
        LOGIN("iniciar sesión en ShopCloud"),
        REGISTRO("confirmar tu correo y crear tu cuenta de ShopCloud");

        private final String accion;

        Motivo(String accion) {
            this.accion = accion;
        }
    }

    static final Duration VIGENCIA = Duration.ofMinutes(10);
    static final Duration ESPERA_REENVIO = Duration.ofSeconds(30);
    static final int INTENTOS_MAXIMOS = 5;

    private static final SecureRandom ALEATORIO = new SecureRandom();

    private final CorreoService correoService;
    private final Clock reloj = Clock.systemUTC();
    private final Map<String, Desafio> desafios = new ConcurrentHashMap<>();

    private static final class Desafio {
        final Motivo motivo;
        final String correo;
        final String nombre;
        final Object datos;
        String codigo;
        Instant expira;
        Instant enviadoEn;
        int intentos;

        Desafio(Motivo motivo, String correo, String nombre, Object datos) {
            this.motivo = motivo;
            this.correo = correo;
            this.nombre = nombre;
            this.datos = datos;
        }
    }

    /**
     * Crea el desafío, envía el código y devuelve el id que el cliente debe presentar con él.
     * @param datos lo que {@link #verificar} devolverá con el código correcto
     */
    public String iniciar(Motivo motivo, String correo, String nombre, Object datos) {
        limpiarVencidos();
        Desafio desafio = new Desafio(motivo, correo, nombre, datos);
        enviarNuevoCodigo(desafio);
        String id = UUID.randomUUID().toString();
        desafios.put(id, desafio);
        return id;
    }

    public void reenviar(String desafioId) {
        Desafio desafio = vigente(desafioId, null);
        if (desafio.enviadoEn.plus(ESPERA_REENVIO).isAfter(reloj.instant())) {
            throw new ReglaNegocioException("Espera unos segundos antes de pedir otro código");
        }
        enviarNuevoCodigo(desafio);
    }

    /** Con el código correcto devuelve los datos guardados y el desafío se consume. */
    @SuppressWarnings("unchecked")
    public <T> T verificar(String desafioId, Motivo motivo, String codigo) {
        Desafio desafio = vigente(desafioId, motivo);
        String limpio = codigo == null ? "" : codigo.replaceAll("\\s", "");
        boolean correcto = MessageDigest.isEqual(
                desafio.codigo.getBytes(StandardCharsets.UTF_8),
                limpio.getBytes(StandardCharsets.UTF_8)
        );
        if (correcto) {
            desafios.remove(desafioId);
            return (T) desafio.datos;
        }
        desafio.intentos++;
        if (desafio.intentos >= INTENTOS_MAXIMOS) {
            desafios.remove(desafioId);
            throw new ReglaNegocioException(
                    "Demasiados intentos. Vuelve a empezar para recibir un nuevo código", "CODIGO_BLOQUEADO");
        }
        int restantes = INTENTOS_MAXIMOS - desafio.intentos;
        throw new ReglaNegocioException("Código incorrecto. Te quedan " + restantes
                + (restantes == 1 ? " intento" : " intentos"), "CODIGO_INCORRECTO");
    }

    /** "j***@gmail.com": para mostrar a dónde se envió el código sin revelar el correo completo. */
    public static String enmascarar(String correo) {
        int arroba = correo.indexOf('@');
        if (arroba <= 1) {
            return "***" + correo.substring(Math.max(arroba, 0));
        }
        return correo.charAt(0) + "***" + correo.substring(arroba);
    }

    private Desafio vigente(String desafioId, Motivo motivo) {
        Desafio desafio = desafioId == null ? null : desafios.get(desafioId);
        boolean valido = desafio != null
                && !desafio.expira.isBefore(reloj.instant())
                && (motivo == null || desafio.motivo == motivo);
        if (!valido) {
            if (desafio != null && desafio.expira.isBefore(reloj.instant())) {
                desafios.remove(desafioId);
            }
            throw new ReglaNegocioException(
                    "El código venció. Vuelve a empezar para recibir uno nuevo", "CODIGO_VENCIDO");
        }
        return desafio;
    }

    private void enviarNuevoCodigo(Desafio desafio) {
        String codigo = String.format("%06d", ALEATORIO.nextInt(1_000_000));
        String mensaje = "Hola " + desafio.nombre + ", tu código para " + desafio.motivo.accion + " es "
                + codigo + ". Vence en " + VIGENCIA.toMinutes() + " minutos. "
                + "Si no fuiste tú, ignora este correo.";
        correoService.enviar(desafio.correo, desafio.nombre, "Tu código de ShopCloud: " + codigo, mensaje, codigo);
        Instant ahora = reloj.instant();
        desafio.codigo = codigo;
        desafio.expira = ahora.plus(VIGENCIA);
        desafio.enviadoEn = ahora;
        desafio.intentos = 0;
    }

    private void limpiarVencidos() {
        Instant ahora = reloj.instant();
        desafios.values().removeIf(d -> d.expira.isBefore(ahora));
    }
}
