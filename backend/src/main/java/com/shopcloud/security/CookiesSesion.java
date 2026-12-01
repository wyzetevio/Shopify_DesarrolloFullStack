package com.shopcloud.security;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Arrays;
import java.util.Optional;
import java.util.function.UnaryOperator;
import java.util.regex.Pattern;

/**
 * La sesión viaja en cookies HttpOnly: el navegador las envía solo y JavaScript no puede leerlas,
 * así que el token no queda en localStorage ni al alcance de un script inyectado.
 *
 * - Propietario: una cookie, {@value #PROPIETARIO}.
 * - Cliente: una por tienda, "sc_cliente_{slug}", porque se puede tener sesión en varias tiendas a la vez.
 *   El frontend indica la tienda en la cabecera {@value #CABECERA_TIENDA} para elegir cuál usar.
 *
 * SameSite=Lax evita que otros sitios hagan peticiones que modifiquen datos con estas cookies (CSRF).
 * Para que sean cookies "propias", el frontend llama a la API en su mismo dominio (proxy de Vercel / Vite).
 */
@Component
public class CookiesSesion {

    public static final String PROPIETARIO = "sc_propietario";
    public static final String PREFIJO_CLIENTE = "sc_cliente_";
    public static final String CABECERA_TIENDA = "X-Tienda";
    private static final Pattern SLUG = Pattern.compile("^[a-z0-9-]{1,100}$");

    private final boolean seguras;
    private final Duration duracion;
    private final boolean tokenEnRespuesta;

    public CookiesSesion(
            @Value("${app.cookies.seguras:true}") boolean seguras,
            @Value("${jwt.expiration}") long expiracionMs,
            @Value("${app.auth.token-en-respuesta:false}") boolean tokenEnRespuesta
    ) {
        this.seguras = seguras;
        this.duracion = Duration.ofMillis(expiracionMs);
        this.tokenEnRespuesta = tokenEnRespuesta;
    }

    /** Nombre de la cookie del cliente de una tienda, o vacío si el slug no es válido. */
    public static Optional<String> nombreCliente(String slug) {
        return slug != null && SLUG.matcher(slug).matches()
                ? Optional.of(PREFIJO_CLIENTE + slug)
                : Optional.empty();
    }

    public String crear(String nombre, String token) {
        return base(nombre, token).maxAge(duracion).build().toString();
    }

    public String borrar(String nombre) {
        return base(nombre, "").maxAge(0).build().toString();
    }

    /**
     * Respuesta de un login o registro. Si hay token, va en la cookie {@code nombre} y se quita del cuerpo
     * (salvo con app.auth.token-en-respuesta=true, que usan las pruebas y Swagger).
     */
    public <T> ResponseEntity<T> responder(
            HttpStatus estado, T cuerpo, String token, String nombre, UnaryOperator<T> sinToken) {
        if (token == null) {
            return ResponseEntity.status(estado).body(cuerpo);
        }
        return ResponseEntity.status(estado)
                .header(HttpHeaders.SET_COOKIE, crear(nombre, token))
                .body(tokenEnRespuesta ? cuerpo : sinToken.apply(cuerpo));
    }

    /** Respuesta 204 que borra la cookie indicada. */
    public ResponseEntity<Void> cerrarSesion(String nombre) {
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, borrar(nombre)).build();
    }

    /** Token de la petición: la cookie del cliente si llega la cabecera X-Tienda; si no, la del propietario. */
    public static Optional<String> tokenDe(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return Optional.empty();
        }
        String tienda = request.getHeader(CABECERA_TIENDA);
        Optional<String> nombre = tienda == null ? Optional.of(PROPIETARIO) : nombreCliente(tienda);
        return nombre.flatMap(n -> Arrays.stream(cookies)
                .filter(c -> n.equals(c.getName()))
                .map(Cookie::getValue)
                .filter(v -> !v.isBlank())
                .findFirst());
    }

    private ResponseCookie.ResponseCookieBuilder base(String nombre, String valor) {
        return ResponseCookie.from(nombre, valor)
                .httpOnly(true)
                .secure(seguras)
                .sameSite("Lax")
                .path("/api");
    }
}
