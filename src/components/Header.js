import React from 'react'
import { Link, Outlet } from 'react-router-dom';
import './Header.css'

function Header() {
  return (
    <div>
      <div className="main-nav">
        <div className="logo">
          <Link to="/">MyApp</Link>
        </div>
        <div className="menu-items">
          <Link to="home">Home</Link> |
          <Link to="product"> Product </Link>
          <p style={{color: 'white'}}>{localStorage.getItem("productcart")? Object.keys(JSON.parse(localStorage.getItem("productcart"))).length: 0}</p>
          
        </div>
      </div>
      <Outlet />
    </div>
  )
}

export default Header;