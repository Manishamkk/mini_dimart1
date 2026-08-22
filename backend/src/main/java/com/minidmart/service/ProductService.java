package com.minidmart.service;

import com.minidmart.dto.CategoryRequest;
import com.minidmart.dto.ProductRequest;
import com.minidmart.dto.StockAdjustmentDto;
import com.minidmart.model.Category;
import com.minidmart.model.Product;
import java.util.List;

public interface ProductService {
    List<Product> browse(String query, String category);
    List<Category> getCategories();
    Category createCategory(CategoryRequest req, String userEmail);
    Product getProductById(Long id);
    List<Product> getAllProductsAdmin();
    Product createProduct(ProductRequest req, String userEmail);
    Product updateProduct(Long id, ProductRequest req, String userEmail);
    Product adjustStock(Long id, StockAdjustmentDto dto, String userEmail);
    void deleteProduct(Long id, String userEmail);
}
