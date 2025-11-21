// Updated AdminDashboard.jsx with localStorage login check and loading fix

import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Form, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8082';

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    productName: '',
    productPrice: '',
    productImage: '',
    productDescription: ''
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const isAdmin = localStorage.getItem('isAdminLoggedIn');
    if (!isAdmin) {
      navigate('/admin/login');
    } else {
        console.log('Admin is logged in');
      loadProducts();
    }
  }, []);

 const loadProducts = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/products`);
    setProducts(response.data);
  } catch (error) {
    console.error('Failed to load products:', error);
    toast.error('Failed to load products');
  } finally {
    setLoading(false); // Move loading state here
  }
};

  const handleLogout = () => {
    localStorage.removeItem('isAdminLoggedIn');
    navigate('/admin/login');
  };

  const handleAddProduct = async () => {
    try {
      const response = await axios.post(`${API_BASE_URL}/products`, newProduct);
      setProducts([...products, response.data]);
      setShowAddModal(false);
      setNewProduct({ productName: '', productPrice: '', productImage: '', productDescription: '' });
      toast.success('Product added successfully!');
    } catch (error) {
      toast.error('Failed to add product');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`${API_BASE_URL}/products/${productId}`);
        setProducts(products.filter(product => product.productId !== productId));
        toast.success('Product deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowEditModal(true);
  };

  const handleUpdateProduct = async () => {
    try {
      const response = await axios.put(`${API_BASE_URL}/products/${editingProduct.productId}`, editingProduct);
      const updatedList = products.map(product =>
        product.productId === editingProduct.productId ? response.data : product
      );
      setProducts(updatedList);
      setShowEditModal(false);
      toast.success('Product updated successfully!');
    } catch (error) {
      toast.error('Failed to update product');
    }
  };

  if (loading) return null; // or a spinner

  return (
    <Container className="py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Admin Dashboard</h2>
        <div>
          <Button variant="success" onClick={() => setShowAddModal(true)} className="me-2">
            Add New Product
          </Button>
          <Button variant="outline-danger" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.productId}>
              <td>
                <img
                  src={`images/${product.productImage}`}
                  alt={product.productName}
                  style={{ height: '50px', objectFit: 'contain' }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'images/placeholder.jpg';
                  }}
                />
              </td>
              <td>{product.productName}</td>
              <td>${parseFloat(product.productPrice).toFixed(2)}</td>
              <td>
                <Button variant="primary" size="sm" className="me-2" onClick={() => handleEditProduct(product)}>
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDeleteProduct(product.productId)}>
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Add Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Product</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Product Name</Form.Label>
              <Form.Control
                type="text"
                value={newProduct.productName}
                onChange={(e) => setNewProduct({ ...newProduct, productName: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Price</Form.Label>
              <Form.Control
                type="number"
                value={newProduct.productPrice}
                onChange={(e) => setNewProduct({ ...newProduct, productPrice: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Image Filename</Form.Label>
              <Form.Control
                type="text"
                value={newProduct.productImage}
                onChange={(e) => setNewProduct({ ...newProduct, productImage: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={newProduct.productDescription}
                onChange={(e) => setNewProduct({ ...newProduct, productDescription: e.target.value })}
                required
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddProduct}>
            Add Product
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Modal */}
      <Modal key={editingProduct?.productId || 'edit'} show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Product</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editingProduct && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Product Name</Form.Label>
                <Form.Control
                  type="text"
                  value={editingProduct.productName}
                  onChange={(e) => setEditingProduct({ ...editingProduct, productName: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Price</Form.Label>
                <Form.Control
                  type="number"
                  value={editingProduct.productPrice}
                  onChange={(e) => setEditingProduct({ ...editingProduct, productPrice: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Image Filename</Form.Label>
                <Form.Control
                  type="text"
                  value={editingProduct.productImage}
                  onChange={(e) => setEditingProduct({ ...editingProduct, productImage: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={editingProduct.productDescription}
                  onChange={(e) => setEditingProduct({ ...editingProduct, productDescription: e.target.value })}
                  required
                />
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateProduct}>
            Update Product
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}

export default AdminDashboard;
