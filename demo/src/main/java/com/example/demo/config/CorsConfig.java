package com.example.demo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

/**
 * Web MVC configuration for CORS, static SPA route forwarding, and uploaded media serving.
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private static final String UPLOADS_DIR = "uploads";
    private static final List<String> SPA_ROUTES = List.of(
        "/dashboard",
        "/admin",
        "/pos",
        "/login",
        "/staff",
        "/customer",
        "/shop",
        "/privacy",
        "/terms",
        "/app"
    );

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
            .allowedOriginPatterns("*")
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true);
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        for (String route : SPA_ROUTES) {
            String targetView = "forward:" + route + "/index.html";
            registry.addViewController(route).setViewName(targetView);
            registry.addViewController(route + "/").setViewName(targetView);
        }
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path uploadPath = Paths.get(UPLOADS_DIR).toAbsolutePath().normalize();
        String uploadLocation = uploadPath.toUri().toString();
        if (!uploadLocation.endsWith("/")) {
            uploadLocation += "/";
        }
        registry.addResourceHandler("/uploads/**")
            .addResourceLocations(uploadLocation, "file:" + UPLOADS_DIR + "/");
    }
}
