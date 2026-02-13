package com.reverseauction.reverse_auction_service.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreateBidDTO {

    @NotNull(message = "Request ID is required")
    private Long requestId;

    @NotNull(message = "Bid amount is required")
    @Positive(message = "Bid amount must be positive")
    private BigDecimal bidAmount;

    @Positive(message = "Timeline must be positive")
    private Integer proposedTimelineDays;

    private String coverLetter;
}