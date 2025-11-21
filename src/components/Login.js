import React, { useState } from 'react'
import axios from 'axios';
import { Container, Row, Col, Form, Button, Alert} from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const onLogin = (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length === 0) {
      axios.post("http://localhost:8000/users/login", formData)
        .then(result => {
          localStorage.setItem('token', result.data);
          document.cookie = `userName=${formData.username}; path=/; max-age=3600`;
          document.cookie = `userID=${formData.username}; path=/; max-age=3600`;
          // Navigate to the previous page or default to products page
          const returnTo = location.state?.from || '/product';
          navigate(returnTo);
        })
        .catch(err => {
          console.log("HELLLOOOOOERROR");
          setLoginError('Invalid username or password');
          console.log(err);
        });
    } else {
      setErrors(newErrors);
    }
  };

  return (
    <Container fluid className="mt-5 d-flex justify-content-center align-items-center">
      <Row className="w-100">
        <Col xs={12} sm={8} md={6} lg={5} className="mx-auto p-4 rounded shadow" style={{ backgroundColor: '#fff', color: '#000' }}>
          <h4 className="mb-3 text-center">Login to Access Your Account</h4>
          <hr className="mb-4" />

          {loginError && <Alert variant="danger">{loginError}</Alert>}

          <Form onSubmit={onLogin}>
            <Form.Group className="mb-3">
              <Form.Label htmlFor="username">Username</Form.Label>
              <Form.Control
                id="username"
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                isInvalid={!!errors.username}
                autoComplete="username"
              />
              <Form.Control.Feedback type="invalid">
                {errors.username}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label htmlFor="password">Password</Form.Label>
              <Form.Control
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                isInvalid={!!errors.password}
                autoComplete="current-password"
              />
              <Form.Control.Feedback type="invalid">
                {errors.password}
              </Form.Control.Feedback>
            </Form.Group>

            <div className="mb-3 text-center">
              Don't have an account? <Link to="/register">Register</Link>
            </div>

            <Button variant="success" type="submit" className="mx-auto d-block">
              Login
            </Button>
          </Form>
        </Col>
      </Row>
    </Container>

  )
}

export default Login