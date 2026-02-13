
package com.reverseauction.reverse_auction_service.repository;

import com.reverseauction.reverse_auction_service.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByIsActiveTrue();

    List<Category> findByParentCategoryIsNull(); // Get main categories
}