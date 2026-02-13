package com.reverseauction.reverse_auction_service.controller;

import com.reverseauction.reverse_auction_service.entity.*;
import com.reverseauction.reverse_auction_service.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final ServiceRequestRepository requestRepository;
    private final BidRepository bidRepository;
    private final TransactionRepository transactionRepository;
    private final ReviewRepository reviewRepository;
    private final ServiceProviderRepository providerRepository;

    // Dashboard Stats
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        // User stats
        long totalUsers = userRepository.count();
        long totalClients = userRepository.countByRole(User.UserRole.CLIENT);
        long totalProviders = userRepository.countByRole(User.UserRole.PROVIDER);

        // Request stats
        long totalRequests = requestRepository.count();
        long openRequests = requestRepository.countByStatus(ServiceRequest.RequestStatus.OPEN);
        long inProgressRequests = requestRepository.countByStatus(ServiceRequest.RequestStatus.IN_PROGRESS);
        long completedRequests = requestRepository.countByStatus(ServiceRequest.RequestStatus.COMPLETED);

        // Bid stats
        long totalBids = bidRepository.count();
        long acceptedBids = bidRepository.countByStatus(Bid.BidStatus.ACCEPTED);

        // Transaction stats
        BigDecimal totalRevenue = transactionRepository.sumTotalAmount();
        BigDecimal platformRevenue = transactionRepository.sumPlatformFees();

        stats.put("totalUsers", totalUsers);
        stats.put("totalClients", totalClients);
        stats.put("totalProviders", totalProviders);
        stats.put("totalRequests", totalRequests);
        stats.put("openRequests", openRequests);
        stats.put("inProgressRequests", inProgressRequests);
        stats.put("completedRequests", completedRequests);
        stats.put("totalBids", totalBids);
        stats.put("acceptedBids", acceptedBids);
        stats.put("totalRevenue", totalRevenue != null ? totalRevenue : BigDecimal.ZERO);
        stats.put("platformRevenue", platformRevenue != null ? platformRevenue : BigDecimal.ZERO);

        return ResponseEntity.ok(stats);
    }

    // User Management
    @GetMapping("/users")
    public ResponseEntity<Page<User>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String search) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> users;

        if (role != null && !role.isEmpty()) {
            User.UserRole userRole = User.UserRole.valueOf(role);
            users = userRepository.findByRole(userRole, pageable);
        } else if (search != null && !search.isEmpty()) {
            users = userRepository.searchUsers(search, pageable);
        } else {
            users = userRepository.findAll(pageable);
        }

        return ResponseEntity.ok(users);
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<User> updateUserStatus(
            @PathVariable Long id,
            @RequestParam boolean isActive) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setIsActive(isActive);
        User updatedUser = userRepository.save(user);

        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Request Management
    @GetMapping("/requests")
    public ResponseEntity<Page<ServiceRequest>> getAllRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<ServiceRequest> requests;

        if (status != null && !status.isEmpty()) {
            ServiceRequest.RequestStatus requestStatus = ServiceRequest.RequestStatus.valueOf(status);
            requests = requestRepository.findByStatus(requestStatus, pageable);
        } else {
            requests = requestRepository.findAll(pageable);
        }

        return ResponseEntity.ok(requests);
    }

    @DeleteMapping("/requests/{id}")
    public ResponseEntity<Void> deleteRequest(@PathVariable Long id) {
        requestRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Transaction Management
    @GetMapping("/transactions")
    public ResponseEntity<Page<Transaction>> getAllTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Transaction> transactions = transactionRepository.findAll(pageable);

        return ResponseEntity.ok(transactions);
    }

    // Dispute Management
    @GetMapping("/disputes")
    public ResponseEntity<List<ServiceRequest>> getDisputes() {
        List<ServiceRequest> disputes = requestRepository.findByStatus(
                ServiceRequest.RequestStatus.DISPUTED);
        return ResponseEntity.ok(disputes);
    }

    @PutMapping("/disputes/{id}/resolve")
    public ResponseEntity<ServiceRequest> resolveDispute(
            @PathVariable Long id,
            @RequestParam String resolution) {

        ServiceRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if ("COMPLETE".equals(resolution)) {
            request.setStatus(ServiceRequest.RequestStatus.COMPLETED);
        } else if ("CANCEL".equals(resolution)) {
            request.setStatus(ServiceRequest.RequestStatus.CANCELLED);
        }

        ServiceRequest updatedRequest = requestRepository.save(request);
        return ResponseEntity.ok(updatedRequest);
    }

    // Analytics - Revenue Over Time
    @GetMapping("/analytics/revenue")
    public ResponseEntity<Map<String, Object>> getRevenueAnalytics(
            @RequestParam(required = false) String period) {

        Map<String, Object> analytics = new HashMap<>();

        // Get revenue by month for last 12 months
        List<Map<String, Object>> revenueByMonth = transactionRepository
                .getRevenueByMonth();

        analytics.put("revenueByMonth", revenueByMonth);

        return ResponseEntity.ok(analytics);
    }

    // Analytics - User Growth
    @GetMapping("/analytics/users")
    public ResponseEntity<Map<String, Object>> getUserAnalytics() {
        Map<String, Object> analytics = new HashMap<>();

        List<Map<String, Object>> userGrowth = userRepository.getUserGrowthByMonth();

        analytics.put("userGrowth", userGrowth);

        return ResponseEntity.ok(analytics);
    }

    // Category Performance
    @GetMapping("/analytics/categories")
    public ResponseEntity<List<Map<String, Object>>> getCategoryAnalytics() {
        List<Map<String, Object>> categoryStats = requestRepository
                .getCategoryPerformance();
        return ResponseEntity.ok(categoryStats);
    }

    // Provider Performance
    @GetMapping("/analytics/providers")
    public ResponseEntity<List<Map<String, Object>>> getProviderAnalytics() {
        List<Map<String, Object>> providerStats = new ArrayList<>();

        // Get top providers by earnings
        List<ServiceProvider> topProviders = providerRepository
                .findTop10ByOrderByTotalEarningsDesc();

        for (ServiceProvider provider : topProviders) {
            Map<String, Object> stats = new HashMap<>();
            stats.put("name", provider.getUser().getFullName());
            stats.put("totalEarnings", provider.getTotalEarnings());
            stats.put("totalCompleted", provider.getTotalCompleted());
            stats.put("rating", provider.getRatingAverage());
            providerStats.add(stats);
        }

        return ResponseEntity.ok(providerStats);
    }

    // Time-based Analytics
    @GetMapping("/analytics/timeline")
    public ResponseEntity<Map<String, Object>> getTimelineAnalytics() {
        Map<String, Object> timeline = new HashMap<>();

        // Today's stats
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        long todayUsers = userRepository.countByCreatedAtAfter(startOfDay);
        long todayRequests = requestRepository.countByCreatedAtAfter(startOfDay);
        long todayBids = bidRepository.countByCreatedAtAfter(startOfDay);

        timeline.put("todayUsers", todayUsers);
        timeline.put("todayRequests", todayRequests);
        timeline.put("todayBids", todayBids);

        // This week's stats
        LocalDateTime startOfWeek = LocalDateTime.now().minusDays(7);
        long weekUsers = userRepository.countByCreatedAtAfter(startOfWeek);
        long weekRequests = requestRepository.countByCreatedAtAfter(startOfWeek);
        long weekBids = bidRepository.countByCreatedAtAfter(startOfWeek);

        timeline.put("weekUsers", weekUsers);
        timeline.put("weekRequests", weekRequests);
        timeline.put("weekBids", weekBids);

        return ResponseEntity.ok(timeline);
    }

    // System Health
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> getSystemHealth() {
        Map<String, Object> health = new HashMap<>();

        health.put("status", "healthy");
        health.put("timestamp", LocalDateTime.now());
        health.put("database", "connected");
        health.put("uptime", "operational");

        return ResponseEntity.ok(health);
    }
}