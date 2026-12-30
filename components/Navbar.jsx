import React from "react";
import Link from "next/link";
import { AiOutlineShopping } from "react-icons/ai";
import { Cart } from "./";
import { useStateContext } from "../context/StateContext";

const Navbar = () => {
  const { showCart, setShowCart, totalQuantities } = useStateContext();

  return (
    <nav className="navbar-container" aria-label="Main navigation">
      <Link href="/" className="logo" aria-label="Shopziake home">
        <span className="logo-mark" aria-hidden="true">S</span>
        <span>shopziake</span>
      </Link>
      <div className="nav-links">
        <Link href="/#collection">Shop</Link>
        <Link href="/#story">The listening edit</Link>
        <Link href="/orders">Orders</Link>
      </div>
      <button
        type="button"
        className="cart-icon"
        onClick={() => setShowCart(true)}
        aria-label={`Open cart, ${totalQuantities} ${totalQuantities === 1 ? "item" : "items"}`}
      >
        <span className="cart-label">Cart</span>
        <AiOutlineShopping aria-hidden="true" />
        <span className="cart-item-qty">{totalQuantities}</span>
      </button>
      {showCart && <Cart />}
    </nav>
  );
};

export default Navbar;
