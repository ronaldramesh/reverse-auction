package com.reverseauction.reverse_auction_service.repository;

import com.reverseauction.reverse_auction_service.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("SELECT COUNT(u) FROM User u WHERE u.role = :role")
    Long countByRole(@Param("role") User.UserRole role);

    @Query("SELECT u FROM User u WHERE " +
            "LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<User> searchUsers(@Param("search") String search, Pageable pageable);

    Page<User> findByRole(User.UserRole role, Pageable pageable);

    @Query("SELECT new map(" +
            "FUNCTION('MONTH', u.createdAt) as month, " +
            "FUNCTION('YEAR', u.createdAt) as year, " +
            "COUNT(u) as count) " +
            "FROM User u " +
            "WHERE u.createdAt >= :startDate " +
            "GROUP BY FUNCTION('YEAR', u.createdAt), FUNCTION('MONTH', u.createdAt) " +
            "ORDER BY year DESC, month DESC")
    List<Map<String, Object>> getUserGrowthByMonth(@Param("startDate") LocalDateTime startDate);

    default List<Map<String, Object>> getUserGrowthByMonth() {
        return getUserGrowthByMonth(LocalDateTime.now().minusMonths(12));
    }

    Long countByCreatedAtAfter(LocalDateTime date);
}
