package com.minidmart.controller;

import com.minidmart.dto.CategoryRequest;
import com.minidmart.dto.ProductRequest;
import com.minidmart.dto.StockAdjustmentDto;
import com.minidmart.model.Category;
import com.minidmart.model.Product;
import com.minidmart.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

	private final ProductService productService;

	public ProductController(ProductService productService) {
		this.productService = productService;
	}

	@GetMapping
	public List<Product> browse(
			@RequestParam(defaultValue = "") String q,
			@RequestParam(defaultValue = "") String category) {
		return productService.browse(q, category);
	}

	@GetMapping("/categories")
	public List<Category> categories() {
		return productService.getCategories();
	}

	@GetMapping("/{id}")
	public Product one(@PathVariable Long id) {
		return productService.getProductById(id);
	}

	@GetMapping("/admin/all")
	@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
	public List<Product> allAdmin() {
		return productService.getAllProductsAdmin();
	}

	@PostMapping
	@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
	public Product create(@Valid @RequestBody ProductRequest req, Authentication authentication) {
		return productService.createProduct(req, authentication.getName());
	}

	@PutMapping("/{id}")
	@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
	public Product update(@PathVariable Long id, @Valid @RequestBody ProductRequest req, Authentication authentication) {
		return productService.updateProduct(id, req, authentication.getName());
	}

	@PatchMapping("/{id}/stock")
	@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
	public Product adjustStock(@PathVariable Long id, @Valid @RequestBody StockAdjustmentDto dto, Authentication authentication) {
		return productService.adjustStock(id, dto, authentication.getName());
	}

	@DeleteMapping("/{id}")
	@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
	public java.util.Map<String, String> delete(@PathVariable Long id, Authentication authentication) {
		productService.deleteProduct(id, authentication.getName());
		return java.util.Map.of("message", "Product deactivated successfully");
	}

	@PostMapping("/categories")
	@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
	public Category createCategory(@Valid @RequestBody CategoryRequest req, Authentication authentication) {
		return productService.createCategory(req, authentication.getName());
	}
}