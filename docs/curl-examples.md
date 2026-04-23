# API Testing with curl

Set base URL:

```bash
BASE_URL=http://localhost:4000/api/v1
```

## 1. Register

```bash
curl -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user1@example.com",
    "password": "StrongPass123",
    "name": "User One"
  }'
```

## 2. Login

```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user1@example.com",
    "password": "StrongPass123"
  }'
```

## 3. Refresh Token

```bash
curl -X POST "$BASE_URL/auth/refresh" \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<REFRESH_TOKEN>"
  }'
```

## 4. Get My Profile

```bash
curl -X GET "$BASE_URL/users/me" \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

## 5. Update Profile

```bash
curl -X PATCH "$BASE_URL/users/me" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{
    "name": "Updated Name"
  }'
```

## 6. Upload Avatar

```bash
curl -X PATCH "$BASE_URL/users/me/avatar" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -F "avatar=@./avatar.png"
```

## 7. List Products with Pagination/Search/Filter

```bash
curl -X GET "$BASE_URL/products?page=1&limit=10&search=watch&category=electronics"
```

## 8. Admin Create Category

```bash
curl -X POST "$BASE_URL/categories" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_ACCESS_TOKEN>" \
  -d '{
    "name": "Books",
    "description": "All book products"
  }'
```

## 9. Admin Create Product

```bash
curl -X POST "$BASE_URL/products" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_ACCESS_TOKEN>" \
  -d '{
    "name": "Desk Lamp",
    "description": "Adjustable LED lamp",
    "price": 49.99,
    "stock": 25,
    "categoryId": "<CATEGORY_ID>",
    "imageUrl": "https://example.com/lamp.jpg"
  }'
```

## 10. Add Item to Cart

```bash
curl -X POST "$BASE_URL/cart/items" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{
    "productId": "<PRODUCT_ID>",
    "quantity": 2
  }'
```

## 11. Create Order from Cart

```bash
curl -X POST "$BASE_URL/orders" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -d '{
    "shippingAddress": {
      "line1": "221B Baker Street",
      "city": "London",
      "state": "Greater London",
      "postalCode": "NW1",
      "country": "UK"
    }
  }'
```

## 12. Get My Orders

```bash
curl -X GET "$BASE_URL/orders?page=1&limit=10" \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

## 13. Admin Update Order Status

```bash
curl -X PATCH "$BASE_URL/orders/<ORDER_ID>/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_ACCESS_TOKEN>" \
  -d '{
    "status": "SHIPPED"
  }'
```
