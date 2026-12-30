import "../styles/globals.css";
import React from "react";
import { Layout } from "../components";
import { StateContext } from "../context/StateContext";
import { Toaster } from "react-hot-toast";

function MyApp({ Component, pageProps }) {
  return (
    <StateContext>
      <Layout>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2600,
            style: {
              border: "1px solid rgba(23, 26, 23, 0.12)",
              borderRadius: "999px",
              background: "#171a17",
              color: "#fbfaf6",
              fontSize: "12px",
            },
            success: {
              iconTheme: { primary: "#d2f36f", secondary: "#171a17" },
            },
            error: {
              iconTheme: { primary: "#f04d3b", secondary: "#171a17" },
            },
          }}
        />
        <Component {...pageProps} />
      </Layout>
    </StateContext>
  );
}

export default MyApp;
