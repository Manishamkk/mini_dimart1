package com.minidmart.service.impl;

import com.minidmart.dto.CategoryRequest;
import com.minidmart.dto.ProductRequest;
import com.minidmart.dto.StockAdjustmentDto;
import com.minidmart.model.Category;
import com.minidmart.model.Product;
import com.minidmart.repo.CategoryRepository;
import com.minidmart.repo.ProductRepository;
import com.minidmart.service.AuditLogService;
import com.minidmart.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final AuditLogService auditLogService;

    @Override
    public List<Product> browse(String query, String category) {
        return productRepository.browse(query != null ? query.trim() : "", category != null ? category.trim() : "");
    }

    @Override
    public List<Category> getCategories() {
        return categoryRepository.findAll();
    }

    @Override
    @Transactional
    public Category createCategory(CategoryRequest req, String userEmail) {
        if (categoryRepository.findByName(req.name().trim()).isPresent()) {
            throw new IllegalArgumentException("Category already exists: " + req.name());
        }
        Category cat = new Category(req.name().trim(), req.description(), req.icon());
        cat = categoryRepository.save(cat);
        auditLogService.log("CATEGORY_CREATE", "Category", cat.getId().toString(), userEmail, "Category created: " + cat.getName());
        return cat;
    }

    @Override
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
    }

    @Override
    public List<Product> getAllProductsAdmin() {
        return productRepository.findAllByOrderByIdAsc();
    }

    @Override
    @Transactional
    public Product createProduct(ProductRequest req, String userEmail) {
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + req.categoryId()));

        Product product = new Product();
        product.setName(req.name().trim());
        product.setDescription(req.description());
        product.setPrice(req.price());
        product.setImageUrl(req.imageUrl());
        product.setStock(req.stock());
        product.setUnit(req.unit() != null && !req.unit().isBlank() ? req.unit().trim() : "1 pc");
        product.setActive(req.active() != null ? req.active() : true);
        product.setCategory(category);

        product = productRepository.save(product);
        auditLogService.log("PRODUCT_CREATE", "Product", product.getId().toString(), userEmail, "Product created: " + product.getName() + ", price=" + product.getPrice() + ", stock=" + product.getStock());
        return product;
    }

    @Override
    @Transactional
    public Product updateProduct(Long id, ProductRequest req, String userEmail) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));

        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found with id: " + req.categoryId()));

        product.setName(req.name().trim());
        product.setDescription(req.description());
        product.setPrice(req.price());
        product.setImageUrl(req.imageUrl());
        product.setStock(req.stock());
        if (req.unit() != null && !req.unit().isBlank()) {
            product.setUnit(req.unit().trim());
        }
        if (req.active() != null) {
            product.setActive(req.active());
        }
        product.setCategory(category);

        product = productRepository.save(product);
        auditLogService.log("PRODUCT_UPDATE", "Product", product.getId().toString(), userEmail, "Product updated: " + product.getName() + ", price=" + product.getPrice() + ", stock=" + product.getStock());
        return product;
    }

    @Override
    @Transactional
    public Product adjustStock(Long id, StockAdjustmentDto dto, String userEmail) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));

        int oldStock = product.getStock();
        int newStock;
        if (dto.setStockTo() != null) {
            newStock = Math.max(0, dto.setStockTo());
        } else {
            newStock = Math.max(0, oldStock + (dto.delta() != null ? dto.delta() : 0));
        }
        product.setStock(newStock);
        product = productRepository.save(product);

        auditLogService.log("STOCK_ADJUST", "Product", product.getId().toString(), userEmail, "Stock adjusted for " + product.getName() + ": " + oldStock + " -> " + newStock);
        return product;
    }

    @Override
    @Transactional
    public void deleteProduct(Long id, String userEmail) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        product.setActive(false);
        productRepository.save(product);
        auditLogService.log("PRODUCT_DEACTIVATE", "Product", id.toString(), userEmail, "Product deactivated: " + product.getName());
    }
}
