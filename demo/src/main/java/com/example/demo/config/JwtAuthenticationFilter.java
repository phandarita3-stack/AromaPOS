package com.example.demo.config;

import com.example.demo.util.JwtUtil;
import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Optional;

/**
 * Intercepts incoming requests, extracts the cryptographically signed Bearer token,
 * validates its HMAC-SHA256 signature and expiration, and attaches verified identity,
 * role, and permissions directly to request attributes.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
public class JwtAuthenticationFilter implements Filter {

    public static final String ATTR_USER = "AUTH_USER";
    public static final String ATTR_USER_ID = "AUTH_USER_ID";
    public static final String ATTR_ROLE = "AUTH_ROLE";
    public static final String ATTR_PERMS = "AUTH_PERMS";
    public static final String ATTR_INVALID_TOKEN = "AUTH_INVALID_TOKEN";

    private static final String AUTHORIZATION_HEADER = "Authorization";
    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtUtil jwtUtil;

    public JwtAuthenticationFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        if (request instanceof HttpServletRequest httpRequest) {
            attachClaimsIfPresent(httpRequest);
        }
        chain.doFilter(request, response);
    }

    private void attachClaimsIfPresent(HttpServletRequest httpRequest) {
        String authHeader = httpRequest.getHeader(AUTHORIZATION_HEADER);
        if (authHeader == null
                || !authHeader.regionMatches(true, 0, BEARER_PREFIX, 0, BEARER_PREFIX.length())) {
            return;
        }

        String token = authHeader.substring(BEARER_PREFIX.length()).trim();
        Optional<JwtUtil.JwtClaims> claimsOpt = jwtUtil.validateAndParseToken(token);
        if (claimsOpt.isEmpty()) {
            httpRequest.setAttribute(ATTR_INVALID_TOKEN, true);
            return;
        }

        JwtUtil.JwtClaims claims = claimsOpt.get();
        httpRequest.setAttribute(ATTR_USER, claims);
        httpRequest.setAttribute(ATTR_USER_ID, claims.getSub());
        httpRequest.setAttribute(ATTR_ROLE, claims.getRole());
        httpRequest.setAttribute(ATTR_PERMS, claims.getPerms());
    }
}
