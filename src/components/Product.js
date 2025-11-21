import { useState, useEffect } from 'react';
import { Container, Row, Col, Form, InputGroup, Card, Button, Pagination } from 'react-bootstrap';
import { FaSearch, FaShoppingCart } from 'react-icons/fa';
import { toast } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Product.css';

function Product({ products = [], updateCartCount, page, setPage, totalPages, size }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [category, setCategory] = useState('all');
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(page || 1);
  const [itemsPerPage] = useState(size || 6);

  useEffect(() => {
    setFilteredProducts(products);
    // Reset local search filter when new products come from backend
    setSearchTerm('');
    setCategory('all');
    setSortBy('name');
  }, [products]);

  useEffect(() => {
    filterAndSortProducts();
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchTerm, sortBy, category]);

  const filterAndSortProducts = () => {
    let filtered = [...products];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.productDesc?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter if the product has a category
    if (category !== 'all') {
      filtered = filtered.filter(product => 
        product.category && product.category.toLowerCase() === category.toLowerCase()
      );
    }

    // Apply sorting with null checks
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return (a.productName || '').localeCompare(b.productName || '');
        case 'price-low':
          const priceA = parseFloat(a.productPrice) || 0;
          const priceB = parseFloat(b.productPrice) || 0;
          return priceA - priceB;
        case 'price-high':
          const priceC = parseFloat(a.productPrice) || 0;
          const priceD = parseFloat(b.productPrice) || 0;
          return priceD - priceC;
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
  };

  // Get current products for pagination
  const indexOfLastProduct = currentPage * itemsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - itemsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const calculatedTotalPages = totalPages || Math.ceil(filteredProducts.length / itemsPerPage);

  // Change page
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    setPage(pageNumber);
  };

  const addToCart = (productId) => {
    try {
      const product = products.find(p => p.productId === productId);
      if (!product) {
        toast.error('Product not found');
        return;
      }
      if (product.productQuantity <= 0) {
        toast.error('Product is out of stock');
        return;
      }
      let cart = JSON.parse(localStorage.getItem('productcart')) || {};
      cart[productId] = (cart[productId] || 0) + 1;
      localStorage.setItem('productcart', JSON.stringify(cart));
      updateCartCount?.();
      toast.success('Product added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add product to cart');
    }
  };

  // Get unique categories and filter out undefined/null values
  const categories = ['all', ...new Set(products
    .map(product => product.category)
    .filter(Boolean)
    .map(cat => cat.toLowerCase()))];

  if (!Array.isArray(products)) {
    return (
      <div className="text-center py-5">
        <h3>Error loading products</h3>
        <p>Please try again later</p>
      </div>
    );
  }

  return (
    <div className="products-page">
      <Container>
        <h1 className="text-center mb-4">Our Products</h1>
        
        <div className="filters-section">
          <Row className="g-3">
            <Col md={4}>
              <InputGroup>
                <InputGroup.Text>
                  <FaSearch />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Filter products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Filer products"
                />
              </InputGroup>
            </Col>
            
            {categories.length > 1 && (
              <Col md={4}>
                <Form.Select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </Form.Select>
              </Col>
            )}
            
            <Col md={categories.length > 1 ? 4 : 8}>
              <Form.Select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
                aria-label="Sort products"
              >
                <option value="name">Sort by Name</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </Form.Select>
            </Col>
          </Row>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-5">
            <h3>No products found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="product-grid">
            {currentProducts.map((product) => (
              <Card key={product.productId} className="product-card" onClick={() => window.location.href = `/product/${product.productId}`}>
                <div className="product-image-container">
                  <Card.Img 
                    variant="top" 
                    src={`/images/${product.productImage}`}
                    alt={product.productName}
                    className="product-image"
                    onError={(e) => {
                      e.target.onerror = null;
                        e.target.src = '/images/placeholder.jpg';
                      }}
                      />
                    </div>
                    <Card.Body>
                      <Card.Title>{product.productName || 'Untitled Product'}</Card.Title>
                      <Card.Text>{product.productDesc || 'No description available'}</Card.Text>
                      <div className="d-flex justify-content-between align-items-center">
                      <span className="product-price">
                        ${parseFloat(product.productPrice || 0).toFixed(2)}
                      </span>
                      <Button
                        variant="primary"
                        onClick={(e) => {
                        e.stopPropagation(); // Prevent navigation to product page
                        addToCart(product.productId);
                        }}
                        disabled={!product.productId}
                      >
                        <FaShoppingCart className="me-2" />
                        Add to Cart
                      </Button>
                      </div>
                    </Card.Body>
                    </Card>
                  ))}
                  </div>
                )}
                
                {filteredProducts.length > 0 && (
                  <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="mb-0">
                    Showing {indexOfFirstProduct + 1} to {Math.min(indexOfLastProduct, filteredProducts.length)} of {filteredProducts.length} products
                  </p>
                  <Pagination>
                    <Pagination.First onClick={() => paginate(1)} disabled={currentPage === 1} />
                    <Pagination.Prev onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1} />
                    
                    {[...Array(calculatedTotalPages)].map((_, index) => {
                const pageNumber = index + 1;
                // Show current page, first page, last page, and one page before and after current
                if (
                  pageNumber === 1 ||
                  pageNumber === calculatedTotalPages ||
                  (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                ) {
                  return (
                    <Pagination.Item
                      key={pageNumber}
                      active={pageNumber === currentPage}
                      onClick={() => paginate(pageNumber)}
                    >
                      {pageNumber}
                    </Pagination.Item>
                  );
                } else if (
                  pageNumber === currentPage - 2 ||
                  pageNumber === currentPage + 2
                ) {
                  return <Pagination.Ellipsis key={pageNumber} />;
                }
                return null;
              })}
              
              <Pagination.Next onClick={() => paginate(currentPage + 1)} disabled={currentPage === calculatedTotalPages} />
              <Pagination.Last onClick={() => paginate(calculatedTotalPages)} disabled={currentPage === calculatedTotalPages} />
            </Pagination>
          </div>
        )}
      </Container>
    </div>
  )
}

export default Product;