import React from 'react'
import { Container, Row, Col, Button } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css'

function Home() {
  return (
    <div className="landing-page">
    <Container>
      <Row className="justify-content-center align-items-center">
        <Col xs={12} md={6}>
          <h1>Welcome to Our Shopping App</h1>
          <p>Explore a wide range of products and find what you need!</p>
          <Button variant="primary" href="/shop">Shop Now</Button>
        </Col>
        <Col xs={12} md={6}>
          <img src="/images/shopping.svg" alt="Shopping Illustration" className="img-fluid" />
        </Col>
      </Row>
    </Container>
  </div>
  )
}

export default Home;