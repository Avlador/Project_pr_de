import { useState } from "react";
import { calculateOrderTotal } from "../utils/catalogLogic";

function DeleteItemCell({ isConfirming, onStart, onConfirm, onCancel }) {
  if (!isConfirming) {
    return (
      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
        <button type="button" className="btn btn-danger" onClick={onStart}>
          Удалить позицию
        </button>
      </td>
    );
  }

  return (
    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
      <div
        className="header-actions"
        style={{ justifyContent: "flex-end", flexWrap: "nowrap" }}
      >
        <span className="field-hint" style={{ color: "var(--danger)" }}>
          Необратимо (остаток вернётся):
        </span>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>
          Подтвердить
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Отмена
        </button>
      </div>
    </td>
  );
}

function OrderItemRow({
  item,
  isAdmin,
  isConfirming,
  onStartDelete,
  onConfirmDelete,
  onCancelDelete,
}) {
  return (
    <tr>
      <td>
        {item.manufacturer_name} | {item.product_name}
      </td>
      <td>{item.size}</td>
      <td>{item.quantity}</td>
      <td>{item.unit_price} ₽</td>
      <td>{item.quantity * item.unit_price} ₽</td>
      {isAdmin && (
        <DeleteItemCell
          isConfirming={isConfirming}
          onStart={onStartDelete}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      )}
    </tr>
  );
}

function OrderCard({
  order,
  isAdmin,
  pendingDelete,
  setPendingDelete,
  onUpdateDate,
  onDeleteOrder,
  onDeleteItem,
}) {
  return (
    <div className="panel">
      <div className="page-bar">
        <div>
          <strong>Заказ №{order.id}</strong> — {order.client_full_name}
          <div className="field-hint">
            Итоговая сумма: <strong>{calculateOrderTotal(order.items)} ₽</strong>
          </div>
        </div>

        <div className="header-actions">
          {isAdmin ? (
            <input
              type="date"
              className="input"
              style={{ width: 160 }}
              value={order.order_date}
              onChange={(e) => onUpdateDate(order.id, e.target.value)}
            />
          ) : (
            <span>Дата: {order.order_date}</span>
          )}

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDeleteOrder(order.id)}
          >
            Удалить заказ
          </button>
        </div>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Модель</th>
            <th>Размер</th>
            <th>Кол-во</th>
            <th>Цена</th>
            <th>Сумма</th>
            {isAdmin && <th />}
          </tr>
        </thead>
        <tbody>
          {order.items.length === 0 ? (
            <tr>
              <td colSpan={isAdmin ? 6 : 5}>В заказе нет позиций</td>
            </tr>
          ) : (
            order.items.map((item) => (
              <OrderItemRow
                key={item.id}
                item={item}
                isAdmin={isAdmin}
                isConfirming={
                  pendingDelete?.orderId === order.id &&
                  pendingDelete?.itemId === item.id
                }
                onStartDelete={() =>
                  setPendingDelete({ orderId: order.id, itemId: item.id })
                }
                onConfirmDelete={() => {
                  onDeleteItem(order.id, item.id);
                  setPendingDelete(null);
                }}
                onCancelDelete={() => setPendingDelete(null)}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function OrdersPage({
  orders,
  products,
  users,
  user,
  targetClient,
  onSelectProductForOrder,
  onDeleteOrder,
  onUpdateDate,
  onDeleteItem,
}) {
  const isAdmin = user.role_code === "admin";
  const clients = users.filter((item) => item.role_code === "client");

  const defaultClientId =
    targetClient?.role_code === "client"
      ? targetClient.id
      : clients[0]?.id ?? user.id;

  const [clientId, setClientId] = useState(defaultClientId);
  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  const selectedClient =
    users.find((item) => item.id === Number(clientId)) || user;

  const query = search.trim().toLowerCase();
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(query)
  );

  return (
    <div>
      <div className="panel">
        <h3 style={{ marginTop: 0 }}>Добавить новый заказ</h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "260px 1fr",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <select
            className="select"
            value={clientId}
            onChange={(e) => setClientId(Number(e.target.value))}
          >
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                Клиент: {client.full_name}
              </option>
            ))}
          </select>

          <input
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск товара по наименованию..."
          />
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>Товар</th>
              <th>Остаток</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={3}>Товары не найдены</td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const totalStock = product.variants.reduce(
                  (sum, variant) => sum + variant.quantity,
                  0
                );

                return (
                  <tr key={product.id}>
                    <td>
                      {product.manufacturer_name} | {product.name}
                    </td>
                    <td>{totalStock} шт.</td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={totalStock === 0}
                        onClick={() =>
                          onSelectProductForOrder(selectedClient, product.id)
                        }
                      >
                        Выбрать размер
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {orders.length === 0 ? (
        <div className="panel">Заказов пока нет.</div>
      ) : (
        orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            isAdmin={isAdmin}
            pendingDelete={pendingDelete}
            setPendingDelete={setPendingDelete}
            onUpdateDate={onUpdateDate}
            onDeleteOrder={onDeleteOrder}
            onDeleteItem={onDeleteItem}
          />
        ))
      )}
    </div>
  );
}