package com.reverseauction.reverse_auction_service.dto;

import com.reverseauction.reverse_auction_service.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String email;
    private String fullName;
    private User.UserRole role;
    private Long userId;
}