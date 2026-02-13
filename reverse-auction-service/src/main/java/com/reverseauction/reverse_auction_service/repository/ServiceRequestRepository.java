package com.reverseauction.reverse_auction_service.repository;

import com.reverseauction.reverse_auction_service.entity.ServiceRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Repository
public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {

        // Find all requests by client
        List<ServiceRequest> findByClientId(Long clientId);

        // Find all open requests
        List<ServiceRequest> findByStatus(ServiceRequest.RequestStatus status);

        // Find by category

        List<ServiceRequest> findByCategoryId(Long categoryId);

        Long countByStatus(ServiceRequest.RequestStatus status);

        Page<ServiceRequest> findByStatus(ServiceRequest.RequestStatus status, Pageable pageable);

        // Search by title or description
        @Query("SELECT sr FROM ServiceRequest sr WHERE " +
                        "LOWER(sr.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(sr.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
        List<ServiceRequest> searchByKeyword(@Param("keyword") String keyword);

        @Query("SELECT new map(" +
                        "c.name as categoryName, " +
                        "COUNT(sr) as requestCount, " +
                        "AVG(sr.budgetMax) as avgBudget) " +
                        "FROM ServiceRequest sr " +
                        "JOIN sr.category c " +
                        "GROUP BY c.name " +
                        "ORDER BY COUNT(sr) DESC")
        List<Map<String, Object>> getCategoryPerformance();

        Long countByCreatedAtAfter(LocalDateTime date);
}