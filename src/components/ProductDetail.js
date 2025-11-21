import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Container, Row, Col, Button, Form, Card } from 'react-bootstrap';
import { FaShoppingCart, FaArrowLeft } from 'react-icons/fa';
import axios from "axios";
import { toast } from 'react-toastify';
import "bootstrap/dist/css/bootstrap.min.css";
import './ProductDetail.css';

function ProductDetail({ updateCartCount }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const username = document.cookie.split('; ').find(row => row.startsWith('userName='))?.split('=')[1];

  const fetchProductAndRelated = async () => {
    if (!id) {
      setError('Invalid product id');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [productRes, relatedRes] = await Promise.all([
        axios.get(`http://localhost:8000/products/${encodeURIComponent(id)}`),
        axios.get(`http://localhost:8000/products`) // You might want to modify this to get only related products
      ]);
      
      setProduct(productRes.data);
      console.log('Fetched product:', productRes.data);
      console.log('Fetched related products:', relatedRes.data);
      // Filter out current product and get only related ones (same category)
      const related = relatedRes.data.content
        .filter(p => p.productId !== parseInt(id) && p.category === productRes.data.category)
        .slice(0, 4);
      setRelatedProducts(related);
      setError(null);
    } catch (err) {
      console.error('Product fetch error:', err);
      const serverMessage = err.response?.data?.message || err.response?.data || err.message;
      setError(`Failed to load product details${err.response ? ` (status ${err.response.status})` : ''}: ${serverMessage}`);
      toast.error('Error loading product details');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/review/${encodeURIComponent(id)}`);
      console.log('Fetched reviews:', response.data);
      setReviews(response.data);
    } catch (err) {
      console.error('Reviews fetch error:', err);
      // We can choose to not set error state here to avoid blocking product display
    }
  };

  useEffect(() => {
    fetchProductAndRelated();
    fetchReviews();
  }, [id]);

  const handleAddToCart = () => {
    let cart = JSON.parse(localStorage.getItem('productcart')) || {};
    cart[id] = (cart[id] || 0) + quantity;
    localStorage.setItem('productcart', JSON.stringify(cart));
    updateCartCount();
    toast.success(`Added ${quantity} ${quantity === 1 ? 'item' : 'items'} to cart`);
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <h2>Oops! Something went wrong</h2>
          <p>{error}</p>
          <Button onClick={fetchProductAndRelated} variant="primary">
            Retry
          </Button>
          <Link to="/product" className="btn btn-secondary ms-2">
            <FaArrowLeft className="me-2" />
            Back to Products
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <div className="product-detail-page">
      <Container>
        <Link to="/product" className="btn btn-outline-primary mb-4">
          <FaArrowLeft className="me-2" />
          Back to Products
        </Link>
        
        <div className="product-detail-card">
          <Row>
            <Col md={6}>
              <img
                src={`/images/${product.productImage}`}
                alt={product.productName}
                className="product-detail-image"
              />
            </Col>
            <Col md={6}>
              <div className="product-info-section">
                <h1>{product.productName}</h1>
                <p className="text-muted mb-4">{product.productDesc}</p>
                <div className="product-price-tag mb-4">${product.productPrice}</div>
                
                <Row className="align-items-center mb-4">
                  <Col xs={6} sm={4}>
                    <Form.Control
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value)))}
                      className="quantity-selector"
                    />
                  </Col>
                  <Col>
                    <Button 
                      variant="primary" 
                      size="lg"
                      onClick={handleAddToCart}
                    >
                      <FaShoppingCart className="me-2" />
                      Add to Cart
                    </Button>
                  </Col>
                </Row>

                <hr />
                
                <div>
                  <h5>Product Details</h5>
                  <ul>
                    <li>Category: {product.category}</li>
                    <li>SKU: {product.productId}</li>
                    {/* Add more product details as needed */}
                  </ul>
                </div>
              </div>
            </Col>
          </Row>
        </div>

        {relatedProducts.length > 0 && (
          <div className="related-products">
            <h3 className="mb-4">Related Products</h3>
            <Row>
              {relatedProducts.map(related => (
                <Col key={related.productId} xs={6} md={3}>
                  <Card className="related-product-card">
                    <Card.Img
                      variant="top"
                      src={`/images/${related.productImage}`}
                      alt={related.productName}
                      className="related-product-image"
                    />
                    <Card.Body>
                      <Card.Title className="h6">{related.productName}</Card.Title>
                      <Card.Text className="text-primary">${related.productPrice}</Card.Text>
                      <Link 
                        to={`/product/${related.productId}`}
                        className="btn btn-outline-primary btn-sm w-100"
                      >
                        View Details
                      </Link>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        )}

        <div className="add-review-form mt-5">
          <h3 className="mb-4">Add a Review</h3>
          <Form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const newReview = {
              productId: id,
              userId: username, // Replace with actual user ID
              rating: parseInt(formData.get('rating')),
              comment: formData.get('comment'),
            };

            axios.post(`http://localhost:8000/review`, newReview)
              .then(() => {
                toast.success('Review added successfully');
                fetchReviews(); // Refresh reviews
              })
              .catch(err => {
                console.error('Error adding review:', err);
                toast.error('Failed to add review');
              });
          }}>
            <Form.Group className="mb-3" controlId="reviewRating">
              <Form.Label>Rating</Form.Label>
              <Form.Control name="rating" type="number" min="1" max="5" placeholder="Rate out of 5" required />
            </Form.Group>
            <Form.Group className="mb-3" controlId="reviewComment">
              <Form.Label>Comment</Form.Label>
              <Form.Control name="comment" as="textarea" rows={3} placeholder="Write your review" required />
            </Form.Group>
            <Button variant="primary" type="submit">
              Submit Review
            </Button>
          </Form>
        </div>

        {reviews && reviews.length > 0 ? (
          <div className="product-reviews mt-5">
            <h3 className="mb-4">Customer Reviews</h3>
            {reviews.map((review, index) => (
              <Card key={index} className="mb-3 review-card">
                <Card.Body>
                  <Card.Subtitle className="mb-3 fw-bold text-primary">{review.userId}</Card.Subtitle>
                  <Card.Title>{review.title}</Card.Title>
                  <Card.Text>
                    <div className="comment-bubble">{review.comment}</div>
                  </Card.Text>
                  <div className="mb-2">Rating: {review.rating} / 5</div>
                  <div className="">
                    <p className="mb-2">Replies: </p>
                    {review.replies && review.replies.length > 0 ? (
                      <ul>
                        {review.replies.map((reply, rIndex) => (
                          <li key={rIndex} className="reply-list-item">
                            <div className="d-flex align-items-start">
                              <div className="reply-bubble">{reply.comment}</div>
                              <div className="reply-username ms-3 small text-muted">— {reply.userId}</div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (' No replies yet')}
                  </div>
                  <div className="mb-4">
                    <Form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.target);
                      const newReply = {
                        reviewId: review.id,
                        userId: username, // Replace with actual user ID
                        comment: formData.get('reply'),
                      };

                      axios.post(`http://localhost:8000/review/${review.id}/reply`, newReply)
                        .then(() => {
                          toast.success('Reply added successfully');
                          fetchReviews(); // Refresh reviews
                        })
                        .catch(err => {
                          console.error('Error adding reply:', err);
                          toast.error('Failed to add reply');
                        });
                    }}>
                      <Form.Group className="mb-3 mt-3" controlId={`reply-${index}`}>
                        <Form.Label>Reply</Form.Label>
                        <Form.Control name="reply" as="textarea" rows={2} placeholder="Write your reply" required />
                      </Form.Group>
                      <Button variant="secondary" type="submit" size="sm">
                        Submit Reply
                      </Button>
                    </Form>
                  </div>
                  
                </Card.Body>
              </Card>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <h3>No reviews yet. Be the first to review this product!</h3>
          </div>
        )}

        
      </Container>
    </div>
  );
}

export default ProductDetail;
