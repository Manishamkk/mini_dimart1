package com.minidmart.config;

import com.minidmart.model.*;
import com.minidmart.model.Role;
import com.minidmart.repo.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class SeedData {
	@Bean
	CommandLineRunner seed(
			CategoryRepository cats,
			ProductRepository products,
			UserRepository users,
			OrderRepository orders,
			ReturnExchangeRepository returns,
			AuditLogRepository auditLogs,
			BCryptPasswordEncoder enc) {
		return a -> {
			User customerUser = null;
			User staffUser = null;
			User adminUser = null;

			if (users.count() == 0) {
				customerUser = new User("Demo Customer", "customer@dmart.local", enc.encode("password"), Role.CUSTOMER);
				customerUser.setPhone("+91 9876543210");
				customerUser.setAddress("Flat 402, Green Meadows Apt, Andheri West, Mumbai");
				customerUser = users.save(customerUser);

				staffUser = new User("Store Staff", "staff@dmart.local", enc.encode("password"), Role.STAFF);
				staffUser.setPhone("+91 9876543211");
				staffUser.setAddress("Store Operations Counter #3, Mumbai");
				staffUser = users.save(staffUser);

				adminUser = new User("Store Admin", "admin@dmart.local", enc.encode("password"), Role.ADMIN);
				adminUser.setPhone("+91 9876543212");
				adminUser.setAddress("HQ Tech Office, Nariman Point, Mumbai");
				adminUser = users.save(adminUser);

				auditLogs.save(new AuditLog("SEED_DATA", "System", "0", "SYSTEM", "Initial system demo accounts and roles initialized"));
			} else {
				customerUser = users.findByEmail("customer@dmart.local").orElse(null);
				staffUser = users.findByEmail("staff@dmart.local").orElse(null);
				adminUser = users.findByEmail("admin@dmart.local").orElse(null);
			}

			Category fresh = cats.findByName("Fresh Produce & Dairy")
					.orElseGet(() -> cats.save(new Category("Fresh Produce & Dairy", "Farm fresh vegetables, fruits, dairy and bakery", "🥦")));
			
			Category pantry = cats.findByName("Pantry Essentials")
					.orElseGet(() -> cats.save(new Category("Pantry Essentials", "Grains, pulses, organic oils and spices", "🍚")));
			
			Category snacks = cats.findByName("Snacks & Drinks")
					.orElseGet(() -> cats.save(new Category("Snacks & Drinks", "Quick bites, beverages and chocolates", "🍿")));
			
			Category care = cats.findByName("Personal Care")
					.orElseGet(() -> cats.save(new Category("Personal Care", "Soaps, shampoos and hygiene essentials", "🧴")));

			// Ensure all realistic products & vegetables are present in the catalog
			ensureProduct(products, "Organic Vine Tomatoes", "Fresh, red, vine-ripened farm harvest tomatoes", new BigDecimal("45"), fresh, 35,
					"https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80", "1 kg");

			ensureProduct(products, "Farm Fresh Broccoli", "Crisp, nutrient-rich green broccoli crowns", new BigDecimal("65"), fresh, 20,
					"https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&auto=format&fit=crop&q=80", "500 g");

			ensureProduct(products, "Fresh Green Spinach", "Tender organic baby palak leaves washed and packed", new BigDecimal("28"), fresh, 25,
					"https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&auto=format&fit=crop&q=80", "250 g");

			ensureProduct(products, "Crunchy Farm Carrots", "Sweet, tender and freshly harvested orange carrots", new BigDecimal("38"), fresh, 30,
					"https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600&auto=format&fit=crop&q=80", "500 g");

			ensureProduct(products, "Fresh Green Bell Peppers", "Crisp and juicy green capsicum bell peppers", new BigDecimal("42"), fresh, 22,
					"https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600&auto=format&fit=crop&q=80", "500 g");

			ensureProduct(products, "Farm Golden Potatoes", "Fresh unblemished table potatoes for everyday cooking", new BigDecimal("32"), fresh, 50,
					"https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80", "1 kg");

			Product milk = ensureProduct(products, "Farm Fresh Milk", "1 litre pasteurized toned farm fresh milk", new BigDecimal("64"), fresh, 42,
					"https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80", "1 L");

			Product mangoes = ensureProduct(products, "Alphonso Mangoes", "Sweet naturally ripened Devgad Ratnagiri mangoes", new BigDecimal("249"), fresh, 18,
					"https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&auto=format&fit=crop&q=80", "1 kg");

			Product bread = ensureProduct(products, "Whole Wheat Bread", "Freshly baked brown artisan bread loaf", new BigDecimal("48"), fresh, 31,
					"https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80", "400 g");

			ensureProduct(products, "Organic Farm Eggs", "High protein fresh free-range brown eggs", new BigDecimal("85"), fresh, 24,
					"https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=600&auto=format&fit=crop&q=80", "6 pcs");

			ensureProduct(products, "Salted Table Butter", "Rich and creamy pasteurized fresh butter", new BigDecimal("56"), fresh, 15,
					"https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&auto=format&fit=crop&q=80", "100 g");

			ensureProduct(products, "Fresh Washington Apples", "Crisp, sweet and juicy imported red apples", new BigDecimal("180"), fresh, 20,
					"https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80", "1 kg");

			Product rice = ensureProduct(products, "Basmati Rice", "Aged long grain aromatic premium basmati", new BigDecimal("499"), pantry, 25,
					"https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80", "5 kg");

			ensureProduct(products, "Cold Pressed Groundnut Oil", "Filtered traditional pure wooden cold pressed oil", new BigDecimal("189"), pantry, 6,
					"https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop&q=80", "1 L");

			ensureProduct(products, "Toor Dal Premium", "Unpolished protein-rich organic toor dal", new BigDecimal("145"), pantry, 30,
					"https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=600&auto=format&fit=crop&q=80", "1 kg");

			ensureProduct(products, "Organic Blossom Honey", "100% pure raw unprocessed wild forest honey", new BigDecimal("260"), pantry, 18,
					"https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=80", "500 g");

			ensureProduct(products, "Masala Potato Chips", "Crunchy family pack spiced potato crisps", new BigDecimal("35"), snacks, 65,
					"https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600&auto=format&fit=crop&q=80", "150 g");

			ensureProduct(products, "Artisan Dark Chocolate", "70% rich cocoa handcrafted bittersweet bar", new BigDecimal("99"), snacks, 40,
					"https://images.unsplash.com/photo-1548907040-4baa42d10919?w=600&auto=format&fit=crop&q=80", "80 g");

			ensureProduct(products, "Roasted California Almonds", "Crunchy oven roasted and lightly sea-salted nuts", new BigDecimal("290"), snacks, 14,
					"https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600&auto=format&fit=crop&q=80", "250 g");

			ensureProduct(products, "Herbal Nourish Shampoo", "Natural aloe vera & neem scalp conditioning care", new BigDecimal("199"), care, 15,
					"https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=600&auto=format&fit=crop&q=80", "200 ml");

			// Deactivate unwanted items from old DB runs
			for (Product p : products.findAll()) {
				String lower = p.getName().toLowerCase();
				if (lower.contains("sparkling") || lower.contains("water") || lower.contains("bathing bar") || lower.contains("soap")) {
					p.setActive(false);
					products.save(p);
				}
			}

			// Seed demo orders for customer if empty
			if (orders.count() == 0 && customerUser != null && milk != null && mangoes != null && bread != null) {
				CustomerOrder o1 = new CustomerOrder();
				o1.setCustomer(customerUser);
				o1.setFulfillment("DELIVERY");
				o1.setAddress(customerUser.getAddress());
				o1.setPhone(customerUser.getPhone());
				o1.setStatus(OrderStatus.DELIVERED);
				o1.setCreatedAt(LocalDateTime.now().minusDays(2));
				o1.setDeliveredAt(LocalDateTime.now().minusDays(1));
				o1.setSubtotal(new BigDecimal("361.00"));
				o1.setDeliveryFee(BigDecimal.ZERO);
				o1.setDiscount(BigDecimal.ZERO);
				o1.setTotal(new BigDecimal("361.00"));

				OrderItem item1 = new OrderItem();
				item1.setOrder(o1);
				item1.setProduct(milk);
				item1.setQuantity(1);
				item1.setUnitPrice(milk.getPrice());
				o1.getItems().add(item1);

				OrderItem item2 = new OrderItem();
				item2.setOrder(o1);
				item2.setProduct(mangoes);
				item2.setQuantity(1);
				item2.setUnitPrice(mangoes.getPrice());
				o1.getItems().add(item2);

				OrderItem item3 = new OrderItem();
				item3.setOrder(o1);
				item3.setProduct(bread);
				item3.setQuantity(1);
				item3.setUnitPrice(bread.getPrice());
				o1.getItems().add(item3);

				o1 = orders.save(o1);

				CustomerOrder o2 = new CustomerOrder();
				o2.setCustomer(customerUser);
				o2.setFulfillment("PICKUP");
				o2.setAddress("Store Pickup (Mini D-Mart Central Counter)");
				o2.setPhone(customerUser.getPhone());
				o2.setScheduledAt(LocalDateTime.now().plusDays(1).withHour(14).withMinute(0));
				o2.setStatus(OrderStatus.PREPARING);
				o2.setCreatedAt(LocalDateTime.now().minusHours(4));
				o2.setSubtotal(new BigDecimal("499.00"));
				o2.setDeliveryFee(BigDecimal.ZERO);
				o2.setDiscount(BigDecimal.ZERO);
				o2.setTotal(new BigDecimal("499.00"));

				if (rice != null) {
					OrderItem item4 = new OrderItem();
					item4.setOrder(o2);
					item4.setProduct(rice);
					item4.setQuantity(1);
					item4.setUnitPrice(rice.getPrice());
					o2.getItems().add(item4);
				}
				orders.save(o2);

				if (returns.count() == 0 && item2 != null) {
					ReturnExchangeRequest ret = new ReturnExchangeRequest();
					ret.setOrder(o1);
					ret.setUser(customerUser);
					ret.setOrderItem(item2);
					ret.setProductName(mangoes.getName());
					ret.setType(ReturnExchangeType.RETURN);
					ret.setStatus(ReturnExchangeStatus.PENDING);
					ret.setReason("Product was overripe upon delivery");
					ret.setQuantity(1);
					ret.setRefundAmount(mangoes.getPrice());
					returns.save(ret);
				}
			}
		};
	}

	private Product ensureProduct(ProductRepository r, String n, String d, BigDecimal p, Category c, int s, String img, String unit) {
		for (Product existing : r.findAll()) {
			if (existing.getName().equalsIgnoreCase(n)) {
				existing.setImageUrl(img);
				existing.setDescription(d);
				existing.setPrice(p);
				existing.setStock(s);
				existing.setUnit(unit);
				existing.setActive(true);
				return r.save(existing);
			}
		}
		Product x = new Product();
		x.setName(n);
		x.setDescription(d);
		x.setPrice(p);
		x.setCategory(c);
		x.setStock(s);
		x.setImageUrl(img);
		x.setUnit(unit);
		x.setActive(true);
		return r.save(x);
	}
}