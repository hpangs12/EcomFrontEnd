/* eslint-disable jsx-a11y/img-redundant-alt */
import "bootstrap/dist/css/bootstrap.min.css";
import React from "react";
import { Link } from "react-router-dom";
import './ProductItem.css';

function addToCart(productId){
  let cart = JSON.parse(localStorage.getItem("productcart"))? JSON.parse(localStorage.getItem("productcart")): {};

  Object.keys(cart).find(key => key === `${productId}`)?
    cart[productId] = cart[productId]+1:
    cart = {...cart, [productId]: 1};

  localStorage.setItem("productcart", JSON.stringify(cart));
}

function ProductItem(props) {
  return (
    <div className="card" style={{ margin: "1rem", borderBottom: "1px solid black"}}>
      <img className="card-img-top" src={`/images/${props.productImage}`} alt="Product Image" />
      <div className="card-body">
        <h5 className="card-title">{props.productName}</h5>
        <p className="card-text">{props.productDesc}</p>
        <Link to={`/product/${props.productId}`} className="btn btn-success">
          View Item
        </Link>
        <Link onClick={() => addToCart(props.productId)} className="mx-1 btn btn-danger">
          Add To Cart
        </Link>
      </div>
    </div>
  );
}

export default ProductItem;
