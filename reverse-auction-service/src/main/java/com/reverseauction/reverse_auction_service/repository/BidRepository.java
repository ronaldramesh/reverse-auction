package com.reverseauction.reverse_auction_service.repository;

import com.reverseauction.reverse_auction_service.entity.Bid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BidRepository extends JpaRepository<Bid, Long> {

    List<Bid> findByRequestId(Long requestId);

    List<Bid> findByProviderId(Long providerId);

    Long countByStatus(Bid.BidStatus status);

    Optional<Bid> findByRequestIdAndProviderId(Long requestId, Long providerId);

    List<Bid> findByRequestIdOrderByBidAmountAsc(Long requestId);

    Long countByCreatedAtAfter(LocalDateTime date);
}
