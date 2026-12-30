import React from "react";
import Head from "next/head";
import Navbar from "./Navbar";
import Footer from "./Footer";

const Layout = ({ children }) => (
  <div className="layout">
    <Head>
      <title>Shopziake — Sound for your everyday</title>
      <meta
        name="description"
        content="Thoughtfully picked headphones, earbuds, and speakers for everyday listening."
      />
    </Head>
    <header className="site-header">
      <div className="announcement-bar">
        <span>Independent audio department</span>
        <span className="announcement-note">The everyday listening edit <span aria-hidden="true">↗</span></span>
      </div>
      <Navbar />
    </header>
    <main className="main-container">{children}</main>
    <footer className="site-footer">
      <Footer />
    </footer>
  </div>
);

export default Layout;
