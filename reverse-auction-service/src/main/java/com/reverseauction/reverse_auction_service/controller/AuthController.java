package com.reverseauction.reverse_auction_service.controller;

import com.reverseauction.reverse_auction_service.dto.AuthRequest;
import com.reverseauction.reverse_auction_service.dto.AuthResponse;
import com.reverseauction.reverse_auction_service.dto.RegisterRequest;
import com.reverseauction.reverse_auction_service.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/validate")
    public ResponseEntity<String> validateToken(@RequestHeader("Authorization") String token) {
        // Token is validated by JwtAuthenticationFilter
        // If we reach here, token is valid
        return ResponseEntity.ok("Token is valid");
    }
}
