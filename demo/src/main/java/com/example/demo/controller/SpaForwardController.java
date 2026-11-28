package com.example.demo.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * SpaForwardController
 * Forwards SPA page routes to their corresponding Next.js static exported HTML files,
 * eliminating 500 / 404 errors on direct navigation (e.g. /dashboard, /pos, /login).
 */
@Controller
public class SpaForwardController {

    @GetMapping({"/dashboard", "/dashboard/"})
    public String forwardDashboard() {
        return "forward:/dashboard/index.html";
    }

    @GetMapping({"/admin", "/admin/"})
    public String forwardAdmin() {
        return "forward:/admin/index.html";
    }

    @GetMapping({"/pos", "/pos/"})
    public String forwardPos() {
        return "forward:/pos/index.html";
    }

    @GetMapping({"/login", "/login/"})
    public String forwardLogin() {
        return "forward:/login/index.html";
    }

    @GetMapping({"/staff", "/staff/"})
    public String forwardStaff() {
        return "forward:/staff/index.html";
    }

    @GetMapping({"/customer", "/customer/"})
    public String forwardCustomer() {
        return "forward:/customer/index.html";
    }

    @GetMapping({"/shop", "/shop/"})
    public String forwardShop() {
        return "forward:/shop/index.html";
    }

    @GetMapping({"/privacy", "/privacy/"})
    public String forwardPrivacy() {
        return "forward:/privacy/index.html";
    }

    @GetMapping({"/terms", "/terms/"})
    public String forwardTerms() {
        return "forward:/terms/index.html";
    }

    @GetMapping({"/app", "/app/"})
    public String forwardApp() {
        return "forward:/app/index.html";
    }
}
