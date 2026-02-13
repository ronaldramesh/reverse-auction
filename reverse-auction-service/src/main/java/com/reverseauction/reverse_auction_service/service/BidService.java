package com.reverseauction.reverse_auction_service.service;

import com.reverseauction.reverse_auction_service.dto.BidResponseDTO;
import com.reverseauction.reverse_auction_service.dto.CreateBidDTO;
import com.reverseauction.reverse_auction_service.entity.Bid;
import com.reverseauction.reverse_auction_service.entity.ServiceProvider;
import com.reverseauction.reverse_auction_service.entity.ServiceRequest;
import com.reverseauction.reverse_auction_service.entity.User;
import com.reverseauction.reverse_auction_service.repository.BidRepository;
import com.reverseauction.reverse_auction_service.repository.ServiceProviderRepository;
import com.reverseauction.reverse_auction_service.repository.ServiceRequestRepository;
import com.reverseauction.reverse_auction_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BidService {

    private final BidRepository bidRepository;
    private final ServiceRequestRepository requestRepository;
    private final EmailService emailService;
    private final NotificationService notificationService;
    private final ServiceProviderRepository providerRepository;
    private final UserRepository userRepository;

    @Transactional
    public BidResponseDTO submitBid(CreateBidDTO dto) {
        // Get current user
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Verify user is a provider
        if (user.getRole() != User.UserRole.PROVIDER) {
            throw new RuntimeException("Only providers can submit bids");
        }

        // Get or create service provider profile
        ServiceProvider provider = providerRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    ServiceProvider newProvider = new ServiceProvider();
                    newProvider.setUser(user);
                    return providerRepository.save(newProvider);
                });

        // Get service request
        ServiceRequest request = requestRepository.findById(dto.getRequestId())
                .orElseThrow(() -> new RuntimeException("Service request not found"));

        // Validate request is open
        if (request.getStatus() != ServiceRequest.RequestStatus.OPEN) {
            throw new RuntimeException("This request is no longer accepting bids");
        }

        // Check if provider already bid on this request
        if (bidRepository.findByRequestIdAndProviderId(request.getId(), provider.getId()).isPresent()) {
            throw new RuntimeException("You have already submitted a bid for this request");
        }

        // Validate bid amount is within budget
        if (request.getBudgetMax() != null && dto.getBidAmount().compareTo(request.getBudgetMax()) > 0) {
            throw new RuntimeException("Bid amount exceeds maximum budget");
        }

        // Create bid
        Bid bid = new Bid();
        bid.setRequest(request);
        bid.setProvider(provider);
        bid.setBidAmount(dto.getBidAmount());
        bid.setProposedTimelineDays(dto.getProposedTimelineDays());
        bid.setCoverLetter(dto.getCoverLetter());
        bid.setStatus(Bid.BidStatus.PENDING);

        Bid savedBid = bidRepository.save(bid);

        // Add to submitBid method after saving bid
        notificationService.createNotification(
                request.getClient(),
                "NEW_BID",
                "New Bid Received",
                provider.getUser().getFullName() + " has placed a bid on your request: " + request.getTitle(),
                savedBid.getId(),
                "BID");

        // Update request bid count
        request.setTotalBids(request.getTotalBids() + 1);
        requestRepository.save(request);
        emailService.sendNewBidNotification(
                request.getClient().getEmail(),
                request.getClient().getFullName(),
                request.getTitle(),
                provider.getUser().getFullName(),
                dto.getBidAmount().toString());

        return convertToDTO(savedBid);
    }

    public List<BidResponseDTO> getBidsByRequestId(Long requestId) {
        return bidRepository.findByRequestIdOrderByBidAmountAsc(requestId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<BidResponseDTO> getMyBids() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return providerRepository.findByUserId(user.getId())
                .map(provider -> bidRepository.findByProviderId(provider.getId()).stream()
                        .map(this::convertToDTO)
                        .collect(Collectors.toList()))
                .orElse(Collections.emptyList());
    }

    @Transactional
    public BidResponseDTO acceptBid(Long bidId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User client = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Bid bid = bidRepository.findById(bidId)
                .orElseThrow(() -> new RuntimeException("Bid not found"));

        ServiceRequest request = bid.getRequest();

        // Verify ownership
        if (!request.getClient().getId().equals(client.getId())) {
            throw new RuntimeException("Only the client can accept bids");
        }

        // Verify request is open
        if (request.getStatus() != ServiceRequest.RequestStatus.OPEN) {
            throw new RuntimeException("Request is no longer accepting bids");
        }

        // Accept this bid
        bid.setStatus(Bid.BidStatus.ACCEPTED);
        bidRepository.save(bid);

        // Update request
        request.setAcceptedBidId(bid.getId());
        request.setStatus(ServiceRequest.RequestStatus.IN_PROGRESS);
        requestRepository.save(request);
        emailService.sendBidAcceptedNotification(
                bid.getProvider().getUser().getEmail(),
                bid.getProvider().getUser().getFullName(),
                request.getTitle(),
                client.getFullName());
        // Reject all other bids
        List<Bid> otherBids = bidRepository.findByRequestId(request.getId());
        for (Bid otherBid : otherBids) {
            if (!otherBid.getId().equals(bidId) && otherBid.getStatus() == Bid.BidStatus.PENDING) {
                otherBid.setStatus(Bid.BidStatus.REJECTED);
                bidRepository.save(otherBid);
            }
        }

        return convertToDTO(bid);
    }

    @Transactional
    public void withdrawBid(Long bidId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Bid bid = bidRepository.findById(bidId)
                .orElseThrow(() -> new RuntimeException("Bid not found"));

        // Verify ownership
        if (!bid.getProvider().getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You can only withdraw your own bids");
        }

        // Can only withdraw pending bids
        if (bid.getStatus() != Bid.BidStatus.PENDING) {
            throw new RuntimeException("Can only withdraw pending bids");
        }

        bid.setStatus(Bid.BidStatus.WITHDRAWN);
        bidRepository.save(bid);

        // Update request bid count
        ServiceRequest request = bid.getRequest();
        request.setTotalBids(Math.max(0, request.getTotalBids() - 1));
        requestRepository.save(request);
    }

    private BidResponseDTO convertToDTO(Bid bid) {
        return BidResponseDTO.builder()
                .id(bid.getId())
                .requestId(bid.getRequest().getId())
                .requestTitle(bid.getRequest().getTitle())
                .providerId(bid.getProvider().getId())
                .providerName(bid.getProvider().getUser().getFullName())
                .providerRating(bid.getProvider().getRatingAverage())
                .providerCompletedProjects(bid.getProvider().getTotalCompleted())
                .bidAmount(bid.getBidAmount())
                .proposedTimelineDays(bid.getProposedTimelineDays())
                .coverLetter(bid.getCoverLetter())
                .status(bid.getStatus())
                .createdAt(bid.getCreatedAt())
                .build();
    }
}
