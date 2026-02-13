package com.reverseauction.reverse_auction_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewResponseDTO {
    private Long id;
    private Long requestId;
    private String requestTitle;
    private Long reviewerId;
    private String reviewerName;
    private Long revieweeId;
    private String revieweeName;
    private Integer rating;
    private String reviewText;
    private Integer communicationRating;
    private Integer qualityRating;
    private Integer professionalismRating;
    private LocalDateTime createdAt;
}