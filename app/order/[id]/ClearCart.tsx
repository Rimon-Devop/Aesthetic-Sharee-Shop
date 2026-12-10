"use client";

import { useEffect } from "react";

export function ClearCart() {
  useEffect(() => {
    try {
      localStorage.removeItem("thari.cart.v1");
    } catch {}
  }, []);
  return null;
}
