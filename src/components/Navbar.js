import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container, Badge, Form, InputGroup, Button } from 'react-bootstrap';
import { FaShoppingCart, FaUserCircle, FaSearch } from 'react-icons/fa';
import { toast } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Navbar.css';

function NavigationBar({ cartCount = 0, onSearch }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const isLoggedIn = localStorage.getItem('token');
  const username = document.cookie.split('; ').find(row => row.startsWith('userName='))?.split('=')[1];

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    if (query) {
      navigate(`/product?search=${encodeURIComponent(query)}`, { replace: true });
      onSearch?.(query);
    } else {
      navigate('/product', { replace: true });
      onSearch?.();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    document.cookie = 'userName=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = 'userID=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="py-2">
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <FaShoppingCart className="me-2" />
          Shopping App
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link 
              onClick={() => {
                setSearchTerm('');
                navigate('/product', { replace: true });
                onSearch?.();
              }}
            >
              Products
            </Nav.Link>
            <Nav.Link as={Link} to="/cart" className="cart-icon-container">
              <FaShoppingCart />
              {cartCount > 0 && (
                <Badge pill bg="danger" className="cart-badge">
                  {cartCount}
                </Badge>
              )}
            </Nav.Link>
          </Nav>
          <Form className="d-flex mx-3" onSubmit={handleSearch}>
            <InputGroup>
              <Form.Control
                type="search"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <Button variant="outline-light" type="submit">
                <FaSearch />
              </Button>
            </InputGroup>
          </Form>
          <Nav>
            {isLoggedIn ? (
              <>
                <Nav.Link className="user-welcome">
                  <FaUserCircle />
                  <span>Welcome, {username}</span>
                </Nav.Link>
                <Nav.Link onClick={handleLogout} className="text-danger">
                  Logout
                </Nav.Link>
              </>
            ) : (
              <Nav.Link as={Link} to="/login" className="d-flex align-items-center">
                <FaUserCircle className="me-1" />
                Login
              </Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavigationBar;
