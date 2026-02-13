package com.reverseauction.reverse_auction_service.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Payment;
import com.reverseauction.reverse_auction_service.dto.CreatePaymentDTO;
import com.reverseauction.reverse_auction_service.dto.PaymentIntentDTO;
import com.reverseauction.reverse_auction_service.entity.Bid;
import com.reverseauction.reverse_auction_service.entity.ServiceRequest;
import com.reverseauction.reverse_auction_service.entity.Transaction;
import com.reverseauction.reverse_auction_service.repository.BidRepository;
import com.reverseauction.reverse_auction_service.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class RazorpayService {

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @Value("${app.platform.fee.percentage:10}")
    private Double platformFeePercentage;

    private final BidRepository bidRepository;
    private final TransactionRepository transactionRepository;

    @Transactional
    public PaymentIntentDTO createOrder(CreatePaymentDTO dto) throws RazorpayException {
        // Initialize Razorpay client
        RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

        // Get bid
        Bid bid = bidRepository.findById(dto.getBidId())
                .orElseThrow(() -> new RuntimeException("Bid not found"));

        // Verify bid is accepted
        if (bid.getStatus() != Bid.BidStatus.ACCEPTED) {
            throw new RuntimeException("Can only create payment for accepted bids");
        }

        ServiceRequest request = bid.getRequest();

        // Calculate amounts
        BigDecimal amount = dto.getAmount();
        // Razorpay uses paise (1 INR = 100 paise)
        long amountInPaise = amount.multiply(BigDecimal.valueOf(100)).longValue();

        // Calculate platform fee
        BigDecimal platformFee = amount.multiply(BigDecimal.valueOf(platformFeePercentage / 100));
        BigDecimal netAmount = amount.subtract(platformFee);

        // Create Razorpay Order
        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise); // amount in paise
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", "order_rcptid_" + bid.getId());

        // Add notes (metadata)
        JSONObject notes = new JSONObject();
        notes.put("bidId", bid.getId().toString());
        notes.put("requestId", request.getId().toString());
        notes.put("requestTitle", request.getTitle());
        orderRequest.put("notes", notes);

        Order order = razorpayClient.orders.create(orderRequest);

        // Create transaction record
        Transaction transaction = new Transaction();
        transaction.setBid(bid);
        transaction.setRequest(request);
        transaction.setPayer(request.getClient());
        transaction.setPayee(bid.getProvider().getUser());
        transaction.setAmount(amount);
        transaction.setCurrency("INR");
        transaction.setPlatformFee(platformFee);
        transaction.setNetAmount(netAmount);
        transaction.setPaymentGateway("RAZORPAY");
        transaction.setPaymentGatewayTransactionId(order.get("id"));
        transaction.setEscrowStatus(Transaction.EscrowStatus.PENDING);

        transactionRepository.save(transaction);

        return PaymentIntentDTO.builder()
                .clientSecret(razorpayKeyId) // Send key_id to frontend
                .paymentIntentId(order.get("id"))
                .amount(amountInPaise)
                .currency("INR")
                .build();
    }

    @Transactional
    public boolean verifyPayment(String orderId, String paymentId, String signature) {
        try {
            // Verify signature
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", orderId);
            options.put("razorpay_payment_id", paymentId);
            options.put("razorpay_signature", signature);

            RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            boolean isValid = com.razorpay.Utils.verifyPaymentSignature(options, razorpayKeySecret);

            if (isValid) {
                // Update transaction status
                Transaction transaction = transactionRepository
                        .findByPaymentGatewayTransactionId(orderId)
                        .orElseThrow(() -> new RuntimeException("Transaction not found"));

                transaction.setEscrowStatus(Transaction.EscrowStatus.HELD);
                transactionRepository.save(transaction);

                System.out.println("Payment verified and held in escrow: " + paymentId);
                return true;
            }

            return false;
        } catch (RazorpayException e) {
            System.err.println("Payment verification failed: " + e.getMessage());
            return false;
        }
    }

    @Transactional
    public void releasePayment(Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        if (transaction.getEscrowStatus() != Transaction.EscrowStatus.HELD) {
            throw new RuntimeException("Payment must be in escrow to release");
        }

        // Update transaction status
        transaction.setEscrowStatus(Transaction.EscrowStatus.RELEASED);
        transaction.setReleasedAt(java.time.LocalDateTime.now());
        transactionRepository.save(transaction);

        // Update service request status
        ServiceRequest request = transaction.getRequest();
        request.setStatus(ServiceRequest.RequestStatus.COMPLETED);

        // Update provider stats
        var provider = transaction.getBid().getProvider();
        provider.setTotalCompleted(provider.getTotalCompleted() + 1);
        provider.setTotalEarnings(
                provider.getTotalEarnings().add(transaction.getNetAmount()));

        System.out.println("Payment released to provider: ₹" + transaction.getNetAmount());

        // In real implementation, you would transfer money to provider's bank account
        // using Razorpay Payouts API
    }

    public Payment getPaymentDetails(String paymentId) throws RazorpayException {
        RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
        return razorpayClient.payments.fetch(paymentId);
    }
}