// export default function ProductCard({ product, onSelect, isDetail = false }) {
//   const imgSrc = product.image || "/nofoto.png";

//   const cardClass = [
//     "product-card",
//     product.isLowStock && "low-stock",
//     isDetail && "product-card-detail",
//   ]
//     .filter(Boolean)
//     .join(" ");

//   const handleImageError = (event) => {
//     event.currentTarget.onerror = null;
//     event.currentTarget.src = "/obuv.png";
//   };

//   return (
//     <article className={cardClass} onClick={() => onSelect?.(product.id)}>
//       <img
//         className="product-thumb"
//         src={imgSrc}
//         alt={product.name}
//         onError={handleImageError}
//       />

//       <div>
//         <h3 className="product-title">
//           {product.manufacturer_name} | {product.name}
//         </h3>
//         <div className="product-meta">
//           <span>Категория: {product.categoryName}</span>
//           <span>
//             Количество: {product.stockLabel} ({product.totalStock} шт.)
//           </span>
//           <span>Состав: {product.composition}</span>
//         </div>
//       </div>

//       <div className="product-price-col">
//         {product.discountPercent > 0 ? (
//           <>
//             <span className="price-old">{product.base_price} ₽</span>
//             <span className="price-current">{product.discountedPrice} ₽</span>
//             <span className="product_meta">
//               Скидка −{product.discountPercent}%
//             </span>
//           </>
//         ) : (
//           <>
//             <span className="price-current">{product.base_price} ₽</span>
//             <span className="product-meta">Без скидки</span>
//           </>
//         )}
//       </div>
//     </article>
//   );
// }


import {
  formatPrice,
  getProductImageSrc,
  getStockStatus,
  isLowStock,
} from '../utils/catalogLogic';

export default function ProductCard({ product, onSelect, isDetail = false }) {
  if (!product) return null;

  const categoryName = product.Category?.name || 'Без категории';
  const manufacturerName = product.manufacturerName || 'Не указан';
  const composition = product.composition?.trim();
  const stock = Number(product.stock ?? 0);
  const stockStatus = getStockStatus(stock);
  const lowStock = isLowStock(stock);

  const discountPercent = Number(product.discountPercent ?? 0);
  const hasDiscount = discountPercent > 0;
  const basePrice = Number(product.price ?? 0);
  const finalPrice = Number(product.finalPrice ?? basePrice);

  const rawImage =
    product.image || product.imageUrl || product.image_url || product.photo;

  const cardClassName = [
    'product-card',
    isDetail ? 'product-card-detail' : '',
    lowStock ? 'low-stock card-low-stock' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleImageError = (event) => {
    const img = event.currentTarget;

    if (!img.dataset.fallbackStep && rawImage) {
      img.dataset.fallbackStep = 'obuv';
      img.src = '/obuv.png';
      return;
    }

    if (img.dataset.fallbackStep === 'nofoto') return;
    img.dataset.fallbackStep = 'nofoto';
    img.src = '/nofoto.png';
  };

  const handleKeyDown = (event) => {
    if (!onSelect) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(product.id);
    }
  };

  return (
    <article
      className={cardClassName}
      onClick={onSelect ? () => onSelect(product.id) : undefined}
      onKeyDown={onSelect ? handleKeyDown : undefined}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      style={onSelect ? { cursor: 'pointer' } : undefined}
    >
      <img
        className="product-thumb"
        src={getProductImageSrc(rawImage)}
        alt={product.name}
        onError={handleImageError}
      />

      <div>
        <h3 className="product-title">
          {categoryName} | {product.name}
        </h3>
        <p className="product-meta">Производитель: {manufacturerName}</p>
        {composition && (
          <p className="product-meta">Состав: {composition}</p>
        )}
        <p className="product-meta">
          Остаток на складе: {stock} шт. ({stockStatus})
        </p>
      </div>

      <div className="price-box">
        {hasDiscount && (
          <>
            <div className="price-old">{formatPrice(basePrice)}</div>
            <div className="product-meta">Скидка {discountPercent}%</div>
          </>
        )}
        <div className="price-current">{formatPrice(finalPrice)}</div>
      </div>
    </article>
  );
}