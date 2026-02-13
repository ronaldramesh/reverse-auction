package com.reverseauction.reverse_auction_service.dto;

import com.reverseauction.reverse_auction_service.entity.ServiceRequest;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestResponseDTO {
    private Long id;
    private String title;
    private String description;
    private Long categoryId;
    private String categoryName;
    private BigDecimal budgetMin;
    private BigDecimal budgetMax;
    private String budgetCurrency;
    private LocalDate deadline;
    private String location;
    private Boolean isRemote;
    private ServiceRequest.RequestStatus status;
    private Integer totalBids;
    private Integer viewsCount;
    private Long clientId;
    private String clientName;
    private LocalDateTime createdAt;
}