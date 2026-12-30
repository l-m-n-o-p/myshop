import React from "react";
import Link from "next/link";
import { AiOutlineArrowRight } from "react-icons/ai";
import { urlFor } from "../lib/client";

const HeroBanner = ({ heroBanner }) => {
  if (!heroBanner) return null;

  const imageUrl = heroBanner.image ? urlFor(heroBanner.image).url() : "";
  const productName = heroBanner.product || "Bluetooth headphones";

  return (
    <section className="hero-banner-container" aria-labelledby="hero-title">
      <div className="hero-topline">
        <span>Made for the moments between</span>
        <span className="hero-discount">{heroBanner.discount || "30% off"}</span>
      </div>
      <div className="hero-grid">
        <div className="hero-left-copy">
          <p className="hero-sale-time">{heroBanner.saleTime || "6 May to 15 May"}</p>
          <h1 id="hero-title">
            <span>{heroBanner.largeText1 || "BASS"}</span>
            <span>{heroBanner.largeText2 || "ENJOY"}</span>
          </h1>
          <p className="hero-caption">Sound for the everyday. Picked for you.</p>
        </div>
        <div className="hero-product-frame">
          {imageUrl ? (
            <img src={imageUrl} alt={productName} className="hero-product-image" />
          ) : (
            <div className="hero-image-placeholder" aria-hidden="true">S / 01</div>
          )}
          <span className="hero-image-index">S / 01</span>
          <span className="hero-product-tag">On the cover <strong>{productName}</strong></span>
        </div>
        <div className="hero-right-copy">
          <p className="hero-eyebrow">{heroBanner.smallText || "Best beats air"}</p>
          <h2>{heroBanner.midText || "Best offers now"}</h2>
          <p className="hero-description">{heroBanner.desc || "Enjoy the comfort."}</p>
          <Link href="#collection" className="hero-cta">
            <span>{heroBanner.buttonText || "Shop now"}</span>
            <AiOutlineArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
