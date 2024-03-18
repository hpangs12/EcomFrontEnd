/* eslint-disable jsx-a11y/img-redundant-alt */
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function ProductDetail(props) {
  let {id} = useParams();
  const [product, setProduct] = useState({});
  
  // fetching the product detail for the given product id
  useEffect(
    () => {
        axios.get(`http://localhost:9094/shopapi/getProduct/${id}`)
        .then(res => setProduct(res.data))
        .catch(err => console.log(err));
    }, []
  );

  return (
    <div className="card" style={{ margin: "1rem" }}>
      <h2>{product.productId}</h2>
      <h2>{product.productName}</h2>
      <h2>{product.productDesc}</h2>
    </div>
  );
}

export default ProductDetail;
