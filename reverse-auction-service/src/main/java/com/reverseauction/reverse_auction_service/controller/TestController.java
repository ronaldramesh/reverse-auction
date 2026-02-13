package com.reverseauction.reverse_auction_service.controller;

import com.reverseauction.reverse_auction_service.entity.Transaction;
import com.reverseauction.reverse_auction_service.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class TestController {

    private final TransactionRepository transactionRepository;

    @GetMapping("/hello")
    public ResponseEntity<Map<String, String>> hello() {
        Map<String, String> response = new HashMap<>();
        response.put("message", "Backend is running!");
        response.put("status", "success");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/cors")
    public ResponseEntity<Map<String, String>> testCors() {
        Map<String, String> response = new HashMap<>();
        response.put("message", "CORS is working!");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/echo")
    public ResponseEntity<Map<String, Object>> echo(@RequestBody Map<String, Object> data) {
        Map<String, Object> response = new HashMap<>();
        response.put("received", data);
        response.put("status", "success");
        return ResponseEntity.ok(response);
    }

    // Simulate Razorpay payment for testing
    @PutMapping("/simulate-razorpay-payment/{transactionId}")
    public ResponseEntity<String> simulateRazorpayPayment(@PathVariable Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        transaction.setEscrowStatus(Transaction.EscrowStatus.HELD);
        transactionRepository.save(transaction);

        return ResponseEntity.ok("Payment status updated to HELD");
    }

    // Additional test endpoint - Simulate request completion
    @PutMapping("/complete-request/{requestId}")
    public ResponseEntity<String> completeRequest(@PathVariable Long requestId) {
        // You can add ServiceRequestRepository if needed
        return ResponseEntity.ok("Request marked as completed");
    }
}