package com.pulso.config;

import java.io.IOException;
import java.util.List;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

/**
 * Sirve el frontend (React compilado, en classpath:/static) desde el mismo servidor del backend.
 * Así, en producción, la web y la API comparten UN solo origen: no hay CORS y la cookie del refresh
 * token (SameSite=Strict) funciona igual que en desarrollo.
 *
 * React Router usa rutas como /app/ventas que no son archivos: cualquier ruta que no sea un archivo
 * existente ni de la API devuelve index.html y React decide qué pantalla mostrar.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private static final List<String> PREFIJOS_DEL_BACKEND =
            List.of("api/", "v3/", "swagger-ui", "actuator/");

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registro) {
        registro.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String ruta, Resource ubicacion) throws IOException {
                        Resource solicitado = ubicacion.createRelative(ruta);
                        if (solicitado.exists() && solicitado.isReadable()) {
                            return solicitado;
                        }
                        boolean esDelBackend = PREFIJOS_DEL_BACKEND.stream().anyMatch(ruta::startsWith);
                        return esDelBackend ? null : new ClassPathResource("static/index.html");
                    }
                });
    }
}
