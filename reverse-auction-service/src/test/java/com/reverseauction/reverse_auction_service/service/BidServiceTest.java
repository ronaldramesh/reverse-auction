package com.reverseauction.reverse_auction_service.service;

import com.reverseauction.reverse_auction_service.dto.BidResponseDTO;
import com.reverseauction.reverse_auction_service.dto.CreateBidDTO;
import com.reverseauction.reverse_auction_service.entity.*;
import com.reverseauction.reverse_auction_service.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BidServiceTest {

    @Mock
    private BidRepository bidRepository;
    @Mock
    private ServiceRequestRepository requestRepository;
    @Mock
    private EmailService emailService;
    @Mock
    private NotificationService notificationService;
    @Mock
    private ServiceProviderRepository providerRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private SecurityContext securityContext;
    @Mock
    private Authentication authentication;

    @InjectMocks
    private BidService bidService;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.setContext(securityContext);
    }

    @Test
    void submitBid_Success() {
        // Arrange
        String email = "provider@test.com";
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getName()).thenReturn(email);

        User user = new User();
        user.setId(1L);
        user.setEmail(email);
        user.setRole(User.UserRole.PROVIDER);
        user.setFullName("Provider Name");

        when(userRepository.findByEmail(email)).thenReturn(Optional.of(user));

        ServiceProvider provider = new ServiceProvider();
        provider.setId(1L);
        provider.setUser(user);
        when(providerRepository.findByUserId(1L)).thenReturn(Optional.of(provider));

        ServiceRequest request = new ServiceRequest();
        request.setId(1L);
        request.setStatus(ServiceRequest.RequestStatus.OPEN);
        request.setTitle("Test Request");
        User client = new User();
        client.setId(2L);
        client.setEmail("client@test.com");
        client.setFullName("Client Name");
        request.setClient(client);

        when(requestRepository.findById(1L)).thenReturn(Optional.of(request));
        when(bidRepository.findByRequestIdAndProviderId(1L, 1L)).thenReturn(Optional.empty());

        Bid savedBid = new Bid();
        savedBid.setId(1L);
        savedBid.setRequest(request);
        savedBid.setProvider(provider);
        savedBid.setBidAmount(new BigDecimal("100.00"));
        savedBid.setStatus(Bid.BidStatus.PENDING);

        when(bidRepository.save(any(Bid.class))).thenReturn(savedBid);

        CreateBidDTO dto = new CreateBidDTO();
        dto.setRequestId(1L);
        dto.setBidAmount(new BigDecimal("100.00"));
        dto.setProposedTimelineDays(5);
        dto.setCoverLetter("Cover letter");

        // Act
        BidResponseDTO result = bidService.submitBid(dto);

        // Assert
        assertNotNull(result);
        verify(notificationService).createNotification(
                any(User.class),
                eq("NEW_BID"),
                anyString(),
                anyString(),
                eq(1L),
                eq("BID"));
    }
}