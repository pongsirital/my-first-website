
// ข้อมูลสินค้าทั้งหมด
const PRODUCTS = [
  {
    id: "phone",
    name: "Smart Phone",
    price: 19900,
    category: "phone",
    description: "สมาร์ตโฟนดีไซน์มินิมอล ประสิทธิภาพสูง เหมาะสำหรับการใช้งานทุกวัน",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900",
    featured: true,
    bestseller: true
  },
  {
    id: "laptop",
    name: "Ultra Laptop",
    price: 39900,
    category: "laptop",
    description: "แล็ปท็อปประสิทธิภาพสูง สำหรับการทำงานและความบันเทิง",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900",
    featured: true,
    bestseller: true
  },
  {
    id: "headphone",
    name: "Wireless Headphone",
    price: 5900,
    category: "audio",
    description: "หูฟังไร้สาย ดีไซน์เรียบหรู พร้อมประสบการณ์เสียงคุณภาพ",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
    featured: true,
    bestseller: false
  }
];

// ระบบจัดเก็บข้อมูล
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("monoCart")) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("monoCart", JSON.stringify(cart));
  updateCartBadges();
}

function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem("monoWishlist")) || [];
  } catch {
    return [];
  }
}

function saveWishlist(list) {
  localStorage.setItem("monoWishlist", JSON.stringify(list));
}

// เพิ่มสินค้า
function addToCart(id, quantity = 1) {
  const product = PRODUCTS.find(item => item.id === id);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity
    });
  }

  saveCart(cart);
}

// จำนวนสินค้าในตะกร้า
function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

function updateCartBadges() {
  document.querySelectorAll("[data-cart-count]").forEach(element => {
    element.textContent = getCartCount();
  });
}

// รายการโปรด
function toggleWishlist(id) {
  let list = getWishlist();

  if (list.includes(id)) {
    list = list.filter(item => item !== id);
  } else {
    list.push(id);
  }

  saveWishlist(list);
  return list.includes(id);
}

function isFavorite(id) {
  return getWishlist().includes(id);
}

// แสดงราคา
function formatPrice(price) {
  return Number(price).toLocaleString("th-TH");
}

// เริ่มต้นแสดงจำนวนสินค้าในตะกร้า
document.addEventListener("DOMContentLoaded", updateCartBadges);

