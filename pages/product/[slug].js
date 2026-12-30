import React, { useState } from "react";
import Link from "next/link";
import {
  AiFillStar,
  AiOutlineArrowRight,
  AiOutlineMinus,
  AiOutlinePlus,
  AiOutlineStar,
} from "react-icons/ai";
import { BsClockHistory } from "react-icons/bs";

import { urlFor } from "../../lib/client";
import { serverClient as client } from "../../lib/serverClient";
import { Product } from "../../components";
import { useStateContext } from "../../context/StateContext";

const ProductDetails = ({ product, products = [] }) => {
  const { image = [], name, description, price } = product;
  const [imageIndex, setImageIndex] = useState(0);
  const { decQty, incQty, qty, onAdd } = useStateContext();

  return (
    <div className="product-detail-page">
      <Link href="/#collection" className="product-back-link">← Back to the listening edit</Link>
      <div className="product-detail-container">
        <div className="product-gallery">
          <div className="product-detail-image-wrap">
            {image[imageIndex] && (
              <img
                src={urlFor(image[imageIndex]).width(1000).url()}
                alt={name}
                className="product-detail-image"
              />
            )}
            <span className="gallery-count">{String(imageIndex + 1).padStart(2, "0")} / {String(image.length).padStart(2, "0")}</span>
          </div>
          {image.length > 1 && (
            <div className="small-images-container" aria-label="Product images">
              {image.map((item, index) => (
                <button
                  key={item._key || index}
                  type="button"
                  className={index === imageIndex ? "small-image selected-image" : "small-image"}
                  onClick={() => setImageIndex(index)}
                  aria-label={`Show product image ${index + 1}`}
                  aria-pressed={index === imageIndex}
                >
                  <img src={urlFor(item).width(220).url()} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-detail-desc">
          <p className="section-eyebrow">THE EVERYDAY LISTENING EDIT</p>
          <h1>{name}</h1>
          <div className="reviews" aria-label="Rated 4 out of 5">
            <div aria-hidden="true">
              <AiFillStar /><AiFillStar /><AiFillStar /><AiFillStar /><AiOutlineStar />
            </div>
            <p>Curated favorite</p>
          </div>
          <p className="product-detail-description">{description}</p>
          <p className="price">${Number(price).toFixed(2)}</p>
          <div className="quantity">
            <h3>Quantity</h3>
            <div className="quantity-desc">
              <button type="button" className="minus" onClick={decQty} aria-label="Decrease quantity">
                <AiOutlineMinus />
              </button>
              <span className="num" aria-live="polite">{qty}</span>
              <button type="button" className="plus" onClick={incQty} aria-label="Increase quantity">
                <AiOutlinePlus />
              </button>
            </div>
          </div>
          <div className="buttons">
            <button type="button" className="add-to-cart" onClick={() => onAdd(product, qty)}>
              Add to cart
            </button>
          </div>
          <p className="product-demo-note">Portfolio demo · Stripe test mode only</p>
          <Link href="/orders" className="product-order-callout">
            <span className="product-order-icon"><BsClockHistory aria-hidden="true" /></span>
            <span className="product-order-copy">
              <strong>A seven-day journey</strong>
              <small>See how order tracking works</small>
            </span>
            <AiOutlineArrowRight className="product-order-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mobile-add-bar">
        <div className="mobile-add-price">
          <span>Selected item</span>
          <strong>${Number(price).toFixed(2)}</strong>
        </div>
        <button type="button" onClick={() => onAdd(product, qty)}>
          Add to cart
        </button>
      </div>

      <section className="maylike-products-wrapper">
        <div className="section-heading related-heading">
          <div>
            <p className="section-eyebrow">MORE TO LISTEN TO</p>
            <h2>Find your next favorite.</h2>
          </div>
        </div>
        <div className="products-container related-products">
          {products.filter((item) => item._id !== product._id).slice(0, 4).map((item) => (
            <Product key={item._id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
};

export const getStaticPaths = async () => {
  const products = await client.fetch('*[_type == "product"]{slug}');
  return {
    paths: products
      .filter((product) => product.slug?.current)
      .map((product) => ({ params: { slug: product.slug.current } })),
    fallback: "blocking",
  };
};

export const getStaticProps = async ({ params: { slug } }) => {
  const product = await client.fetch(
    '*[_type == "product" && slug.current == $slug][0]',
    { slug }
  );

  if (!product) return { notFound: true };

  const products = await client.fetch('*[_type == "product"]');
  return { props: { products, product } };
};

export default ProductDetails;
