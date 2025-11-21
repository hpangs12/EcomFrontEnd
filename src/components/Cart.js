import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button, Form } from 'react-bootstrap';
import { FaTrash, FaArrowLeft, FaShoppingBag } from 'react-icons/fa';
import { toast } from 'react-toastify';
import Payment from './Payment';
import 'react-toastify/dist/ReactToastify.css';
import './Cart.css';
import axios from 'axios';

function Cart({ products, updateCartCount }) {
  const cookies = document.cookie.split('; ');
  const userID = cookies.find(cookie => cookie.startsWith('userID='));

  const navigate = useNavigate();
  const [cart, setCart] = useState({});
  const [total, setTotal] = useState(0);
  const [productMap, setProductMap] = useState({});

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("productcart")) || {};
    setCart(savedCart);
    const productMapping = products.reduce((acc, item) => {
      acc[item.productId] = item;
      return acc;
    }, {});
    setProductMap(productMapping);
  }, [products]);

  useEffect(() => {
    calculateTotal();
  }, [cart, productMap]);

  const calculateTotal = () => {
    const sum = Object.entries(cart).reduce((total, [productId, quantity]) => {
      const product = productMap[productId];
      if (product) {
        // Ensure price is properly parsed and calculated
        const price = parseFloat(product.productPrice) || 0;
        return total + (price * quantity);
      }
      return total;
    }, 0);
    // Ensure total is not more than 2 decimal places
    setTotal(parseFloat(sum.toFixed(2)));
  };

  const updateQuantity = (productId, newQuantity) => {
    const updatedCart = { ...cart };
    if (newQuantity < 1) {
      delete updatedCart[productId];
      toast.info('Item removed from cart');
    } else {
      updatedCart[productId] = newQuantity;
      toast.success('Cart updated');
    }
    setCart(updatedCart);
    localStorage.setItem("productcart", JSON.stringify(updatedCart));
    updateCartCount?.();
  };

  const clearCart = () => {
    localStorage.removeItem("productcart");
    setCart({});
    updateCartCount();
    toast.info('Cart has been cleared');
  };

  const [showPayment, setShowPayment] = useState(false);
  const [orderRequest, setOrderRequest] = useState({
    userId: null,
    shippingAddress: null,
    items: null,
    paymentType: null
  });
  const [orderError, setOrderError] = useState(null);

  const handleCheckout = () => {
    setOrderError(null);
    setShowPayment(true);
  };

  const handlePaymentSubmit = ({paymentMethod, paymentDetails}) => {
    setOrderRequest({
      userId: userID ? userID.split('=')[1] : null,
      shippingAddress: paymentDetails.address,
      paymentDetails: paymentDetails,
      items: Object.entries(cart).map(([productId, quantity]) => ({
        productId: parseInt(productId),
        quantity: quantity
      })),
      amount: total,
      paymentType: paymentMethod
    });

    console.log('Order Request:', {
      userId: userID ? userID.split('=')[1] : null,
      shippingAddress: paymentDetails.address,
      paymentDetails: paymentDetails,
      items: Object.entries(cart).map(([productId, quantity]) => ({
        productId: parseInt(productId),
        quantity: quantity
      })),
      amount: total,
      paymentType: paymentMethod
    });

    // Call the backend API to process the order
    axios.post("http://localhost:8000/orders/checkout", orderRequest, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
    .then(result => {
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/product');
    })
    .catch(error => {
      console.error('Checkout failed:', error);
      let errorMessage;
      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = `Validation error: ${error.response.data}`;
        } else if (error.response.status === 401) {
          errorMessage = 'Please log in again to complete your purchase';
        } else if (error.response.status === 404) {
          errorMessage = 'One or more products in your cart are no longer available';
        } else if (error.response.status >= 500) {
          errorMessage = 'Server error occurred. Please try again later';
        } else {
          errorMessage = error.response.data || 'An unexpected error occurred';
        }
      } else if (error.request) {
        errorMessage = 'Unable to reach the server. Please check your internet connection';
      } else {
        errorMessage = 'An unexpected error occurred';
      }
      setOrderError(errorMessage);
      toast.error(`Failed to place order: ${errorMessage}`);
    });
  };

  if (Object.keys(cart).length === 0) {
    return (
      <Container className="py-5">
        <div className="empty-cart-message">
          <FaShoppingBag className="empty-cart-icon" />
          <h2>Your Cart is Empty</h2>
          <p className="text-muted">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/product" className="btn btn-primary mt-3">
            <FaArrowLeft className="me-2" />
            Start Shopping
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      {!showPayment && <h2 className="mb-4">Shopping Cart</h2>}
      <Row>
        <Col lg={showPayment ? 12 : 8}>
          <div className="cart-items">
            {Object.entries(cart).map(([productId, quantity]) => {
              const product = productMap[productId];
              if (!product) return null;

              return (
                <div key={productId} className="cart-item">
                  <Row className="align-items-center">
                    <Col xs={4} md={3} className="text-center">
                      <div className="image-wrapper" style={{ background: '#f8f9fa', padding: '0.5rem', borderRadius: '8px' }}>
                        <img
                          src={`images/${product.productImage}`}
                          alt={product.productName}
                          className="cart-item-image"
                          style={{ maxWidth: '100px', height: 'auto', objectFit: 'contain' }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'images/placeholder.jpg';
                          }}
                        />
                      </div>
                    </Col>
                    <Col xs={8} md={9}>
                      <div className="cart-item-details">
                        <h5 className="mb-2">{product.productName}</h5>
                        <div className="d-flex justify-content-between align-items-center flex-wrap">
                          <div className="me-3 mb-2">
                            <p className="text-muted mb-1">
                              Price: ${(parseFloat(product.productPrice) || 0).toFixed(2)}
                            </p>
                            <p className="fw-bold mb-0">
                              Total: ${((parseFloat(product.productPrice) || 0) * quantity).toFixed(2)}
                            </p>
                          </div>
                          <div className="d-flex align-items-center">
                            <Form.Control
                              type="number"
                              min="1"
                              value={quantity}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                if (!isNaN(val) && val > 0) {
                                  updateQuantity(productId, val);
                                }
                              }}
                              className="quantity-input me-3"
                            />
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => updateQuantity(productId, 0)}
                            >
                              <FaTrash />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </div>
              );
            })}
          </div>
          <div className="d-flex justify-content-between mt-4">
            <Link to="/product" className="btn btn-outline-primary">
              <FaArrowLeft className="me-2" />
              Continue Shopping
            </Link>
            <Button 
              variant="outline-danger" 
              onClick={() => {
                clearCart();
              }}
            >
              <FaTrash className="me-2" />
              Clear Cart
            </Button>
          </div>
        </Col>

        <Col lg={4} className="mt-4 mt-lg-0">
          <div className="cart-summary">
            {orderError && (
              <div className="alert alert-danger mb-3">
                <strong>Error:</strong> {orderError}
              </div>
            )}
            {!showPayment ? (
              <>
                <h4 className="mb-4">Order Summary</h4>
                <div className="d-flex justify-content-between mb-3">
                  <span>Subtotal</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between mb-4">
                  <strong>Total</strong>
                  <strong>${total.toFixed(2)}</strong>
                </div>
                {!userID && (
                  <p className="text-danger mb-3">
                    Please <Link to="/login" state={{ from: '/cart' }}>log in</Link> to proceed to checkout.
                  </p>
                )}
                {userID && (
                  <Button
                    variant="success"
                    size="lg"
                    className="w-100"
                    onClick={handleCheckout}
                  >
                    Proceed to Checkout
                  </Button>
                )}
              </>
            ) : (
              <Payment
                total={total}
                onPaymentSubmit={handlePaymentSubmit}
                onCancel={() => {
                  setShowPayment(false);
                  setOrderError(null);
                }}
              />
            )}
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default Cart;