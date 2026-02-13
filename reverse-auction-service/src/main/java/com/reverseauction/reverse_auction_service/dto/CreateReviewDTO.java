package com.reverseauction.reverse_auction_service.dto;


import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateReviewDTO {
    
    @NotNull(message = "Request ID is required")
    private Long requestId;
    
    @NotNull(message = "Reviewee ID is required")
    private Long revieweeId;
    
    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1")
    @Max(value = 5, message = "Rating must be at most 5")
    private Integer rating;
    
    private String reviewText;
    
    @Min(1) @Max(5)
    private Integer communicationRating;
    
    @Min(1) @Max(5)
    private Integer qualityRating;
    
    @Min(1) @Max(5)
    private Integer professionalismRating;
}