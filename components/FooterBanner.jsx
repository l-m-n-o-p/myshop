import React from "react";
import Link from "next/link";
import { AiOutlineArrowRight } from "react-icons/ai";
import { urlFor } from "../lib/client";

const FooterBanner = ({ footerBanner }) => {
  if (!footerBanner) return null;

  const imageUrl = footerBanner.image ? urlFor(footerBanner.image).url() : "";
  const productName = footerBanner.product || "Bluetooth headphones";

  return (
    <section className="footer-banner-container" id="story">
      <div className="promo-topline">
        <span>THE LISTENING EDIT</span>
        <span>{footerBanner.discount || "Made to move with you"}</span>
      </div>
      <div className="banner-desc">
        <div className="promo-copy">
          <p className="promo-eyebrow">{footerBanner.saleTime || "A little more room to listen"}</p>
          <h2>{footerBanner.largeText1 || "Find your"}<br />{footerBanner.largeText2 || "own rhythm"}</h2>
          <p className="promo-description">{footerBanner.desc || "Thoughtfully picked audio for every day."}</p>
          <Link href="#collection" className="promo-cta">
            {footerBanner.buttonText || "Explore the edit"}
            <AiOutlineArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="promo-art">
          {imageUrl && <img src={imageUrl} alt={productName} className="promo-image" />}
          <span className="promo-art-label">{productName}</span>
        </div>
      </div>
    </section>
  );
};

export default FooterBanner;
