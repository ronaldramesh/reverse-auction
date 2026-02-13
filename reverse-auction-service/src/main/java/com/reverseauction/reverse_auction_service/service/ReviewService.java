package com.reverseauction.reverse_auction_service.service;

import com.reverseauction.reverse_auction_service.dto.CreateReviewDTO;
import com.reverseauction.reverse_auction_service.dto.ReviewResponseDTO;
import com.reverseauction.reverse_auction_service.entity.Review;
import com.reverseauction.reverse_auction_service.entity.ServiceProvider;
import com.reverseauction.reverse_auction_service.entity.ServiceRequest;
import com.reverseauction.reverse_auction_service.entity.User;
import com.reverseauction.reverse_auction_service.repository.ReviewRepository;
import com.reverseauction.reverse_auction_service.repository.ServiceProviderRepository;
import com.reverseauction.reverse_auction_service.repository.ServiceRequestRepository;
import com.reverseauction.reverse_auction_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ServiceRequestRepository requestRepository;
    private final ServiceProviderRepository providerRepository;

    @Transactional
    public ReviewResponseDTO submitReview(CreateReviewDTO dto) {
        // Get current user (reviewer)
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User reviewer = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Get reviewee
        User reviewee = userRepository.findById(dto.getRevieweeId())
                .orElseThrow(() -> new RuntimeException("Reviewee not found"));

        // Get service request
        ServiceRequest request = requestRepository.findById(dto.getRequestId())
                .orElseThrow(() -> new RuntimeException("Service request not found"));

        // Verify request is completed
        if (request.getStatus() != ServiceRequest.RequestStatus.COMPLETED) {
            throw new RuntimeException("Can only review completed projects");
        }

        // Verify reviewer is part of this project
        boolean isClient = request.getClient().getId().equals(reviewer.getId());
        boolean hasAcceptedBid = request.getBids().stream()
                .anyMatch(bid -> bid
                        .getStatus() == com.reverseauction.reverse_auction_service.entity.Bid.BidStatus.ACCEPTED &&
                        bid.getProvider().getUser().getId().equals(reviewer.getId()));

        if (!isClient && !hasAcceptedBid) {
            throw new RuntimeException("You can only review projects you're involved in");
        }

        // Check if already reviewed
        if (reviewRepository.findByRequestIdAndReviewerId(request.getId(), reviewer.getId()).isPresent()) {
            throw new RuntimeException("You have already reviewed this project");
        }

        // Create review
        Review review = new Review();
        review.setRequest(request);
        review.setReviewer(reviewer);
        review.setReviewee(reviewee);
        review.setRating(dto.getRating());
        review.setReviewText(dto.getReviewText());
        review.setCommunicationRating(dto.getCommunicationRating());
        review.setQualityRating(dto.getQualityRating());
        review.setProfessionalismRating(dto.getProfessionalismRating());
        review.setIsVisible(true);

        Review savedReview = reviewRepository.save(review);

        // Update reviewee's rating if they're a provider
        if (reviewee.getRole() == User.UserRole.PROVIDER) {
            updateProviderRating(reviewee.getId());
        }

        return convertToDTO(savedReview);
    }

    public List<ReviewResponseDTO> getReviewsByUser(Long userId) {
        return reviewRepository.findByRevieweeIdAndIsVisibleTrue(userId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private void updateProviderRating(Long userId) {
        ServiceProvider provider = providerRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Provider not found"));

        Double avgRating = reviewRepository.getAverageRatingByUserId(userId);
        Long reviewCount = reviewRepository.countByRevieweeIdAndIsVisibleTrue(userId);

        if (avgRating != null) {
            provider.setRatingAverage(BigDecimal.valueOf(avgRating).setScale(2, RoundingMode.HALF_UP));
            provider.setTotalReviews(reviewCount.intValue());
            providerRepository.save(provider);
        }
    }

    private ReviewResponseDTO convertToDTO(Review review) {
        return ReviewResponseDTO.builder()
                .id(review.getId())
                .requestId(review.getRequest().getId())
                .requestTitle(review.getRequest().getTitle())
                .reviewerId(review.getReviewer().getId())
                .reviewerName(review.getReviewer().getFullName())
                .revieweeId(review.getReviewee().getId())
                .revieweeName(review.getReviewee().getFullName())
                .rating(review.getRating())
                .reviewText(review.getReviewText())
                .communicationRating(review.getCommunicationRating())
                .qualityRating(review.getQualityRating())
                .professionalismRating(review.getProfessionalismRating())
                .createdAt(review.getCreatedAt())
                .build();
    }
}