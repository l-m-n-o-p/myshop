import React from "react";
import Link from "next/link";
import {
  AiFillInstagram,
  AiOutlineTwitter,
  AiOutlineGithub,
} from "react-icons/ai";

const Footer = () => (
  <div className="footer-container">
    <Link href="/" className="footer-wordmark">shopziake</Link>
    <p>Thoughtfully picked audio for everyday listening.</p>
    <div className="footer-bottom">
      <span>© 2026 shopziake · Portfolio demo</span>
      <div className="footer-socials" aria-label="Social links">
        <a href="https://www.instagram.com/" aria-label="Instagram"><AiFillInstagram /></a>
        <a href="https://twitter.com/" aria-label="Twitter"><AiOutlineTwitter /></a>
        <a href="https://github.com/Nikto8962" target="_blank" rel="noreferrer" aria-label="GitHub"><AiOutlineGithub /></a>
      </div>
    </div>
  </div>
);

export default Footer;
