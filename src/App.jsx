import { useEffect, useState } from "react";

const categories = [
  {
    id: "phones",
    name: "Smartphones",
    image: "IMG_427c8079-d9e3-4391-ab97-39c15c83cb9b - Copy.jpg",
    alt: "Smartphone",
  },
  {
    id: "audio",
    name: "Audio & Earbuds",
    image: "IMG_a701459a-6f0e-43b8-8697-78d74281c882.jpg",
    alt: "Wireless earbuds",
  },
  {
    id: "watches",
    name: "Smart Watches",
    image: "IMG_ff3d7726-c84e-4bfa-a32f-1b8d5922a8fb - Copy.jpg",
    alt: "Smart watch",
  },
  {
    id: "accessories",
    name: "Accessories",
    image: "IMG_29ff1150-d769-482d-b1eb-34844d3d7152.jpg",
    alt: "Mobile accessories",
  },
];

const products = [
  {
    id: "iphone",
    category: "phones",
    brand: "APPLE",
    name: "iPhone Series",
    image: "IMG_7a3dea60-0f1f-41b1-9bef-a19570022cde.jpg",
    alt: "Premium iPhone-style smartphone",
    featured: true,
  },
  {
    id: "android",
    category: "phones",
    brand: "SMARTPHONES",
    name: "Android Phones",
    image: "IMG_cee7b941-1fc0-4262-a3c8-8a00b657b51d.jpg",
    alt: "Android smartphone",
  },
  {
    id: "earbuds",
    category: "audio",
    brand: "WIRELESS AUDIO",
    name: "Wireless Earbuds",
    image: "IMG_845be9b3-cc38-47a5-9fd9-4cc77cebb8e6.jpg",
    alt: "Wireless earbuds",
  },
  {
    id: "smart-watch",
    category: "watches",
    brand: "WEARABLE TECH",
    name: "Smart Watches",
    image: "IMG_2f57fdce-ad46-441f-ac96-a98aa8f3b461 - Copy.jpg",
    alt: "Smart watch",
  },
  {
    id: "accessories",
    category: "accessories",
    brand: "ACCESSORIES",
    name: "Phone Accessories",
    image: "IMG_fe5c0d50-7a90-4178-b175-310d3a40e5ed.jpg",
    alt: "Phone accessories",
  },
  {
    id: "headphones",
    category: "audio",
    brand: "PREMIUM AUDIO",
    name: "Headphones",
    image: "IMG_ce8c39ab-107f-4237-ae88-547252a4533a.jpg",
    alt: "Over-ear headphones",
  },
  {
    id: "galaxy-ultra",
    category: "phones",
    brand: "SAMSUNG",
    name: "Galaxy Ultra Series",
    image: "IMG_f6a006df-1583-4cdb-be20-f6c2441484e2 - Copy.jpg",
    alt: "Samsung Galaxy Ultra smartphone with S Pen",
  },
  {
    id: "gadget-collection",
    category: "accessories",
    brand: "CO MOBILE PICKS",
    name: "Smart Gadget Collection",
    image: "IMG_29ff1150-d769-482d-b1eb-34844d3d7152.jpg",
    alt: "Collection of smartphones, tablets, watches, headphones and speakers",
  },
];

const imagePath = (filename) => `/images/${encodeURIComponent(filename)}`;
const routeName = window.location.pathname.replace(/\/+$/, "").split("/").pop();
const currentPage = ["products", "categories", "about", "contact", "cart"].includes(
  routeName,
)
  ? routeName
  : "home";
const isProductsPage = currentPage === "products";
const requestedCategory = new URLSearchParams(window.location.search).get(
  "category",
);
const initialCategory = categories.some((item) => item.id === requestedCategory)
  ? requestedCategory
  : "all";

function loadCart() {
  const savedCart = window.localStorage.getItem("co-mobile-cart");
  if (!savedCart) return [];

  const cartItems = JSON.parse(savedCart);
  const isInvalidCart =
    !Array.isArray(cartItems) ||
    cartItems.some(
      (item) =>
        !item ||
        typeof item.productId !== "string" ||
        !products.some((product) => product.id === item.productId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1,
    );

  if (isInvalidCart) {
    throw new Error("Saved shopping cart data is invalid.");
  }
  return cartItems;
}

function loadFavorites() {
  const savedFavorites = window.localStorage.getItem("co-mobile-favorites");
  if (!savedFavorites) return [];

  const favoriteIds = JSON.parse(savedFavorites);
  const isInvalidFavorites =
    !Array.isArray(favoriteIds) ||
    favoriteIds.some(
      (id) => typeof id !== "string" || !products.some((product) => product.id === id),
    );

  if (isInvalidFavorites) {
    throw new Error("Saved favorites data is invalid.");
  }
  return favoriteIds;
}

function App() {
  const [theme, setTheme] = useState("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartItems, setCartItems] = useState(loadCart);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [recentlyAdded, setRecentlyAdded] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("featured");
  const [showFavorites, setShowFavorites] = useState(false);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  useEffect(() => {
    if (!recentlyAdded) return undefined;
    const timer = window.setTimeout(() => setRecentlyAdded(""), 1000);
    return () => window.clearTimeout(timer);
  }, [recentlyAdded]);

  useEffect(() => {
    window.localStorage.setItem("co-mobile-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    window.localStorage.setItem("co-mobile-favorites", JSON.stringify(favorites));
  }, [favorites]);

  const visibleProducts = products
    .filter((product) => {
      const matchesSearch = `${product.brand} ${product.name}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());
      const matchesCategory =
        category === "all" || product.category === category;
      const matchesFavorites =
        !showFavorites || favorites.includes(product.id);
      return matchesSearch && matchesCategory && matchesFavorites;
    })
    .sort((first, second) => {
      if (sortBy === "name-asc") return first.name.localeCompare(second.name);
      if (sortBy === "name-desc") return second.name.localeCompare(first.name);
      if (sortBy === "category") {
        return (
          first.category.localeCompare(second.category) ||
          first.name.localeCompare(second.name)
        );
      }
      return Number(Boolean(second.featured)) - Number(Boolean(first.featured));
    });

  const closeMenu = () => setMenuOpen(false);

  const addToCart = (productId) => {
    setCartItems((items) => {
      const existingItem = items.find((item) => item.productId === productId);
      if (existingItem) {
        return items.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...items, { productId, quantity: 1 }];
    });
    setRecentlyAdded(productId);
  };

  const updateCartQuantity = (productId, quantity) => {
    setCartItems((items) =>
      items.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((items) =>
      items.filter((item) => item.productId !== productId),
    );
  };

  const toggleFavorite = (productId) => {
    setFavorites((items) =>
      items.includes(productId)
        ? items.filter((item) => item !== productId)
        : [...items, productId],
    );
  };

  return (
    <div className={`store theme-${theme}`}>
      <header className="site-header">
        <nav className="navbar" aria-label="Main navigation">
          <a className="logo" href="/" onClick={closeMenu}>
            CO<span>.</span> MOBILE
          </a>
          <ul className={`nav-links${menuOpen ? " active" : ""}`}>
            <li>
              <a
                href="/"
                aria-current={currentPage === "home" ? "page" : undefined}
                onClick={closeMenu}
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="/products"
                aria-current={isProductsPage ? "page" : undefined}
                onClick={closeMenu}
              >
                Products
              </a>
            </li>
            <li>
              <a
                href="/categories"
                aria-current={currentPage === "categories" ? "page" : undefined}
                onClick={closeMenu}
              >
                Categories
              </a>
            </li>
            <li>
              <a
                href="/about"
                aria-current={currentPage === "about" ? "page" : undefined}
                onClick={closeMenu}
              >
                About
              </a>
            </li>
            <li>
              <a
                href="/contact"
                aria-current={currentPage === "contact" ? "page" : undefined}
                onClick={closeMenu}
              >
                Contact
              </a>
            </li>
          </ul>
          <div className="nav-actions">
            <button
              className="icon-button"
              type="button"
              aria-label="Toggle colour theme"
              onClick={() =>
                setTheme((current) => (current === "light" ? "dark" : "light"))
              }
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
            <a
              className="cart-button"
              href="/cart"
              aria-current={currentPage === "cart" ? "page" : undefined}
              aria-label={`Shopping cart, ${cartCount} items`}
            >
              🛒 <span>{cartCount}</span>
            </a>
            <button
              className="icon-button menu-button"
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </nav>
      </header>

      <main>
        {currentPage === "home" && (
          <>
            <section className="hero" id="home">
              <div className="hero-content">
                <span className="tag">WELCOME TO CO MOBILE STORE</span>
                <h1>
                  Upgrade Your
                  <br />
                  <span>Tech Lifestyle.</span>
                </h1>
                <p>
                  Discover smartphones, audio devices and everyday tech accessories
                  in one convenient place.
                </p>
                <div className="hero-buttons">
                  <a className="button" href="/products">Shop Now →</a>
                  <a className="button button-outline" href="/about">Learn More</a>
                </div>
                <div className="hero-stats">
                  <div><h2>Quality</h2><p>Products to explore</p></div>
                  <div><h2>Support</h2><p>Here to help</p></div>
                </div>
              </div>
              <div className="hero-image">
                <img
                  src={imagePath("IMG_7a3dea60-0f1f-41b1-9bef-a19570022cde.jpg")}
                  alt="Modern smartphone"
                />
              </div>
            </section>

            <section className="benefits" aria-label="Store benefits">
              <div>🚚 <span>Delivery options</span></div>
              <div>🛡️ <span>Product information</span></div>
              <div>💳 <span>Payment guidance</span></div>
              <div>🎧 <span>Customer support</span></div>
            </section>

            <section className="section" id="categories">
              <SectionHeading eyebrow="EXPLORE OUR STORE">
                Shop By <span>Category</span>
              </SectionHeading>
              <CategoryGrid />
            </section>
          </>
        )}

        {isProductsPage && (
          <section className="products-page-intro">
            <p className="tag">OUR COLLECTION</p>
            <h1>
              Explore Our <span>Products.</span>
            </h1>
            <p>Discover smartphones, audio devices and everyday tech accessories.</p>
          </section>
        )}

        {currentPage === "categories" && (
          <section className="section categories-page">
            <SectionHeading eyebrow="EXPLORE OUR STORE">
              Shop By <span>Category</span>
            </SectionHeading>
            <CategoryGrid />
          </section>
        )}

        {currentPage === "cart" && (
          <section className="section cart-page">
            <SectionHeading eyebrow="YOUR SELECTION">
              Shopping <span>Cart</span>
            </SectionHeading>
            {cartItems.length === 0 ? (
              <div className="empty-cart">
                <p>Your cart is empty.</p>
                <a className="button" href="/products">Browse Products</a>
              </div>
            ) : (
              <>
                <div className="cart-list">
                  {cartItems.map((item) => {
                    const product = products.find(
                      (entry) => entry.id === item.productId,
                    );
                    return (
                      <article className="cart-item" key={item.productId}>
                        <img src={imagePath(product.image)} alt={product.alt} />
                        <div className="cart-item-info">
                          <small>{product.brand}</small>
                          <h3>{product.name}</h3>
                          <p>Price on request</p>
                        </div>
                        <div className="quantity-control" aria-label={`${product.name} quantity`}>
                          <button
                            type="button"
                            aria-label={`Decrease ${product.name} quantity`}
                            disabled={item.quantity <= 1}
                            onClick={() =>
                              updateCartQuantity(product.id, item.quantity - 1)
                            }
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${product.name} quantity`}
                            onClick={() =>
                              updateCartQuantity(product.id, item.quantity + 1)
                            }
                          >
                            +
                          </button>
                        </div>
                        <button
                          className="remove-item"
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                        >
                          Remove
                        </button>
                      </article>
                    );
                  })}
                </div>
                <div className="cart-summary">
                  <p>
                    {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
                  </p>
                  <p>Final pricing is confirmed on request.</p>
                  <a className="button" href="/products">Continue Shopping</a>
                </div>
              </>
            )}
          </section>
        )}

        {(currentPage === "home" || isProductsPage) && (
          <section
            className={`section products-section${isProductsPage ? " products-page-section" : ""}`}
            id="products"
          >
            <SectionHeading eyebrow="OUR COLLECTION">
              {isProductsPage ? (
                <>Shop All <span>Products</span></>
              ) : (
                <>Featured <span>Products</span></>
              )}
            </SectionHeading>
            <div className="shop-controls">
              <input
                type="search"
                placeholder="Search products..."
                aria-label="Search products"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <select
                aria-label="Filter products by category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="all">All Products</option>
                <option value="phones">Phones</option>
                <option value="audio">Audio</option>
                <option value="watches">Watches</option>
                <option value="accessories">Accessories</option>
              </select>
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="featured">Featured first</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
                <option value="category">Category</option>
              </select>
              <button
                className={`favorite-filter${showFavorites ? " active" : ""}`}
                type="button"
                aria-pressed={showFavorites}
                onClick={() => setShowFavorites((show) => !show)}
              >
                {showFavorites ? "♥" : "♡"} Favorites ({favorites.length})
              </button>
            </div>
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  {product.featured && (
                    <span className="product-label">FEATURED</span>
                  )}
                  <button
                    className={`favorite-toggle${favorites.includes(product.id) ? " saved" : ""}`}
                    type="button"
                    aria-label={
                      favorites.includes(product.id)
                        ? `Remove ${product.name} from favorites`
                        : `Add ${product.name} to favorites`
                    }
                    aria-pressed={favorites.includes(product.id)}
                    onClick={() => toggleFavorite(product.id)}
                  >
                    {favorites.includes(product.id) ? "♥" : "♡"}
                  </button>
                  <img src={imagePath(product.image)} alt={product.alt} />
                  <div className="product-info">
                    <small>{product.brand}</small>
                    <h3>{product.name}</h3>
                    <p className="price">Price on request</p>
                    <button
                      className="add-cart"
                      type="button"
                      onClick={() => addToCart(product.id)}
                    >
                      {recentlyAdded === product.id ? "Added ✓" : "Add to Cart +"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {visibleProducts.length === 0 && (
              <p className="empty-message">
                No products found. Try another search.
              </p>
            )}
          </section>
        )}

        {currentPage === "home" && (
          <>
            <section className="promo">
              <div>
                <p>YOUR NEXT TECH UPGRADE STARTS HERE</p>
                <h2>Technology Meets Style.</h2>
                <a className="button" href="/products">Explore Products →</a>
              </div>
            </section>

            <section className="section about" id="about">
              <SectionHeading eyebrow="WHO WE ARE">
                About <span>CO Mobile</span>
              </SectionHeading>
              <p>
                CO Mobile Store is a destination for smartphones, mobile accessories
                and modern technology. Browse the collection and contact us to ask
                about product availability, pricing and delivery.
              </p>
              <a className="button secondary-page-link" href="/about">More About Us →</a>
            </section>

            <section className="section contact" id="contact">
              <SectionHeading eyebrow="GET IN TOUCH">
                Contact <span>Us</span>
              </SectionHeading>
              <p>Interested in a product? Send us a message on WhatsApp.</p>
              <a
                className="button whatsapp-button"
                href="https://wa.me/2349065448353"
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat With Us on WhatsApp
              </a>
              <a className="secondary-page-link" href="/contact">More Contact Options →</a>
            </section>
          </>
        )}

        {currentPage === "about" && (
          <section className="section about standalone-page">
            <SectionHeading eyebrow="WHO WE ARE">
              About <span>CO Mobile</span>
            </SectionHeading>
            <p>
              CO Mobile Store is a destination for smartphones, mobile accessories
              and modern technology. Browse the collection and contact us to ask
              about product availability, pricing and delivery.
            </p>
            <a className="button" href="/contact">Contact Us →</a>
          </section>
        )}

        {currentPage === "contact" && (
          <section className="section contact standalone-page">
            <SectionHeading eyebrow="GET IN TOUCH">
              Contact <span>Us</span>
            </SectionHeading>
            <p>Interested in a product? Send us a message on WhatsApp.</p>
            <a
              className="button whatsapp-button"
              href="https://wa.me/2349065448353"
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat With Us on WhatsApp
            </a>
            <p className="contact-note">
              Ask us about product availability, pricing and delivery.
            </p>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <h2>CO<span>.</span> MOBILE</h2>
        <p>Phones • Accessories • Technology</p>
        <p>© {new Date().getFullYear()} CO Mobile Store. All rights reserved.</p>
      </footer>
    </div>
  );
}

function SectionHeading({ eyebrow, children }) {
  return (
    <div className="heading">
      <p>{eyebrow}</p>
      <h2>{children}</h2>
    </div>
  );
}

function CategoryGrid() {
  return (
    <div className="category-grid">
      {categories.map((item) => (
        <a
          className="category-card"
          href={`/products?category=${item.id}`}
          key={item.id}
        >
          <img src={imagePath(item.image)} alt={item.alt} />
          <h3>{item.name}</h3>
        </a>
      ))}
    </div>
  );
}

export default App;
