package com.noir.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import jakarta.servlet.http.HttpServletRequest;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;

@Component
public class JwtUtil {

    private final SecretKey clave;
    private final JwtParser parser;
    private final Duration duracion;

    public JwtUtil(@Value("${noir.jwt.secret}") String secreto,
            @Value("${noir.jwt.expiration-minutes}") long minutos) throws NoSuchAlgorithmException {
        if (secreto.isBlank() || minutos <= 0) {
            throw new IllegalArgumentException("JWT requiere un secreto y una duración positiva");
        }
        byte[] bytes = MessageDigest.getInstance("SHA-256").digest(secreto.getBytes(StandardCharsets.UTF_8));
        this.clave = Keys.hmacShaKeyFor(bytes);
        this.parser = Jwts.parser().verifyWith(clave).build();
        this.duracion = Duration.ofMinutes(minutos);
    }

    public String generarToken(String correo, String rol) {
        Instant ahora = Instant.now();
        return Jwts.builder().subject(correo).claim("rol", rol).issuedAt(Date.from(ahora))
                .expiration(Date.from(ahora.plus(duracion))).signWith(clave, Jwts.SIG.HS256).compact();
    }

    public String resolverToken(HttpServletRequest request) {
        String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (authorization != null && authorization.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return authorization.substring(7).trim();
        }
        return null;
    }

    public Claims obtenerClaims(String token) {
        return parser.parseSignedClaims(token).getPayload();
    }

    public boolean esTokenValido(Claims claims) {
        return claims.getExpiration() != null && obtenerCorreo(claims) != null && !obtenerCorreo(claims).isBlank();
    }

    public String obtenerCorreo(Claims claims) {
        return claims.getSubject();
    }

    public String obtenerRol(Claims claims) {
        return claims.get("rol", String.class);
    }
}
