package com.reverseauction.reverse_auction_service.repository;

import com.reverseauction.reverse_auction_service.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.escrowStatus = 'RELEASED'")
    BigDecimal sumTotalAmount();

    @Query("SELECT SUM(t.platformFee) FROM Transaction t WHERE t.escrowStatus = 'RELEASED'")
    BigDecimal sumPlatformFees();

    @Query("SELECT new map(" +
            "FUNCTION('MONTH', t.createdAt) as month, " +
            "FUNCTION('YEAR', t.createdAt) as year, " +
            "SUM(t.amount) as revenue, " +
            "SUM(t.platformFee) as platformFee) " +
            "FROM Transaction t " +
            "WHERE t.escrowStatus = 'RELEASED' AND t.createdAt >= :startDate " +
            "GROUP BY FUNCTION('YEAR', t.createdAt), FUNCTION('MONTH', t.createdAt) " +
            "ORDER BY year DESC, month DESC")
    List<Map<String, Object>> getRevenueByMonth(@Param("startDate") LocalDateTime startDate);

    default List<Map<String, Object>> getRevenueByMonth() {
        return getRevenueByMonth(LocalDateTime.now().minusMonths(12));
    }

    Optional<Transaction> findByPaymentGatewayTransactionId(String paymentGatewayTransactionId);
}
