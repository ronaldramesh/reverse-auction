package com.reverseauction.reverse_auction_service.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class BidRequestDTO {
    private Long requestId;
    private Long providerId;
    private BigDecimal bidAmount;
    private Integer proposedTimelineDays;
    private String coverLetter;
}