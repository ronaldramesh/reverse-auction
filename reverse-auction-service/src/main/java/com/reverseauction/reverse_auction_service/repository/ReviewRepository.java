package com.reverseauction.reverse_auction_service.repository;

import com.reverseauction.reverse_auction_service.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByRevieweeIdAndIsVisibleTrue(Long revieweeId);

    Optional<Review> findByRequestIdAndReviewerId(Long requestId, Long reviewerId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.reviewee.id = :userId AND r.isVisible = true")
    Double getAverageRatingByUserId(Long userId);

    Long countByRevieweeIdAndIsVisibleTrue(Long revieweeId);
}