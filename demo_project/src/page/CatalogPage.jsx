import { useState } from "react";
import { enrichProduct } from "../utils/catalogLogic";
import ProductCard from "../components/ProductCard";

export default function CatalogPage({ products, categories, orders, user, onSelect }) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sortOrder, setSortOrder] = useState("");

  const enrichedProducts = products.map((item) =>
    enrichProduct(item, categories, orders)
  );

  const visibleProducts = enrichedProducts
    .filter((item) => {
      if (categoryId && String(item.category_id) !== categoryId) {
        return false;
      }
      const query = search.trim().toLowerCase();
      if (!query) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      if (sortOrder === "price_asc") {
        return a.discountedPrice - b.discountedPrice;
      }
      if (sortOrder === "price_desc") {
        return b.discountedPrice - a.discountedPrice;
      }
      return 0;
    });

  return (
    <div>
      {user && (
        <div className="toolbar">
          <input
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск..."
          />

          <select
            className="input"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className="input"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="">Без сортировки</option>
            <option value="price_asc">Цена: по возр.</option>
            <option value="price_desc">Цена: по убыв.</option>
          </select>
        </div>
      )}

      <div className="catalog-list">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} onSelect={onSelect}/>
        ))}
      </div>
    </div>
  );
}