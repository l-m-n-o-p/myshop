import React from "react";
import Link from "next/link";
import { useStateContext } from "../context/StateContext";
import { urlFor } from "../lib/client";

const getCategory = (name = "") => {
  const normalizedName = name.toLowerCase();
  if (normalizedName.includes("wired")) return "Wired listening";
  if (normalizedName.includes("earpod")) return "True wireless";
  if (normalizedName.includes("earphone")) return "Wireless earbuds";
  if (normalizedName.includes("headphone")) return "Over-ear audio";
  if (normalizedName.includes("speaker")) return "Speakers";
  return "Everyday audio";
};

const Product = ({ product }) => {
  const { _id, image, name, slug, price } = product;
  const { onAdd } = useStateContext();
  const productHref = slug?.current ? `/product/${slug.current}` : `/product/${_id}`;

  return (
    <article className="product-card">
      <Link href={productHref} className="product-image-link" aria-label={`View ${name}`}>
        <div className="product-image-wrap">
          {image?.[0] && (
            <img
              src={urlFor(image[0]).width(700).url()}
              alt={name}
              className="product-image"
            />
          )}
        </div>
      </Link>
      <div className="product-meta">
        <div>
          <Link href={productHref} className="product-name">{name}</Link>
          <p className="product-category">{getCategory(name)}</p>
        </div>
        <p className="product-price">${Number(price).toFixed(2)}</p>
      </div>
      <button
        type="button"
        className="product-add-button"
        onClick={() => onAdd(product, 1)}
        aria-label={`Add ${name} to cart`}
      >
        Add to cart <span aria-hidden="true">+</span>
      </button>
    </article>
  );
};

export default Product;
