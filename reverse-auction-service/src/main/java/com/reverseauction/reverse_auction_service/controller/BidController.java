package com.reverseauction.reverse_auction_service.controller;

import com.reverseauction.reverse_auction_service.dto.BidRequestDTO;
import com.reverseauction.reverse_auction_service.dto.BidResponseDTO;
import com.reverseauction.reverse_auction_service.entity.Bid;
import com.reverseauction.reverse_auction_service.entity.ServiceProvider;
import com.reverseauction.reverse_auction_service.entity.ServiceRequest;
import com.reverseauction.reverse_auction_service.entity.User;
import com.reverseauction.reverse_auction_service.repository.BidRepository;
import com.reverseauction.reverse_auction_service.repository.ServiceProviderRepository;
import com.reverseauction.reverse_auction_service.repository.ServiceRequestRepository;
import com.reverseauction.reverse_auction_service.repository.UserRepository;
import com.reverseauction.reverse_auction_service.service.BidService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bids")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BidController {

    private final BidService bidService;
    private final ServiceRequestRepository serviceRequestRepository;
    private final ServiceProviderRepository serviceProviderRepository;
    private final BidRepository bidRepository;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> createBid(@RequestBody BidRequestDTO bidRequestDTO) {
        try {
            // 1. Fetch the ServiceRequest
            ServiceRequest request = serviceRequestRepository.findById(bidRequestDTO.getRequestId())
                    .orElseThrow(() -> new RuntimeException(
                            "Service Request not found with ID: " + bidRequestDTO.getRequestId()));

            // 2. Fetch the ServiceProvider from the authenticated user
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String email = auth.getName();
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            ServiceProvider provider = serviceProviderRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Provider profile not found. Please complete your provider profile first."));

            // 3. Create and Populate Bid Entity
            Bid bid = new Bid();
            bid.setRequest(request);
            bid.setProvider(provider);
            bid.setBidAmount(bidRequestDTO.getBidAmount());
            bid.setProposedTimelineDays(bidRequestDTO.getProposedTimelineDays());
            bid.setCoverLetter(bidRequestDTO.getCoverLetter());
            bid.setStatus(Bid.BidStatus.PENDING);

            // 4. Save
            Bid savedBid = bidRepository.save(bid);

            return ResponseEntity.ok(savedBid);

        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating bid: " + e.getMessage());
        }
    }

    @GetMapping("/request/{requestId}")
    public ResponseEntity<List<BidResponseDTO>> getBidsByRequest(@PathVariable Long requestId) {
        List<BidResponseDTO> bids = bidService.getBidsByRequestId(requestId);
        return ResponseEntity.ok(bids);
    }

    @GetMapping("/my-bids")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<List<BidResponseDTO>> getMyBids() {
        List<BidResponseDTO> bids = bidService.getMyBids();
        return ResponseEntity.ok(bids);
    }

    @PutMapping("/{bidId}/accept")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<BidResponseDTO> acceptBid(@PathVariable Long bidId) {
        BidResponseDTO response = bidService.acceptBid(bidId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{bidId}/withdraw")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<Void> withdrawBid(@PathVariable Long bidId) {
        bidService.withdrawBid(bidId);
        return ResponseEntity.noContent().build();
    }
}
