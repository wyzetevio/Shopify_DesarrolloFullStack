package com.shopcloud.auth.service;

import com.shopcloud.auth.service.CodigoVerificacionService.Motivo;
import com.shopcloud.exception.ReglaNegocioException;
import com.shopcloud.util.CorreoService;
import org.junit.jupiter.api.Test;

import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CodigoVerificacionServiceTest {

    /** Guarda el último código en lugar de enviar el correo. */
    private final AtomicReference<String> ultimoCodigo = new AtomicReference<>();
    private final CorreoService correo = new CorreoService("", "", "", "") {
        @Override
        public void enviar(String destinatario, String nombre, String asunto, String mensaje, String codigo) {
            ultimoCodigo.set(codigo);
        }
    };
    private final CodigoVerificacionService servicio = new CodigoVerificacionService(correo);

    private String iniciarLogin() {
        return servicio.iniciar(Motivo.LOGIN, "ana@correo.pe", "Ana", 7L);
    }

    @Test
    void conElCodigoCorrectoDevuelveLosDatosYSoloUnaVez() {
        String desafio = iniciarLogin();
        String codigo = ultimoCodigo.get();
        assertThat(codigo).matches("\\d{6}");

        Long usuarioId = servicio.verificar(desafio, Motivo.LOGIN, codigo);
        assertThat(usuarioId).isEqualTo(7L);
        assertThatThrownBy(() -> servicio.verificar(desafio, Motivo.LOGIN, codigo))
                .hasFieldOrPropertyWithValue("codigo", "CODIGO_VENCIDO");
    }

    @Test
    void unCodigoDeLoginNoSirveParaElRegistro() {
        String desafio = iniciarLogin();
        assertThatThrownBy(() -> servicio.verificar(desafio, Motivo.REGISTRO, ultimoCodigo.get()))
                .hasFieldOrPropertyWithValue("codigo", "CODIGO_VENCIDO");
    }

    @Test
    void trasCincoIntentosFallidosElDesafioSeBloquea() {
        String desafio = iniciarLogin();
        String correcto = ultimoCodigo.get();
        String incorrecto = correcto.equals("000000") ? "111111" : "000000";

        for (int i = 1; i < CodigoVerificacionService.INTENTOS_MAXIMOS; i++) {
            assertThatThrownBy(() -> servicio.verificar(desafio, Motivo.LOGIN, incorrecto))
                    .hasFieldOrPropertyWithValue("codigo", "CODIGO_INCORRECTO");
        }
        assertThatThrownBy(() -> servicio.verificar(desafio, Motivo.LOGIN, incorrecto))
                .hasFieldOrPropertyWithValue("codigo", "CODIGO_BLOQUEADO");
        assertThatThrownBy(() -> servicio.verificar(desafio, Motivo.LOGIN, correcto))
                .hasFieldOrPropertyWithValue("codigo", "CODIGO_VENCIDO");
    }

    @Test
    void noPermiteReenviarEnseguida() {
        String desafio = iniciarLogin();
        assertThatThrownBy(() -> servicio.reenviar(desafio)).isInstanceOf(ReglaNegocioException.class);
    }

    @Test
    void enmascaraElCorreo() {
        assertThat(CodigoVerificacionService.enmascarar("jesus@gmail.com")).isEqualTo("j***@gmail.com");
    }
}
