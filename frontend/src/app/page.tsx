"use client";

import dynamic from "next/dynamic";

const Board = dynamic(() => import("./board").then((module) => module.Board), {
  ssr: false,
});

export default function Home() {
  return <Board />;
}
