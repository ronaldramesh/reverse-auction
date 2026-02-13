package com.reverseauction.reverse_auction_service.controller;

import com.reverseauction.reverse_auction_service.dto.CreateReviewDTO;
import com.reverseauction.reverse_auction_service.dto.ReviewResponseDTO;
import com.reverseauction.reverse_auction_service.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ReviewResponseDTO> submitReview(@Valid @RequestBody CreateReviewDTO dto) {
        ReviewResponseDTO response = reviewService.submitReview(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ReviewResponseDTO>> getUserReviews(@PathVariable Long userId) {
        List<ReviewResponseDTO> reviews = reviewService.getReviewsByUser(userId);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/provider/{providerId}")
    public ResponseEntity<List<ReviewResponseDTO>> getProviderReviews(@PathVariable Long providerId) {
        List<ReviewResponseDTO> reviews = reviewService.getReviewsByUser(providerId);
        return ResponseEntity.ok(reviews);
    }
}