package com.reverseauction.reverse_auction_service.dto;

import com.reverseauction.reverse_auction_service.entity.Bid;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BidResponseDTO {
    private Long id;
    private Long requestId;
    private String requestTitle;
    private Long providerId;
    private String providerName;
    private BigDecimal providerRating;
    private Integer providerCompletedProjects;
    private BigDecimal bidAmount;
    private Integer proposedTimelineDays;
    private String coverLetter;
    private Bid.BidStatus status;
    private LocalDateTime createdAt;
}