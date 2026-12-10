// import { useEffect, useState } from "react";
// import rawMockData from "./data/mockData.json";
// import { localStor, saveStore } from "./services/storage";
// import CatalogPage from "./page/CatalogPage";
// import ProductDetailPage from "./page/ProductDetailPage";
// import OrdersPage from "./page/OrdersPage";

// const NOTICE_ICONS = {
//   info: "i",
//   warning: "!",
//   error: "X",
// };

// // Выберите ваш вариант: "variantA" (обувь) или "variantB" (спортинвентарь)
// const ACTIVE_VARIANT = "variantA";
// const STORAGE_KEY = `pr_de_state_${ACTIVE_VARIANT}`;

// const initialDataset = rawMockData[ACTIVE_VARIANT];
// const COMPANY_NAME = initialDataset.companyName;

// const PAGE_TITLES = {
//   catalog: `${COMPANY_NAME} — ${initialDataset.catalogTitle}`,
//   detail: `${COMPANY_NAME} — Карточка товара`,
//   login: `${COMPANY_NAME} — Авторизация`,
//   orders: `${COMPANY_NAME} — Управление заказами`,
// };

// export default function App() {
//   const [initialState] = useState(() =>
//     localStor(STORAGE_KEY, {
//       products: initialDataset.products,
//       orders: initialDataset.orders,
//     })
//   );

//   // Основные данные приложения (синхронизируются с localStorage)
//   const [products, setProducts] = useState(initialState.products);
//   const [orders, setOrders] = useState(initialState.orders);
//   const users = initialDataset.users;
//   const categories = initialDataset.categories;

//   // Текущий авторизованный пользователь (null = Гость)
//   const [user, setUser] = useState(null);
//   const [loginInput, setLoginInput] = useState("");

//   // Многоэкранная навигация: "catalog" | "detail" | "login" | "orders"
//   const [screen, setScreen] = useState("catalog");
//   const [prevScreen, setPrevScreen] = useState("catalog");
//   const [selectedProductId, setSelectedProductId] = useState(null);

//   // Черновик текущего заказа и клиент, на которого он оформляется
//   const [draftItems, setDraftItems] = useState([]);
//   const [targetClient, setTargetClient] = useState(null);

//   // Единое уведомление (type: "info" | "warning" | "error")
//   const [notice, setNotice] = useState(null);

//   // 1. Динамический заголовок вкладки браузера
//   useEffect(() => {
//     document.title = PAGE_TITLES[screen] || COMPANY_NAME;
//   }, [screen]);

//   // 2. Сохранение товаров и заказов в localStorage при любых изменениях
//   useEffect(() => {
//     saveStore(STORAGE_KEY, { products, orders });
//   }, [products, orders]);

//   // Навигация между экранами с запоминанием предыдущего экрана для кнопки «Назад»
//   const navigateTo = (nextScreen) => {
//     setPrevScreen(screen);
//     setScreen(nextScreen);
//   };

//   const handleBack = () => {
//     if (prevScreen && prevScreen !== screen) {
//       setScreen(prevScreen);
//     } else {
//       setScreen("catalog");
//     }
//   };

//   // Авторизация только по логину (без пароля)
//   const handleLogin = (event) => {
//     event.preventDefault();
//     const cleanedLogin = loginInput.trim();
//     const foundUser = users.find((item) => item.login === cleanedLogin);

//     if (!foundUser) {
//       setNotice({
//         type: "error",
//         title: "Ошибка авторизации",
//         message: "Пользователь с таким логином не найден.",
//       });
//       return;
//     }

//     setUser(foundUser);
//     setTargetClient(foundUser);
//     setLoginInput("");
//     setScreen("catalog");
//     setNotice({
//       type: "info",
//       title: "Вход выполнен",
//       message: `Добро пожаловать, ${foundUser.full_name} (${foundUser.role_name}).`,
//     });
//   };

//   // Выход из аккаунта и сброс фильтров
//   const handleLogout = () => {
//     setUser(null);
//     setTargetClient(null);
//     setDraftItems([]);
//     setScreen("catalog");
//   };

//   // Подтверждение заказа и списание остатков в массиве products
//   const handleConfirmOrder = () => {
//     const orderOwner = targetClient || user;
//     if (!orderOwner || draftItems.length === 0) {
//       return;
//     }

//     const nextOrderId =
//       orders.length > 0
//         ? Math.max(...orders.map((order) => order.id)) + 1
//         : 1;

//     const newOrder = {
//       id: nextOrderId,
//       user_id: orderOwner.id,
//       client_full_name: orderOwner.full_name,
//       order_date: new Date().toISOString().slice(0, 10),
//       items: draftItems.map((item, index) => ({
//         id: Date.now() + index,
//         variant_id: item.variant_id,
//         product_id: item.product_id,
//         product_name: item.product_name,
//         manufacturer_name: item.manufacturer_name,
//         size: item.size,
//         quantity: item.quantity,
//         unit_price: item.unit_price,
//       })),
//     };

//     setProducts((prevProducts) =>
//       prevProducts.map((product) => ({
//         ...product,
//         variants: product.variants.map((variant) => {
//           const orderedQty = draftItems
//             .filter((item) => item.variant_id === variant.id)
//             .reduce((sum, item) => sum + item.quantity, 0);

//           if (orderedQty === 0) {
//             return variant;
//           }

//           return {
//             ...variant,
//             quantity: Math.max(0, variant.quantity - orderedQty),
//           };
//         }),
//       }))
//     );

//     setOrders((prev) => [newOrder, ...prev]);
//     setDraftItems([]);
//     setTargetClient(user);
//     setScreen("catalog");
//     setNotice({
//       type: "info",
//       title: "Заказ оформлен",
//       message: `Заказ №${newOrder.id} успешно сохранён.`,
//     });
//   };

//   const canManageOrders =
//     user !== null &&
//     (user.role_code === "manager" || user.role_code === "admin");
// const handleAddToDraft = (newItem) => {
//     setDraftItems((prev) => {
//       const existing = prev.find(
//         (item) => item.variant_id === newItem.variant_id
//       );

//       if (existing) {
//         return prev.map((item) => {
//           if (item.variant_id !== newItem.variant_id) {
//             return item;
//           }
//           return {
//             ...item,
//             quantity: item.quantity + newItem.quantity,
//           };
//         });
//       }

//       return [...prev, newItem];
//     });
//   };

//   const handleRemoveDraftItem = (variantId) => {
//     setDraftItems((prev) =>
//       prev.filter((item) => item.variant_id !== variantId)
//     );
//   };

//   const handleCancelOrder = () => {
//     setDraftItems([]);
//     setNotice({
//       type: "warning",
//       title: "Заказ отменён",
//       message: "Черновик заказа очищен.",
//     });
//   };

//   const selectedProduct =
//     products.find((item) => item.id === selectedProductId) || null;

//     // Возврат списанных остатков в каталог при удалении заказа или позиции
//   const restoreStock = (items) => {
//     setProducts((prevProducts) =>
//       prevProducts.map((product) => ({
//         ...product,
//         variants: product.variants.map((variant) => {
//           const returnedQty = items
//             .filter((item) => item.variant_id === variant.id)
//             .reduce((sum, item) => sum + item.quantity, 0);

//           if (returnedQty === 0) {
//             return variant;
//           }

//           return {
//             ...variant,
//             quantity: variant.quantity + returnedQty,
//           };
//         }),
//       }))
//     );
//   };

//   const handleSelectProductForOrder = (client, productId) => {
//     setTargetClient(client);
//     setSelectedProductId(productId);
//     navigateTo("detail");
//   };

//   const handleDeleteOrder = (orderId) => {
//     const targetOrder = orders.find((order) => order.id === orderId);
//     if (!targetOrder) {
//       return;
//     }

//     restoreStock(targetOrder.items);
//     setOrders((prev) => prev.filter((order) => order.id !== orderId));
//     setNotice({
//       type: "warning",
//       title: "Заказ удалён",
//       message: `Заказ №${orderId} удалён, остатки возвращены в каталог.`,
//     });
//   };

//   const handleUpdateOrderDate = (orderId, newDate) => {
//     if (user?.role_code !== "admin" || !newDate) {
//       return;
//     }

//     setOrders((prev) =>
//       prev.map((order) => {
//         if (order.id !== orderId) {
//           return order;
//         }
//         return {
//           ...order,
//           order_date: newDate,
//         };
//       })
//     );
//   };

//   const handleDeleteOrderItem = (orderId, itemId) => {
//     if (user?.role_code !== "admin") {
//       return;
//     }

//     const targetOrder = orders.find((order) => order.id === orderId);
//     const targetItem = targetOrder?.items.find((item) => item.id === itemId);
//     if (!targetItem) {
//       return;
//     }

//     restoreStock([targetItem]);
//     setOrders((prev) =>
//       prev.map((order) => {
//         if (order.id !== orderId) {
//           return order;
//         }
//         return {
//           ...order,
//           items: order.items.filter((item) => item.id !== itemId),
//         };
//       })
//     );

//     setNotice({
//       type: "info",
//       title: "Позиция удалена",
//       message: `${targetItem.product_name} (${targetItem.size}) возвращена в остатки.`,
//     });
//   };

//   return (
//     <div>
//       {/* Шапка приложения: логотип, название, кнопки ролей и ФИО в правом верхнем углу */}
//       <header className="app-header">
//         <div
//           className="brand"
//           onClick={() => navigateTo("catalog")}
//         >
//           <img
//             src="/logo.png"
//             alt="Логотип"
//             style={{ width: "100px", height: "100px" }}
//           />
//           <div>
//             <div className="brand-title">{COMPANY_NAME}</div>
//             <div className="brand-subtitle">Система оформления заказов</div>
//           </div>
//         </div>

//         <div className="header-actions">
//           {canManageOrders && (
//             <button
//               type="button"
//               className="btn"
//               onClick={() => navigateTo("orders")}
//             >
//               Заказы
//             </button>
//           )}

//           {user ? (
//             <>
//               <div className="user-badge">
//                 <div className="user-fio">{user.full_name}</div>
//                 <div className="user-role">{user.role_name}</div>
//               </div>
//               <button
//                 type="button"
//                 className="btn"
//                 onClick={handleLogout}
//               >
//                 Выйти
//               </button>
//             </>
//           ) : (
//             <button
//               type="button"
//               className="btn btn-primary"
//               onClick={() => navigateTo("login")}
//             >
//               Войти
//             </button>
//           )}
//         </div>
//       </header>

//       <main className="container">
//         {notice && (
//           <div className={`notice notice-${notice.type}`}>
//             <div className="notice-body">
//               <span className="notice-icon">{NOTICE_ICONS[notice.type] || "ℹ"}</span>
//               <div>
//               <strong>{notice.title}: </strong>
//               <span>{notice.message}</span>
//               </div>
//             </div>
//             <button
//               type="button"
//               className="btn"
//               onClick={() => setNotice(null)}
//             >
//               Закрыть
//             </button>
//           </div>
//         )}

//         {/* Экран 1: Авторизация */}
//         {screen === "login" && (
//           <div className="panel login-box">
//             <div className="page-bar">
//               <h1>Авторизация</h1>
//               <button
//                 type="button"
//                 className="btn"
//                 onClick={handleBack}
//               >
//                 ← Назад
//               </button>
//             </div>
//             <form onSubmit={handleLogin}>
//               <label htmlFor="login-input">
//                 <strong>Логин пользователя:</strong>
//               </label>
//               <input
//                 id="login-input"
//                 className="input"
//                 value={loginInput}
//                 onChange={(event) => setLoginInput(event.target.value)}
//                 placeholder="Например: client1, manager1, admin1"
//               />
//               <button
//                 type="submit"
//                 className="btn btn-primary"
//                 style={{ width: "100%", marginTop: 12 }}
//               >
//                 Войти
//               </button>
//             </form>
//           </div>
//         )}

//         {/* Экран 2: Главный каталог */}
//         {screen === "catalog" && (
//           <div>
//             <div className="page-bar">
//               <h1>{initialDataset.catalogTitle}</h1>
//             </div>

//             <CatalogPage
//               key={user ? user.id : "guest"}
//               products={products}
//               categories={categories}
//               orders={orders}
//               user={user}
//               onSelect={(id) => {
//                 setSelectedProductId(id);
//                 navigateTo("detail");
//               }}
//             />
//           </div>
//         )}

//         {/* Экран 3: Карточка просмотра товара */}
//         {screen === "detail" && selectedProduct &&(
//           <div className="panel">
//             <div className="page-bar">
//               <h1>Карточка товара (ID: {selectedProductId})</h1>
//               <button
//                 type="button"
//                 className="btn"
//                 onClick={handleBack}
//               >
//                 ← Назад
//               </button>
//             </div>
//             <ProductDetailPage
//               key={selectedProduct.id}
//               product={selectedProduct}
//               categories={categories}
//               orders={orders}
//               user={user}
//               draftItems={draftItems}
//               onAddToDraft={handleAddToDraft}
//               onRemoveDraftItem={handleRemoveDraftItem}
//               onConfirmOrder={handleConfirmOrder}
//               onCancelOrder={handleCancelOrder}
//               onGoToLogin={() => navigateTo("login")}
//             />
//             {/* TODO: подключите компонент ProductDetailView */}
//           </div>
//         )}

//         {/* Экран 4: Управление заказами (Менеджер / Администратор) */}
//         {screen === "orders" && canManageOrders && (
//           <div className="panel">
//             <div className="page-bar">
//               <h1>Управление заказами ({user.role_name})</h1>
//               <button
//                 type="button"
//                 className="btn"
//                 onClick={handleBack}
//               >
//                 ← Назад
//               </button>
//             </div>
//             <OrdersPage
//               orders={orders}
//               products={products}
//               users={users}
//               user={user}
//               targetClient={targetClient}
//               onSelectProductForOrder={handleSelectProductForOrder}
//               onDeleteOrder={handleDeleteOrder}
//               onUpdateDate={handleUpdateOrderDate}
//               onDeleteItem={handleDeleteOrderItem}/>
//             {/* TODO: подключите компонент OrdersView */}
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }






import { useState } from 'react';
import NoticeBanner from './components/NoticeBanner';
import CatalogPage from './page/CatalogPage';
import OrdersPage from './page/OrdersPage';
import ProductDetailPage from './page/ProductDetailPage';
import { loginUser } from './services/api';
import {
  clearStoredUser,
  getStoredUser,
  saveStoredUser,
} from './services/storage';
import { getRoleLabel } from './utils/catalogLogic';

export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [page, setPage] = useState(() => (getStoredUser() ? 'catalog' : 'login'));
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [loginInput, setLoginInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [notice, setNotice] = useState('');
  const [catalogRefreshKey, setCatalogRefreshKey] = useState(0);

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    const trimmedLogin = loginInput.trim();

    if (!trimmedLogin) {
      setLoginError('Введите логин.');
      return;
    }

    setLoginLoading(true);
    setLoginError('');

    try {
      const loggedUser = await loginUser(trimmedLogin);
      saveStoredUser(loggedUser);
      setUser(loggedUser);
      setLoginInput('');
      setPage('catalog');
      setNotice(`Добро пожаловать, ${loggedUser.fullName}!`);
    } catch (err) {
      setLoginError(err.message || 'Не удалось выполнить вход.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleGuestMode = () => {
    clearStoredUser();
    setUser(null);
    setLoginError('');
    setNotice('');
    setSelectedProductId(null);
    setPage('catalog');
  };

  const handleLogout = () => {
    clearStoredUser();
    setUser(null);
    setSelectedProductId(null);
    setNotice('');
    setLoginError('');
    setPage('login');
  };

  const handleSelectProduct = (productId) => {
    setSelectedProductId(productId);
    setPage('detail');
  };

  const handleOrderCreated = (message) => {
    setCatalogRefreshKey((prev) => prev + 1);
    setNotice(message);
  };

  const handleOrdersChanged = () => {
    setCatalogRefreshKey((prev) => prev + 1);
  };

  return (
    <div>
      <header className="app-header">
        <div
          className="brand"
          onClick={() => {
            if (page !== 'login') {
              setPage('catalog');
            }
          }}
          style={page !== 'login' ? { cursor: 'pointer' } : undefined}
        >
          <img src="/logo.png" alt="Логотип" />
          <span>Магазин товаров</span>
        </div>

        {page !== 'login' && (
          <div className="header-actions">
            {user ? (
              <>
                <button
                  type="button"
                  className={page === 'orders' ? 'btn btn-primary' : 'btn'}
                  onClick={() => setPage('orders')}
                >
                  Заказы
                </button>

                <span className="user-badge">
                  {user.fullName} ({getRoleLabel(user.role)})
                </span>

                <button type="button" className="btn" onClick={handleLogout}>
                  Выйти
                </button>
              </>
            ) : (
              <>
                <span className="user-badge">Гость</span>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setPage('login')}
                >
                  Войти
                </button>
              </>
            )}
          </div>
        )}
      </header>

      <main className="container">
        {notice && (
          <NoticeBanner message={notice} onClose={() => setNotice('')} />
        )}

        {page === 'login' && (
          <section className="panel login-box">
            <h2>Вход в систему</h2>
            <form onSubmit={handleLoginSubmit}>
              <input
                type="text"
                className="input"
                placeholder="Введите логин"
                value={loginInput}
                disabled={loginLoading}
                onChange={(event) => {
                  setLoginInput(event.target.value);
                  setLoginError('');
                }}
              />

              {loginError && <p className="field-error">{loginError}</p>}

              <div className="toolbar" style={{ marginTop: '12px' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loginLoading}
                >
                  {loginLoading ? 'Загрузка...' : 'Войти'}
                </button>

                <button
                  type="button"
                  className="btn"
                  disabled={loginLoading}
                  onClick={handleGuestMode}
                >
                  Войти как гость
                </button>
              </div>
            </form>
          </section>
        )}

        {page === 'catalog' && (
          <CatalogPage
            user={user}
            refreshKey={catalogRefreshKey}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {page === 'detail' && (
          <ProductDetailPage
            productId={selectedProductId}
            user={user}
            onBack={() => setPage('catalog')}
            onOrderCreated={handleOrderCreated}
          />
        )}

        {page === 'orders' && user && (
          <OrdersPage
            user={user}
            onBack={() => setPage('catalog')}
            onOrdersChanged={handleOrdersChanged}
            onNotify={setNotice}
          />
        )}
      </main>
    </div>
  );
}