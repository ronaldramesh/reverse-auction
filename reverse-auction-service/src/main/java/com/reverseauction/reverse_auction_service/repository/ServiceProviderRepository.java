package com.reverseauction.reverse_auction_service.repository;

import com.reverseauction.reverse_auction_service.entity.ServiceProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ServiceProviderRepository extends JpaRepository<ServiceProvider, Long> {
    Optional<ServiceProvider> findByUserId(Long userId);

    List<ServiceProvider> findTop10ByOrderByTotalEarningsDesc();
}