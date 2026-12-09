export default function ProductCard({ product, onSelect, isDetail = false }) {
  const imgSrc = product.image || "/nofoto.png";

  const cardClass = [
    "product-card",
    product.isLowStock && "low-stock",
    isDetail && "product-card-detail",
  ]
    .filter(Boolean)
    .join(" ");

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = "/obuv.png";
  };

  return (
    <article className={cardClass} onClick={() => onSelect?.(product.id)}>
      <img
        className="product-thumb"
        src={imgSrc}
        alt={product.name}
        onError={handleImageError}
      />

      <div>
        <h3 className="product-title">
          {product.manufacturer_name} | {product.name}
        </h3>
        <div className="product-meta">
          <span>Категория: {product.categoryName}</span>
          <span>
            Количество: {product.stockLabel} ({product.totalStock} шт.)
          </span>
          <span>Состав: {product.composition}</span>
        </div>
      </div>

      <div className="product-price-col">
        {product.discountPercent > 0 ? (
          <>
            <span className="price-old">{product.base_price} ₽</span>
            <span className="price-current">{product.discountedPrice} ₽</span>
            <span className="product_meta">
              Скидка −{product.discountPercent}%
            </span>
          </>
        ) : (
          <>
            <span className="price-current">{product.base_price} ₽</span>
            <span className="product-meta">Без скидки</span>
          </>
        )}
      </div>
    </article>
  );
}