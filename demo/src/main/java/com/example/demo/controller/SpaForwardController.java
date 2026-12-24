package com.example.demo.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * SpaForwardController
 * Forwards SPA page routes to their corresponding Next.js static exported HTML files,
 * eliminating 500 / 404 errors on direct navigation (e.g. /dashboard, /pos, /login).
 */
@Controller
public class SpaForwardController {

    private static final String SPA_ROUTES =
            "{page:dashboard|admin|pos|login|staff|customer|shop|privacy|terms|app|driver|track}";

    @GetMapping("/favicon.ico")
    public String forwardFavicon() {
        return "forward:/favicon.svg";
    }

    @GetMapping({"/" + SPA_ROUTES, "/" + SPA_ROUTES + "/"})
    public String forwardSpaPage(@PathVariable String page) {
        return "forward:/" + page + "/index.html";
    }
}
