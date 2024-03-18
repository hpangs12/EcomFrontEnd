import './App.css';
import Header from './components/Header';
import Home from './components/Home';
import {BrowserRouter, Route, Routes} from 'react-router-dom';
import Product from './components/Product';
import { useEffect, useState } from 'react';
import axios from 'axios';
import ProductDetail from './components/ProductDetail';


function App() {

  const [products, setProducts] = useState([]);

    useEffect(
      () => {
        axios.get("http://localhost:9094/shopapi/getAll")
        .then(result => setProducts(result.data) )
        .catch(error => console.log(error))
      }, [products]
    );

  return (
    <div className="App">
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<Header />} >
          <Route index element={<Home />} />
          <Route path="home" element={<Home />} />
          <Route path="product" element={<Product products={products}/>} />
          <Route path="viewproduct/:id" element={<ProductDetail/>}/>
       </Route>
      </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
