import React, { useState } from 'react';
import { Form, Button, Card, Row, Col } from 'react-bootstrap';
import { FaCreditCard, FaPaypal, FaGooglePay } from 'react-icons/fa';
import './Payment.css';

function Payment({ total, onPaymentSubmit, onCancel }) {
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiID, setUpiID] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [validated, setValidated] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;


    
    if (form.checkValidity() === false) {
      event.stopPropagation();
      setValidated(true);
      return;
    }

    console.log("Submitting payment with details:", {
      paymentMethod,
      cardNumber,
        expiryDate,
        cvv,
        upiID,
        name,
        address
    });

    onPaymentSubmit({
      paymentMethod,
      paymentDetails: {
        cardNumber: paymentMethod === 'credit-card' ? cardNumber : null,
        expiryDate: paymentMethod === 'credit-card' ? expiryDate : null,
        cvv: paymentMethod === 'credit-card' ? cvv : null,
        upiID: paymentMethod === 'google-pay' ? upiID : null,
        name,
        address
      }
    });
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.slice(0, 2) + (v.length > 2 ? '/' + v.slice(2, 4) : '');
    }
    return v;
  };

  return (
    <Card className="payment-form">
      <Card.Body>
        <h3 className="mb-4">Payment Details</h3>
        
        <Form noValidate validated={validated} onSubmit={handleSubmit}>
          <div className="payment-methods mb-4">
            <div className="d-flex justify-content-between">
              <Form.Check
                type="radio"
                id="credit-card"
                name="paymentMethod"
                label={<><FaCreditCard className="me-2" /> Credit Card</>}
                checked={paymentMethod === 'credit-card'}
                onChange={(e) => setPaymentMethod('credit-card')}
                className="payment-method-option"
              />
              <Form.Check
                type="radio"
                id="paypal"
                name="paymentMethod"
                label={<><FaPaypal className="me-2" /> PayPal</>}
                checked={paymentMethod === 'paypal'}
                onChange={(e) => setPaymentMethod('paypal')}
                className="payment-method-option"
              />
              <Form.Check
                type="radio"
                id="google-pay"
                name="paymentMethod"
                label={<><FaGooglePay className="me-2" /> Google Pay</>}
                checked={paymentMethod === 'google-pay'}
                onChange={(e) => setPaymentMethod('google-pay')}
                className="payment-method-option"
              />
            </div>
          </div>

          {paymentMethod === 'credit-card' && (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Card Number</Form.Label>
                <Form.Control
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  placeholder="1234 5678 9012 3456"
                  maxLength="19"
                  required
                  pattern="\d{4}\s\d{4}\s\d{4}\s\d{4}"
                />
                <Form.Control.Feedback type="invalid">
                  Please enter a valid card number
                </Form.Control.Feedback>
              </Form.Group>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Expiry Date</Form.Label>
                    <Form.Control
                      type="text"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                      placeholder="MM/YY"
                      maxLength="5"
                      required
                      pattern="\d{2}/\d{2}"
                    />
                    <Form.Control.Feedback type="invalid">
                      Please enter a valid expiry date
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>CVV</Form.Label>
                    <Form.Control
                      type="text"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                      placeholder="123"
                      maxLength="3"
                      required
                      pattern="\d{3}"
                    />
                    <Form.Control.Feedback type="invalid">
                      Please enter a valid CVV
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>
            </>
          )}

        {paymentMethod !== 'google-pay' && (
        <>
            <Form.Group className="mb-3">
            <Form.Label>Name on Card</Form.Label>
            <Form.Control
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
            <Form.Control.Feedback type="invalid">
              Please enter the name on your card
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Billing Address</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your billing address"
              required
            />
            <Form.Control.Feedback type="invalid">
              Please enter your billing address
            </Form.Control.Feedback>
          </Form.Group>
        </>)}

        {paymentMethod === 'google-pay' && (
        <>
            <Form.Group className="mb-3">
            <Form.Label>UPI ID</Form.Label>
            <Form.Control
              type="text"
              value={upiID}
              onChange={(e) => setUpiID(e.target.value.toLowerCase())}
              placeholder="username@bankname"
              required
              pattern="[a-zA-Z0-9.]{2,}@[a-zA-Z]{3,}"
              title="Enter valid UPI ID (e.g., username@bankname)"
            />
            <Form.Control.Feedback type="invalid">
              Please enter a valid UPI ID (e.g., username@bankname)
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Billing Address</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your billing address"
              required
            />
            <Form.Control.Feedback type="invalid">
              Please enter your billing address
            </Form.Control.Feedback>
          </Form.Group>
        </>)}

          <div className="d-flex justify-content-between align-items-center mt-4">
            <div className="order-total">
              <span className="text-muted">Total Amount:</span>
              <h4 className="mb-0 ms-2">${total.toFixed(2)}</h4>
            </div>
            <div className="button-group">
              <Button variant="outline-secondary" className="me-2" onClick={onCancel}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Pay Now
              </Button>
            </div>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}

export default Payment;
