package com.minidmart.repo;

import com.minidmart.model.Product;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface ProductRepository extends JpaRepository<Product, Long> {
	@Query("select p from Product p where p.active = true and (:q = '' or lower(p.name) like lower(concat('%', :q, '%')) or lower(p.description) like lower(concat('%', :q, '%'))) and (:cat = '' or p.category.name = :cat)")
	List<Product> browse(String q, String cat);

	long countByStockLessThanAndActiveTrue(int threshold);

	List<Product> findByStockLessThanAndActiveTrue(int threshold);

	List<Product> findAllByOrderByIdAsc();
}