import React from 'react'
import 'bootstrap/dist/css/bootstrap.min.css'
import ProductItem from './ProductItem';
import './Product.css'

function Product(props) {
  return (
    <div className='container text-center mt-4'>
      <h1>Choose from a wide range of products</h1>
      <div className='product-container'>
      {props.products.map(
        (item) => {
          return <ProductItem key={item.productId} productId={item.productId} productName={item.productName} productDesc={item.productDesc}/>
        }
      )}
    </div>
    </div>
  )
}

export default Product;