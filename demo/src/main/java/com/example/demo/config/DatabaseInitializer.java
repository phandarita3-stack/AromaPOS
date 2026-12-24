package com.example.demo.config;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.util.PasswordEncoder;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Configuration
public class DatabaseInitializer {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Only create default users if database is empty
            if (userRepository.count() == 0) {
                System.out.println("🚀 Initializing database with default users...");

                // Admin user with simple credentials for Railway deployment
                User admin = new User();
                admin.setId("usr-admin");
                admin.setName("Admin");
                admin.setEmail("admin@cafe.com");
                admin.setPassword(passwordEncoder.encode("77778888"));  // Password: 77778888
                admin.setPinCode(passwordEncoder.encode("77778888"));  // PIN: 77778888
                admin.setRole("ADMIN");
                admin.setHourlyRate(50.00);
                admin.setStatus("ACTIVE");
                admin.setPhone("+855 12 888 999");
                admin.setAvatar("");
                admin.setFaceEnrolled(false);
                admin.setPermissions(new ArrayList<>(List.of(
                        "canAccessPos", "canAccessKds", "canAccessDashboard", "canAccessInventory",
                        "canAccessOrders", "canAccessReports", "canPerformOverrides", "canSeeExpectedCash",
                        "canManageStaff", "canEditInventory", "canEditMenu"
                )));
                admin.setLastLoginAt(LocalDateTime.now().toString());
                admin.setLastLoginMethod("PASSWORD");

                userRepository.save(admin);
                System.out.println("✅ Admin created: admin@cafe.com / 77778888");
                System.out.println("✅ Admin PIN: 77778888");
            } else {
                System.out.println("✅ Database already has " + userRepository.count() + " users");
            }
        };
    }
}
