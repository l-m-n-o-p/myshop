import React from "react";
import Link from "next/link";

import { serverClient as client } from "../lib/serverClient";
import { Product, FooterBanner, HeroBanner } from "../components";

const Home = ({ products = [], bannerData = [] }) => {
  const listeningStyles = [
    {
      number: "01",
      eyebrow: "ON THE MOVE",
      title: "Find your pace.",
      description: "Everyday favorites for wherever the day takes you.",
      product: products.find((item) => /earphone|earpod/i.test(item.name)),
    },
    {
      number: "02",
      eyebrow: "A LITTLE FOCUS",
      title: "Make room to listen.",
      description: "Settle in with a pair you’ll reach for again and again.",
      product: products.find((item) => /headphone/i.test(item.name)),
    },
    {
      number: "03",
      eyebrow: "AT HOME",
      title: "Share the sound.",
      description: "A good soundtrack can change the feel of a room.",
      product: products.find((item) => /speaker/i.test(item.name)),
    },
  ];

  return (
    <div className="home-page">
      <HeroBanner heroBanner={bannerData[0]} />
      <section className="collection-section" id="collection">
        <div className="section-heading">
          <div>
            <p className="section-eyebrow">THE EVERYDAY LISTENING EDIT</p>
            <h2>Good sound, well chosen.</h2>
          </div>
          <p className="section-intro">Easy favorites for commutes, slow mornings, and everything in between.</p>
        </div>
        <div className="products-container">
          {products.map((product) => (
            <Product key={product._id} product={product} />
          ))}
        </div>
      </section>
      <section className="listening-styles" aria-labelledby="listening-styles-title">
        <div className="listening-styles-intro">
          <p className="section-eyebrow">A GOOD FIT FOR YOUR DAY</p>
          <h2 id="listening-styles-title">Wherever you listen, start here.</h2>
        </div>
        <div className="listening-style-grid">
          {listeningStyles.map((style) => (
            <Link
              className="listening-style-card"
              href={style.product?.slug?.current ? `/product/${style.product.slug.current}` : "#collection"}
              key={style.number}
            >
              <span className="listening-style-number">{style.number} / {style.eyebrow}</span>
              <h3>{style.title}</h3>
              <p>{style.description}</p>
              <span className="listening-style-link">Explore the edit <span aria-hidden="true">↗</span></span>
            </Link>
          ))}
        </div>
      </section>
      <FooterBanner footerBanner={bannerData[0]} />
    </div>
  );
};

export const getServerSideProps = async () => {
  const query = '*[_type == "product"]';
  const products = await client.fetch(query);

  const bannerQuery = '*[_type == "banner"]';
  const bannerData = await client.fetch(bannerQuery);

  return {
    props: { products, bannerData },
  };
};

export default Home;
