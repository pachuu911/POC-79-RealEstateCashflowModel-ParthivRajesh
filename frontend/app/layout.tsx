import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "leaflet/dist/leaflet.css";

export const metadata:Metadata={
  title:"Estate IQ | Real Estate Cashflow Model",
  description:"Explore US metro rental benchmarks and simulated property cashflow. Real Rails Batch 7, PoC 79.",
};

export default function RootLayout({children}:{children:ReactNode}){
  return <html lang="en"><body>{children}</body></html>;
}
