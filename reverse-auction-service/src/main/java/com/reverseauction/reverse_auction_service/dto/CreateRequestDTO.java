package com.reverseauction.reverse_auction_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CreateRequestDTO {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Category is required")
    private Long categoryId;

    @Positive(message = "Budget must be positive")
    private BigDecimal budgetMin;

    @Positive(message = "Budget must be positive")
    private BigDecimal budgetMax;

    private String budgetCurrency = "USD";

    private LocalDate deadline;

    private String location;

    private Boolean isRemote = true;
}