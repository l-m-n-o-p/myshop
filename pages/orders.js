import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { BsArrowRight, BsBagHeart, BsClockHistory, BsSoundwave, BsStars } from "react-icons/bs";

import {
  getActiveOrders,
  getOrderStageIndex,
  ORDER_DAY_MS,
  ORDER_STAGES,
  readSavedOrders,
  writeSavedOrders,
} from "../lib/orderTracking";

const formatDate = (timestamp, options) =>
  new Date(timestamp).toLocaleDateString(undefined, options);

const OrderCard = ({ order, now }) => {
  const stageIndex = getOrderStageIndex(order, now);
  const stage = ORDER_STAGES[stageIndex];
  const StageIcon = stage.icon;
  const progress = (stageIndex / (ORDER_STAGES.length - 1)) * 100;
  const itemCount = order.items.reduce(
    (count, item) => count + (Number(item.quantity) || 0),
    0
  );
  const readyDate = order.createdAt + 5 * ORDER_DAY_MS;

  return (
    <article className={`order-card ${stageIndex === 6 ? "is-collected" : ""}`}>
      <div className="order-card-topline">
        <div className="order-number-block">
          <span>ORDER / {order.orderNumber}</span>
          <p>Placed {formatDate(order.createdAt, { month: "short", day: "numeric", year: "numeric" })}</p>
        </div>
        <span className="order-stage-chip">
          <span aria-hidden="true" />
          Day {stageIndex + 1} / 7
        </span>
      </div>

      <div className="order-card-main">
        <div className="order-product-summary">
          <div className="order-visual-stack" aria-hidden="true">
            <div className="order-art-orbit order-art-orbit-one" />
            <div className="order-art-orbit order-art-orbit-two" />
            {order.items.slice(0, 3).map((item, index) => (
              <div
                className={`order-art-item order-art-item-${index + 1} ${order.items.length === 1 ? "is-only-item" : ""}`}
                key={`${order.orderNumber}-${item.id}`}
              >
                {item.image ? <img src={item.image} alt="" /> : <BsBagHeart />}
              </div>
            ))}
            {order.items.length > 3 && (
              <span className="order-art-more">+{order.items.length - 3}</span>
            )}
            <span className="order-art-sparkle"><BsStars /></span>
          </div>
          <div className="order-items-list" aria-label="Items in this order">
            {order.items.map((item) => (
              <div className="order-item-line" key={`${order.orderNumber}-summary-${item.id}`}>
                <span>{item.name}</span>
                <strong>×{item.quantity}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="order-current-status">
          <p className="order-status-eyebrow">CURRENTLY IN THE MIX</p>
          <div className="order-status-heading">
            <span className="order-status-icon"><StageIcon aria-hidden="true" /></span>
            <h2>{stage.title}</h2>
          </div>
          <p className="order-status-description">{stage.description}</p>
          <div className="order-progress-copy">
            <span><BsClockHistory aria-hidden="true" /> Seven day journey</span>
            <strong>{Math.round(((stageIndex + 1) / ORDER_STAGES.length) * 100)}%</strong>
          </div>
          <div
            className="order-progress-track"
            role="progressbar"
            aria-label="Order journey progress"
            aria-valuemin="0"
            aria-valuemax="7"
            aria-valuenow={stageIndex + 1}
          >
            <span style={{ width: `${((stageIndex + 1) / ORDER_STAGES.length) * 100}%` }} />
          </div>
          <p className="order-ready-date">
            {stageIndex >= 5
              ? "Collection day has arrived."
              : `Collection day · ${formatDate(readyDate, { weekday: "short", month: "short", day: "numeric" })}`}
          </p>
        </div>
      </div>

      <ol
        className="order-timeline"
        aria-label={`Seven day timeline for order ${order.orderNumber}`}
        style={{ "--order-progress": progress / 100 }}
      >
        {ORDER_STAGES.map((step, index) => {
          const StepIcon = step.icon;
          const isCurrent = index === stageIndex;
          const isComplete = index < stageIndex;

          return (
            <li
              className={`order-timeline-step ${isComplete ? "is-complete" : ""} ${isCurrent ? "is-current" : ""}`}
              aria-current={isCurrent ? "step" : undefined}
              key={step.title}
            >
              <span className="order-timeline-dot"><StepIcon aria-hidden="true" /></span>
              <span className="order-timeline-day">DAY 0{index + 1}</span>
              <span className="order-timeline-label">{step.shortTitle}</span>
            </li>
          );
        })}
      </ol>

      <div className="order-card-footer">
        <span><BsBagHeart aria-hidden="true" /> {itemCount} {itemCount === 1 ? "item" : "items"}</span>
        <strong>${Number(order.total).toFixed(2)}</strong>
      </div>
    </article>
  );
};

const Orders = () => {
  const [orders, setOrders] = useState(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const refreshOrders = () => {
      const currentTime = Date.now();
      const savedOrders = readSavedOrders();
      const activeOrders = getActiveOrders(savedOrders, currentTime)
        .sort((first, second) => second.createdAt - first.createdAt);

      if (activeOrders.length !== savedOrders.length) {
        writeSavedOrders(activeOrders);
      }

      setNow(currentTime);
      setOrders(activeOrders);
    };

    refreshOrders();
    const intervalId = window.setInterval(refreshOrders, 60_000);
    window.addEventListener("focus", refreshOrders);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshOrders);
    };
  }, []);

  return (
    <section className="orders-page">
      <Head>
        <title>Your orders — Shopziake</title>
        <meta name="description" content="Follow your Shopziake demo order through its seven day collection journey." />
      </Head>

      <header className="orders-page-heading">
        <div className="orders-heading-copy">
          <p className="section-eyebrow"><BsSoundwave aria-hidden="true" /> THE LISTENING EDIT · ORDER TRACKING</p>
          <h1>Good things<br /><span>are on their way.</span></h1>
          <p>Every order gets its own little journey. Follow it from the first hello to collection day.</p>
        </div>
        <div className="orders-days-badge" aria-label="Seven day order journey">
          <div className="orders-days-icon"><BsStars aria-hidden="true" /></div>
          <span className="orders-days-number">07</span>
          <span className="orders-days-caption">days, start to<br />collection</span>
          <div className="orders-badge-wave" aria-hidden="true"><BsSoundwave /></div>
        </div>
      </header>

      <div className="orders-page-divider">
        <span>YOUR ORDERS</span>
        <span>ONE DAY AT A TIME <span aria-hidden="true">↗</span></span>
      </div>

      {orders === null ? (
        <div className="orders-loading" role="status">
          <span className="orders-loading-spinner" aria-hidden="true"><BsSoundwave /></span>
          <p>Tuning in to your orders…</p>
        </div>
      ) : orders.length > 0 ? (
        <div className="orders-list">
          {orders.map((order) => <OrderCard key={order.sessionId} order={order} now={now} />)}
        </div>
      ) : (
        <div className="orders-empty">
          <div className="orders-empty-art" aria-hidden="true">
            <span className="empty-orbit empty-orbit-one" />
            <span className="empty-orbit empty-orbit-two" />
            <span className="empty-bag"><BsBagHeart /></span>
            <span className="empty-sparkle empty-sparkle-one"><BsStars /></span>
            <span className="empty-sparkle empty-sparkle-two"><BsStars /></span>
            <span className="empty-wave"><BsSoundwave /></span>
          </div>
          <div className="orders-empty-copy">
            <p className="section-eyebrow">ALL QUIET ON THE LISTENING FRONT</p>
            <h2>Nothing on its way<br />just yet.</h2>
            <p>Your next test order will show up here with its own seven day story.</p>
            <Link href="/#collection" className="orders-shop-link">
              Find your next favorite <BsArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      <p className="orders-demo-note">
        <BsStars aria-hidden="true" /> Saved in this browser only. Demo statuses advance automatically once per day.
      </p>
    </section>
  );
};

export default Orders;
