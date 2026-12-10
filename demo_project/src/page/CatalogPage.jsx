// import { useState } from "react";
// import { enrichProduct } from "../utils/catalogLogic";
// import ProductCard from "../components/ProductCard";

// export default function CatalogPage({ products, categories, orders, user, onSelect }) {
//   const [search, setSearch] = useState("");
//   const [categoryId, setCategoryId] = useState("");
//   const [sortOrder, setSortOrder] = useState("");

//   const enrichedProducts = products.map((item) =>
//     enrichProduct(item, categories, orders)
//   );

//   const visibleProducts = enrichedProducts
//     .filter((item) => {
//       if (categoryId && String(item.category_id) !== categoryId) {
//         return false;
//       }
//       const query = search.trim().toLowerCase();
//       if (!query) {
//         return true;
//       }
//       return (
//         item.name.toLowerCase().includes(query) ||
//         item.description.toLowerCase().includes(query)
//       );
//     })
//     .sort((a, b) => {
//       if (sortOrder === "price_asc") {
//         return a.discountedPrice - b.discountedPrice;
//       }
//       if (sortOrder === "price_desc") {
//         return b.discountedPrice - a.discountedPrice;
//       }
//       return 0;
//     });

//   return (
//     <div>
//       {user && (
//         <div className="toolbar">
//           <input
//             className="input"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Поиск..."
//           />

//           <select
//             className="input"
//             value={categoryId}
//             onChange={(e) => setCategoryId(e.target.value)}
//           >
//             <option value="">Все категории</option>
//             {categories.map((c) => (
//               <option key={c.id} value={c.id}>
//                 {c.name}
//               </option>
//             ))}
//           </select>

//           <select
//             className="input"
//             value={sortOrder}
//             onChange={(e) => setSortOrder(e.target.value)}
//           >
//             <option value="">Без сортировки</option>
//             <option value="price_asc">Цена: по возр.</option>
//             <option value="price_desc">Цена: по убыв.</option>
//           </select>
//         </div>
//       )}

//       <div className="catalog-list">
//         {visibleProducts.map((product) => (
//           <ProductCard key={product.id} product={product} onSelect={onSelect}/>
//         ))}
//       </div>
//     </div>
//   );
// }



import { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { fetchCategories, fetchProducts } from '../services/api';

export default function CatalogPage({ user, refreshKey, onSelectProduct }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setSearch('');
      setDebouncedSearch('');
      setCategoryId('');
      setSort('');
    }
  }, [user]);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timerId);
  }, [search]);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await fetchCategories();
        if (active) {
          setCategories(Array.isArray(data) ? data : []);
        }
      } catch {
        if (active) {
          setCategories([]);
        }
      }
    }

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError('');

      try {
        const params = user
          ? { search: debouncedSearch, categoryId, sort }
          : {};
        const data = await fetchProducts(params);

        if (active) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Не удалось загрузить каталог товаров.');
          setProducts([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, [user, debouncedSearch, categoryId, sort, refreshKey]);

  return (
    <section className="panel">
      <div className="page-bar">
        <h2>Каталог товаров</h2>
      </div>

      {user && (
        <div className="toolbar">
          <input
            type="text"
            className="input"
            placeholder="Поиск по названию, производителю, составу..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            className="input"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">Все категории</option>
            {categories.map((category) => (
              <option key={category.id} value={String(category.id)}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            className="input"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="">Без сортировки</option>
            <option value="price_asc">Цена: по возрастанию</option>
            <option value="price_desc">Цена: по убыванию</option>
          </select>
        </div>
      )}

      {loading && <p>Загрузка...</p>}

      {!loading && error && <p className="field-error">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="product-meta">Товары не найдены.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="catalog-list">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}