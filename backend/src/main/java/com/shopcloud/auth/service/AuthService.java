package com.shopcloud.auth.service;

import com.shopcloud.auth.dto.AuthRespuestaDTO;
import com.shopcloud.auth.dto.LoginDTO;
import com.shopcloud.auth.dto.ReenviarCodigoDTO;
import com.shopcloud.auth.dto.RegistroDTO;
import com.shopcloud.auth.dto.UsuarioRespuestaDTO;
import com.shopcloud.auth.dto.VerificarCodigoDTO;
import com.shopcloud.exception.ReglaNegocioException;
import com.shopcloud.security.UsuarioPrincipal;
import com.shopcloud.security.jwt.JwtService;
import com.shopcloud.usuario.entity.Usuario;
import com.shopcloud.usuario.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Autenticación de propietarios. Los clientes se autentican por tienda. */
@Service
public class AuthService {

    private static final List<String> ROLES = List.of(UsuarioPrincipal.ROL_PROPIETARIO);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final CodigoVerificacionService codigos;
    /**
     * Código por correo al crear la cuenta y al iniciar sesión.
     * Se puede apagar con VERIFICACION_CORREO=false (lo hacen las pruebas de integración).
     */
    private final boolean verificacionPorCorreo;

    /** Cuenta que se crea recién cuando el usuario confirma el código (la contraseña ya va cifrada). */
    private record RegistroPendiente(String nombre, String correo, String contrasenaCifrada) {
    }

    public AuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            CodigoVerificacionService codigos,
            @Value("${app.auth.verificacion-correo:true}") boolean verificacionPorCorreo
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.codigos = codigos;
        this.verificacionPorCorreo = verificacionPorCorreo;
    }

    /**
     * Con la verificación activa no crea la cuenta todavía: envía un código al correo y responde
     * { requiereCodigo, desafioId }. La cuenta se crea en {@link #confirmarRegistro}.
     */
    @Transactional
    public AuthRespuestaDTO registrar(RegistroDTO dto) {
        String correo = dto.getCorreoElectronico().trim().toLowerCase();
        exigirCorreoLibre(correo);
        RegistroPendiente pendiente = new RegistroPendiente(
                dto.getNombre().trim(), correo, passwordEncoder.encode(dto.getContrasena()));

        if (!verificacionPorCorreo) {
            return construirRespuesta(crearUsuario(pendiente));
        }
        String desafioId = codigos.iniciar(
                CodigoVerificacionService.Motivo.REGISTRO, correo, pendiente.nombre(), pendiente);
        return pideCodigo(desafioId, correo);
    }

    @Transactional
    public AuthRespuestaDTO confirmarRegistro(VerificarCodigoDTO dto) {
        RegistroPendiente pendiente = codigos.verificar(
                dto.getDesafioId(), CodigoVerificacionService.Motivo.REGISTRO, dto.getCodigo());
        // Pudo registrarse el mismo correo mientras tanto.
        exigirCorreoLibre(pendiente.correo());
        return construirRespuesta(crearUsuario(pendiente));
    }

    public AuthRespuestaDTO login(LoginDTO dto) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        dto.getCorreoElectronico().trim().toLowerCase(),
                        dto.getContrasena()
                )
        );
        Usuario usuario = ((UsuarioPrincipal) authentication.getPrincipal()).getUsuario();
        if (!verificacionPorCorreo) {
            return construirRespuesta(usuario);
        }
        // Contraseña correcta: falta el código. Todavía no se entrega token.
        String desafioId = codigos.iniciar(CodigoVerificacionService.Motivo.LOGIN,
                usuario.getCorreoElectronico(), usuario.getNombre(), usuario.getId());
        return pideCodigo(desafioId, usuario.getCorreoElectronico());
    }

    @Transactional(readOnly = true)
    public AuthRespuestaDTO confirmarLogin(VerificarCodigoDTO dto) {
        Long usuarioId = codigos.verificar(
                dto.getDesafioId(), CodigoVerificacionService.Motivo.LOGIN, dto.getCodigo());
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .filter(u -> Boolean.TRUE.equals(u.getActivo()))
                .orElseThrow(() -> new ReglaNegocioException("La cuenta ya no está disponible"));
        return construirRespuesta(usuario);
    }

    public void reenviarCodigo(ReenviarCodigoDTO dto) {
        codigos.reenviar(dto.getDesafioId());
    }

    private void exigirCorreoLibre(String correo) {
        if (usuarioRepository.existsByCorreoElectronico(correo)) {
            throw new ReglaNegocioException("El correo electrónico ya está registrado");
        }
    }

    private Usuario crearUsuario(RegistroPendiente pendiente) {
        return usuarioRepository.save(
                Usuario.builder()
                        .nombre(pendiente.nombre())
                        .correoElectronico(pendiente.correo())
                        .contrasena(pendiente.contrasenaCifrada())
                        .activo(true)
                        .build()
        );
    }

    private static AuthRespuestaDTO pideCodigo(String desafioId, String correo) {
        return AuthRespuestaDTO.builder()
                .requiereCodigo(true)
                .desafioId(desafioId)
                .correoEnmascarado(CodigoVerificacionService.enmascarar(correo))
                .build();
    }

    @Transactional(readOnly = true)
    public UsuarioRespuestaDTO obtenerUsuarioActual(UsuarioPrincipal principal) {
        Usuario usuario = usuarioRepository.findById(principal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        return UsuarioRespuestaDTO.builder()
                .id(usuario.getId())
                .nombre(usuario.getNombre())
                .correoElectronico(usuario.getCorreoElectronico())
                .activo(usuario.getActivo())
                .roles(ROLES)
                .build();
    }

    private AuthRespuestaDTO construirRespuesta(Usuario usuario) {
        return AuthRespuestaDTO.builder()
                .token(jwtService.generarTokenUsuario(usuario.getId()))
                .tipo("Bearer")
                .usuarioId(usuario.getId())
                .nombre(usuario.getNombre())
                .correoElectronico(usuario.getCorreoElectronico())
                .roles(ROLES)
                .build();
    }
}
