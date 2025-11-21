import './App.css';
import { BrowserRouter, Route, Routes, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import axios from 'axios';
import NavigationBar from './components/Navbar';
import Home from './components/Home';
import Product from './components/Product';
import ProductDetail from './components/ProductDetail';
import Cart from './components/Cart';
import Login from './components/Login';
import AdminLogin from './components/Admin/AdminLogin';
import AdminDashboard from './components/Admin/AdminDashboard';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';

// Layout component to wrap the common elements
const Layout = ({ products, cartCount, onSearch }) => {
  return (
    <>
      <NavigationBar cartCount={cartCount} onSearch={onSearch} />
      <Outlet />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
};

function App() {
  const [products, setProducts] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Handle both initial load and search parameter changes
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const searchQuery = searchParams.get('search');
    
    // Always fetch products, with or without search query
    fetchProducts(searchQuery || undefined);
    
    // Update cart count on initial load
    if (!window.location.search) {
      updateCartCount();
    }
  }, [window.location.search]); // React to search parameter changes

  const fetchProducts = async (searchQuery) => {
    try {
      const endpoint = searchQuery ? "http://localhost:8000/products/search" : "http://localhost:8000/products";
      console.log('Fetching products from:', endpoint, 'with query:', searchQuery);
      const response = await axios.get(endpoint, {
        params: {
          ...(searchQuery ? { q: searchQuery } : {}),
          page: page - 1,
          size: size,
          sortBy: "productId",
          ascending: true
        }
      });
      setProducts(response.data.content);
      setTotalPages(response.data.totalPages);
      setPage(response.data.number + 1);
      setSize(response.data.size);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('productcart')) || {};
    const count = Object.keys(cart).length;
    setCartCount(count);
  };

  // Periodically verify authentication: if token exists but user cookie expired, log out
  useEffect(() => {
    const checkAuthExpiry = () => {
      const token = localStorage.getItem('token');
      const cookies = document.cookie.split('; ').filter(Boolean);
      const hasUserId = cookies.some(c => c.startsWith('userID='));
      if (token && !hasUserId) {
        // token present but cookie expired -> force logout
        localStorage.removeItem('token');
        // keep cart intact or optionally clear cart? we keep cart
        toast.info('Session expired. Please log in again.');
        // redirect to login page
        window.location.href = '/';
      }
    };

    // run immediately and then every minute
    checkAuthExpiry();
    const id = setInterval(checkAuthExpiry, 60 * 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout products={products} cartCount={cartCount} onSearch={fetchProducts} />}>
            <Route index element={<Home />} />
            <Route path="home" element={<Home />} />
            <Route 
              path="product" 
              element={<Product 
                products={products} 
                updateCartCount={updateCartCount} 
                page={page} 
                setPage={setPage}
                totalPages={totalPages} 
                size={size}
              />} 
            />
            <Route 
              path="product/:id" 
              element={<ProductDetail updateCartCount={updateCartCount} />}
            />
            <Route 
              path="cart" 
              element={<Cart products={products} updateCartCount={updateCartCount} />}
            />
            <Route path="login" element={<Login />} />
            <Route path="admin">
              <Route path="login" element={<AdminLogin />} />
              <Route path="dashboard" element={<AdminDashboard products={products} setProducts={setProducts} />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
