// import { useState } from "react";
// import { calculateOrderTotal, enrichProduct } from "../utils/catalogLogic";

// export default function ProductDetailPage({
//   product,
//   categories,
//   orders,
//   user,
//   draftItems,
//   onAddToDraft,
//   onRemoveDraftItem,
//   onConfirmOrder,
//   onCancelOrder,
//   onGoToLogin,
// }) {
//   const enriched = enrichProduct(product, categories, orders);
//   const firstAvailable = enriched.variants.find((v) => v.quantity > 0);

//   const [selectedVariantId, setSelectedVariantId] = useState(
//     firstAvailable ? firstAvailable.id : null
//   );
//   const [quantity, setQuantity] = useState("1");
//   const [fieldError, setFieldError] = useState("");

//   const imgSrc = enriched.image || "/nofoto.png";

//   const selectedVariant =
//     enriched.variants.find((v) => v.id === selectedVariantId) || null;

//   const alreadyInDraft = selectedVariant
//     ? draftItems
//         .filter((item) => item.variant_id === selectedVariant.id)
//         .reduce((sum, item) => sum + item.quantity, 0)
//     : 0;

//   const availableQty = selectedVariant
//     ? Math.max(0, selectedVariant.quantity - alreadyInDraft)
//     : 0;

//   const handleImageError = (event) => {
//     event.currentTarget.onerror = null;
//     event.currentTarget.src = "/obuv.png";
//   };

//   const handleSelectVariant = (variantId) => {
//     setSelectedVariantId(variantId);
//     setQuantity("1");
//     setFieldError("");
//   };

//   const handleQuantityChange = (event) => {
//     const raw = event.target.value;

//     if (!/^\d*$/.test(raw)) {
//       setFieldError("Введите целое положительное число.");
//       return;
//     }

//     if (raw !== "" && Number(raw) > availableQty) {
//       setFieldError(`Доступно не более ${availableQty} шт.`);
//       return;
//     }

//     setFieldError("");
//     setQuantity(raw);
//   };

//   const handleAddClick = () => {
//     if (!selectedVariant) {
//       setFieldError("Выберите доступный размер.");
//       return;
//     }

//     const parsedQty = Number(quantity);

//     if (!quantity || parsedQty <= 0) {
//       setFieldError("Количество должно быть больше нуля.");
//       return;
//     }

//     if (parsedQty > availableQty) {
//       setFieldError(`Доступно не более ${availableQty} шт.`);
//       return;
//     }

//     onAddToDraft({
//       variant_id: selectedVariant.id,
//       product_id: enriched.id,
//       product_name: enriched.name,
//       manufacturer_name: enriched.manufacturer_name,
//       size: selectedVariant.size,
//       quantity: parsedQty,
//       unit_price: enriched.discountedPrice,
//     });

//     setQuantity("1");
//     setFieldError("");
//   };

//   const draftTotal = calculateOrderTotal(draftItems);

//   return (
//     <div>
//       <div className="detail-grid">
//         <img
//           className="detail-image"
//           src={imgSrc}
//           alt={enriched.name}
//           onError={handleImageError}
//         />

//         <div>
//           <h2 className="product-title">
//             {enriched.manufacturer_name} | {enriched.name}
//           </h2>

//           <div className="product-meta">
//             <span>Категория: {enriched.categoryName}</span>
//             <span>
//               Количество: {enriched.stockLabel} ({enriched.totalStock} шт.)
//             </span>
//             <span>Состав: {enriched.composition}</span>
//             <span>Описание: {enriched.description}</span>
//           </div>

//           <div style={{ margin: "16px 0" }}>
//             {enriched.discountPercent > 0 ? (
//               <div>
//                 <span className="price-old" style={{ marginRight: 8 }}>
//                   {enriched.base_price} ₽
//                 </span>
//                 <span className="price-current">
//                   {enriched.discountedPrice} ₽
//                 </span>
//                 <div className="product-meta">
//                   Скидка −{enriched.discountPercent}%
//                 </div>
//               </div>
//             ) : (
//               <div>
//                 <span className="price-current">{enriched.base_price} ₽</span>
//                 <div className="product-meta">Без скидки</div>
//               </div>
//             )}
//           </div>

//           <div>
//             <strong>Доступные размеры:</strong>
//             <div className="size-buttons">
//               {enriched.variants.map((variant) => {
//                 const isSelected = variant.id === selectedVariantId;
//                 const isOutOfStock = variant.quantity <= 0;

//                 return (
//                   <button
//                     key={variant.id}
//                     type="button"
//                     disabled={isOutOfStock}
//                     className={isSelected ? "size-btn active" : "size-btn"}
//                     onClick={() => handleSelectVariant(variant.id)}
//                   >
//                     {variant.size} ({variant.quantity} шт.)
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {user ? (
//             <div style={{ maxWidth: 280 }}>
//               <label htmlFor="order-qty">
//                 <strong>Количество (доступно: {availableQty} шт.):</strong>
//               </label>
//               <input
//                 id="order-qty"
//                 className="input"
//                 type="text"
//                 value={quantity}
//                 onChange={handleQuantityChange}
//                 disabled={!selectedVariant || availableQty === 0}
//                 style={{ marginTop: 6 }}
//               />

//               {fieldError && (
//                 <div className="field-hint" style={{ color: "var(--danger)" }}>
//                   {fieldError}
//                 </div>
//               )}

//               <button
//                 type="button"
//                 className="btn btn-primary"
//                 onClick={handleAddClick}
//                 disabled={!selectedVariant || availableQty === 0}
//                 style={{ marginTop: 12 }}
//               >
//                 Добавить в заказ
//               </button>
//             </div>
//           ) : (
//             <div className="field-hint" style={{ marginTop: 12 }}>
//               Чтобы оформить заказ,{" "}
//               <button
//                 type="button"
//                 className="btn"
//                 onClick={onGoToLogin}
//                 style={{ marginLeft: 6 }}
//               >
//                 Войдите в систему
//               </button>
//             </div>
//           )}
//         </div>
//       </div>

//       {user && draftItems.length > 0 && (
//         <div style={{ marginTop: 24 }}>
//           <h3>Черновик заказа</h3>
//           <table className="table">
//             <thead>
//               <tr>
//                 <th>Товар</th>
//                 <th>Размер</th>
//                 <th>Кол-во</th>
//                 <th>Цена</th>
//                 <th>Сумма</th>
//                 <th></th>
//               </tr>
//             </thead>
//             <tbody>
//               {draftItems.map((item) => (
//                 <tr key={item.variant_id}>
//                   <td>
//                     {item.manufacturer_name} | {item.product_name}
//                   </td>
//                   <td>{item.size}</td>
//                   <td>{item.quantity}</td>
//                   <td>{item.unit_price} ₽</td>
//                   <td>{item.quantity * item.unit_price} ₽</td>
//                   <td>
//                     <button
//                       type="button"
//                       className="btn btn-danger"
//                       onClick={() => onRemoveDraftItem(item.variant_id)}
//                     >
//                       Убрать
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>

//           <div
//             style={{
//               display: "flex",
//               justifyContent: "space-between",
//               alignItems: "center",
//               marginTop: 14,
//             }}
//           >
//             <strong>Итого: {draftTotal} ₽</strong>
//             <div style={{ display: "flex", gap: 10 }}>
//               <button
//                 type="button"
//                 className="btn btn-danger"
//                 onClick={onCancelOrder}
//               >
//                 Отказаться от заказа
//               </button>
//               <button
//                 type="button"
//                 className="btn btn-primary"
//                 onClick={onConfirmOrder}
//               >
//                 Подтвердить заказ
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }







import { useCallback, useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { createOrder, fetchProductById } from '../services/api';

export default function ProductDetailPage({
  productId,
  user,
  onBack,
  onOrderCreated,
}) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [quantity, setQuantity] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const loadProduct = useCallback(async () => {
    if (!productId) {
      setLoadError('Товар не выбран.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');

    try {
      const data = await fetchProductById(productId);
      setProduct(data);
    } catch (err) {
      setLoadError(err.message || 'Не удалось загрузить товар.');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleOrderSubmit = async (event) => {
    event.preventDefault();
    if (!product || submitting) return;

    setSubmitError('');

    const stock = Number(product.stock ?? 0);
    if (stock <= 0) {
      setSubmitError('Товар отсутствует на складе.');
      return;
    }

    const parsedQty = Number(quantity);
    if (
      !Number.isInteger(parsedQty) ||
      parsedQty < 1 ||
      parsedQty > stock
    ) {
      setSubmitError(`Введите целое количество от 1 до ${stock}.`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrder({
        productId: product.id,
        quantity: parsedQty,
      });

      const updatedProduct = await fetchProductById(product.id);
      setProduct(updatedProduct);
      setQuantity('1');

      onOrderCreated?.(
        `Заказ №${created.id} успешно оформлен (${parsedQty} шт.).`
      );
    } catch (err) {
      setSubmitError(err.message || 'Не удалось оформить заказ.');
    } finally {
      setSubmitting(false);
    }
  };

  const stock = Number(product?.stock ?? 0);
  const isOutOfStock = stock <= 0;

  return (
    <section className="panel">
      <div className="page-bar">
        <button type="button" className="btn" onClick={onBack}>
          Назад
        </button>
        <h2>Карточка товара</h2>
      </div>

      {loading && <p>Загрузка...</p>}

      {!loading && loadError && <p className="field-error">{loadError}</p>}

      {!loading && !loadError && product && (
        <>
          <ProductCard product={product} isDetail />

          {user && (
            <form
              onSubmit={handleOrderSubmit}
              className="panel"
              style={{ marginTop: '16px' }}
            >
              <h3>Оформление заказа</h3>

              {isOutOfStock ? (
                <p className="field-error">
                  Товара нет в наличии, оформление заказа недоступно.
                </p>
              ) : (
                <div className="toolbar">
                  <label htmlFor="order-quantity">Количество:</label>
                  <input
                    id="order-quantity"
                    type="number"
                    className="input"
                    min={1}
                    max={stock}
                    step={1}
                    value={quantity}
                    disabled={submitting || isOutOfStock}
                    onChange={(event) => {
                      setQuantity(event.target.value);
                      setSubmitError('');
                    }}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting || isOutOfStock}
                  >
                    {submitting ? 'Загрузка...' : 'Оформить заказ'}
                  </button>
                </div>
              )}

              {submitError && <p className="field-error">{submitError}</p>}
            </form>
          )}
        </>
      )}
    </section>
  );
}