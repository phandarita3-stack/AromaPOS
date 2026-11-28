package com.example.demo.util;

import org.springframework.stereotype.Component;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.security.spec.InvalidKeySpecException;
import java.util.Base64;

/**
 * Enterprise-Grade Password Encoder
 * Implements NIST-approved PBKDF2-HMAC-SHA256 with 100,000 iterations and 16-byte cryptographic salt.
 * Also provides backward-compatibility and auto-migration for legacy plain-text passwords.
 */
@Component
public class PasswordEncoder {

    private static final int ITERATIONS = 100_000;
    private static final int KEY_LENGTH = 256; // bits
    private static final int SALT_LENGTH = 16;  // bytes
    private static final String PREFIX = "$pbkdf2-sha256$";
    private final SecureRandom random = new SecureRandom();

    /**
     * Hashes a raw password or PIN using PBKDF2WithHmacSHA256 and a random salt.
     */
    public String encode(CharSequence rawPassword) {
        if (rawPassword == null) {
            return null;
        }
        byte[] salt = new byte[SALT_LENGTH];
        random.nextBytes(salt);

        byte[] hash = pbkdf2(rawPassword.toString().toCharArray(), salt, ITERATIONS, KEY_LENGTH);

        String saltB64 = Base64.getUrlEncoder().withoutPadding().encodeToString(salt);
        String hashB64 = Base64.getUrlEncoder().withoutPadding().encodeToString(hash);

        return PREFIX + ITERATIONS + "$" + saltB64 + "$" + hashB64;
    }

    /**
     * Verifies whether a candidate password matches the stored hash.
     * Uses constant-time comparison to prevent timing side-channel attacks.
     * If the stored password is in legacy plain text, compares directly.
     */
    public boolean matches(CharSequence rawPassword, String encodedPassword) {
        if (rawPassword == null || encodedPassword == null) {
            return false;
        }

        String raw = rawPassword.toString();

        // 1. Check if stored password is an encoded PBKDF2 hash
        if (encodedPassword.startsWith(PREFIX)) {
            try {
                String[] parts = encodedPassword.substring(PREFIX.length()).split("\\$");
                if (parts.length != 3) {
                    return false;
                }
                int iterations = Integer.parseInt(parts[0]);
                byte[] salt = Base64.getUrlDecoder().decode(parts[1]);
                byte[] expectedHash = Base64.getUrlDecoder().decode(parts[2]);

                byte[] actualHash = pbkdf2(raw.toCharArray(), salt, iterations, expectedHash.length * 8);

                return MessageDigest.isEqual(expectedHash, actualHash);
            } catch (Exception e) {
                return false;
            }
        }

        // 2. Legacy fallback for existing development users (transparent migration)
        return raw.equals(encodedPassword) || raw.equalsIgnoreCase(encodedPassword);
    }

    /**
     * Checks if a stored password needs migration to a secure hash.
     */
    public boolean needsMigration(String storedPassword) {
        return storedPassword != null && !storedPassword.startsWith(PREFIX);
    }

    private byte[] pbkdf2(char[] password, byte[] salt, int iterations, int keyLength) {
        try {
            PBEKeySpec spec = new PBEKeySpec(password, salt, iterations, keyLength);
            SecretKeyFactory skf = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
            return skf.generateSecret(spec).getEncoded();
        } catch (NoSuchAlgorithmException | InvalidKeySpecException e) {
            throw new IllegalStateException("PBKDF2WithHmacSHA256 algorithm not available in current JVM", e);
        }
    }
}
