package com.example.demo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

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
        registry.addViewController("/dashboard").setViewName("forward:/dashboard/index.html");
        registry.addViewController("/dashboard/").setViewName("forward:/dashboard/index.html");
        registry.addViewController("/admin").setViewName("forward:/admin/index.html");
        registry.addViewController("/admin/").setViewName("forward:/admin/index.html");
        registry.addViewController("/pos").setViewName("forward:/pos/index.html");
        registry.addViewController("/pos/").setViewName("forward:/pos/index.html");
        registry.addViewController("/login").setViewName("forward:/login/index.html");
        registry.addViewController("/login/").setViewName("forward:/login/index.html");
        registry.addViewController("/staff").setViewName("forward:/staff/index.html");
        registry.addViewController("/staff/").setViewName("forward:/staff/index.html");
        registry.addViewController("/customer").setViewName("forward:/customer/index.html");
        registry.addViewController("/customer/").setViewName("forward:/customer/index.html");
        registry.addViewController("/shop").setViewName("forward:/shop/index.html");
        registry.addViewController("/shop/").setViewName("forward:/shop/index.html");
        registry.addViewController("/privacy").setViewName("forward:/privacy/index.html");
        registry.addViewController("/terms").setViewName("forward:/terms/index.html");
        registry.addViewController("/app").setViewName("forward:/app/index.html");
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        Path uploadPath = Paths.get("uploads").toAbsolutePath().normalize();
        String uploadLocation = uploadPath.toUri().toString();
        if (!uploadLocation.endsWith("/")) {
            uploadLocation += "/";
        }
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(uploadLocation, "file:uploads/");
    }
}
