import React from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaUserCircle, FaSearch } from 'react-icons/fa';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Home.css';

function Home() {
  const features = [
    {
      icon: <FaShoppingCart size={40} />,
      title: 'Easy Shopping',
      description: 'Browse through our wide range of products with ease'
    },
    {
      icon: <FaUserCircle size={40} />,
      title: 'User Account',
      description: 'Manage your orders and preferences with a personal account'
    },
    {
      icon: <FaSearch size={40} />,
      title: 'Smart Search',
      description: 'Find exactly what you need with our smart search feature'
    }
  ];

  return (
    <div className="landing-page">
      <div className="hero-section" style={{ backgroundImage: 'url(/images/hero-bg.jpg)' }}>
        <Container>
          <Row className="justify-content-center align-items-center min-vh-100">
            <Col xs={12} md={6} className="text-center text-md-start">
              <h1 className="display-4 fw-bold mb-4">Welcome to Our Shopping App</h1>
              <p className="lead mb-4">Discover amazing products at great prices. Your one-stop shop for all your needs!</p>
              <Link to="/product">
                <Button variant="primary" size="lg" className="rounded-pill px-4 py-2">
                  Start Shopping
                </Button>
              </Link>
            </Col>
            <Col xs={12} md={6}>
              <img 
                src="/images/OIG3.jpg" 
                alt="Shopping Illustration" 
                className="img-fluid floating-animation"
              />
            </Col>
          </Row>
        </Container>
      </div>

      <section className="features-section py-5 bg-light">
        <Container>
          <h2 className="text-center mb-5">Why Choose Us?</h2>
          <Row>
            {features.map((feature, index) => (
              <Col key={index} md={4} className="mb-4">
                <Card className="h-100 border-0 shadow-sm text-center p-4 feature-card">
                  <div className="icon-wrapper mb-3">
                    {feature.icon}
                  </div>
                  <Card.Title>{feature.title}</Card.Title>
                  <Card.Text>{feature.description}</Card.Text>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>
    </div>
  )
}

export default Home;