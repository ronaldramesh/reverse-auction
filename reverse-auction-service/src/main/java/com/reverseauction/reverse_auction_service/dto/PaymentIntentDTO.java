package com.reverseauction.reverse_auction_service.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PaymentIntentDTO {

    private String clientSecret;
    private String paymentIntentId;
    private long amount;
    private String currency;
}
