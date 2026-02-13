package com.reverseauction.reverse_auction_service.controller;

import com.razorpay.RazorpayException;
import com.reverseauction.reverse_auction_service.dto.CreatePaymentDTO;
import com.reverseauction.reverse_auction_service.dto.PaymentIntentDTO;
import com.reverseauction.reverse_auction_service.dto.VerifyPaymentDTO;
import com.reverseauction.reverse_auction_service.entity.Transaction;
import com.reverseauction.reverse_auction_service.repository.TransactionRepository;
import com.reverseauction.reverse_auction_service.service.RazorpayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PaymentController {

    private final RazorpayService razorpayService;
    private final TransactionRepository transactionRepository;

    @PostMapping("/create-order")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<PaymentIntentDTO> createOrder(@Valid @RequestBody CreatePaymentDTO dto) {
        try {
            PaymentIntentDTO response = razorpayService.createOrder(dto);
            return ResponseEntity.ok(response);
        } catch (RazorpayException e) {
            throw new RuntimeException("Failed to create order: " + e.getMessage());
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(@Valid @RequestBody VerifyPaymentDTO dto) {
        boolean isValid = razorpayService.verifyPayment(
                dto.getOrderId(),
                dto.getPaymentId(),
                dto.getSignature());

        Map<String, Object> response = new HashMap<>();
        response.put("success", isValid);
        response.put("message", isValid ? "Payment verified successfully" : "Payment verification failed");

        return ResponseEntity.ok(response);
    }

    @PutMapping("/release/{transactionId}")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<String> releasePayment(@PathVariable Long transactionId) {
        razorpayService.releasePayment(transactionId);
        return ResponseEntity.ok("Payment released successfully");
    }

    @GetMapping("/transactions/my-payments")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<List<Transaction>> getMyPayments() {
        // Implementation would get current user's transactions
        return ResponseEntity.ok(List.of());
    }

    @GetMapping("/transactions/my-earnings")
    @PreAuthorize("hasRole('PROVIDER')")
    public ResponseEntity<List<Transaction>> getMyEarnings() {
        // Implementation would get current user's earnings
        return ResponseEntity.ok(List.of());
    }
}
