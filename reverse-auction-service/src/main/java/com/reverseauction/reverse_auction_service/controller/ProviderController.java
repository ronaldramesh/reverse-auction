package com.reverseauction.reverse_auction_service.controller;

import com.reverseauction.reverse_auction_service.entity.ServiceProvider;
import com.reverseauction.reverse_auction_service.entity.User;
import com.reverseauction.reverse_auction_service.repository.ServiceProviderRepository;
import com.reverseauction.reverse_auction_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/providers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProviderController {

    private final ServiceProviderRepository providerRepository;
    private final UserRepository userRepository;

    @GetMapping("/my-profile")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<ServiceProvider> getMyProfile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        ServiceProvider provider = providerRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    ServiceProvider newProvider = new ServiceProvider();
                    newProvider.setUser(user);
                    return providerRepository.save(newProvider);
                });

        return ResponseEntity.ok(provider);
    }

    @PutMapping("/my-profile")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<ServiceProvider> updateProfile(@RequestBody ServiceProvider updatedProvider) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        ServiceProvider provider = providerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Provider profile not found"));

        provider.setBio(updatedProvider.getBio());
        provider.setHourlyRate(updatedProvider.getHourlyRate());
        provider.setExperienceYears(updatedProvider.getExperienceYears());
        provider.setPortfolioUrl(updatedProvider.getPortfolioUrl());

        return ResponseEntity.ok(providerRepository.save(provider));
    }
}