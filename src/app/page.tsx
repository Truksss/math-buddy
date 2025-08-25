import React from "react";
import Navbar from "@/components/navbar/navbar";
import Link from "next/link";

export const metadata = {
  title: "Math Buddy",
  description:
    "Your guide to learning math through virtual",
};

export default function Home() {
  return (
    <main>
    <div className="bg-blue-800">
    <div className="flex items-center justify-between px-10 pb-1">
      <div className="flex w-60 h-60">
        <img src="/images/logo.png" alt="AI Math Tutor" className="mr-10"/>
      </div>
      <div className="justify-end text-right mr-15">
        <Navbar />
      </div>
      </div>
      <div className="flex flex-col items-center justify-center"> 
        <h1 className="text-white text-4xl font-bold mb-2">Math Buddy</h1>
        <p className="text-blue-200 text-2xl mb-5">Your guide to learning math through virtual</p>
      </div>
    </div>
    <div className="bg-white flex flex-col items-center mt-4 mb-4 py-5">
      <h1 className="text-black text-2xl font-bold">Equation Escape</h1>
      <p className="text-black font-bold mt-2 text-center">
        Your gateway to unlock the doors by answering math equations.
      </p>
      <div className="mt-4 w-full grid place-items-center">
        <Link
          href="/games/equation-escape"
          className="inline-flex items-center justify-center px-6 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600"
        >
          Play now
        </Link>
      </div>
    </div>
    <div className="bg-blue-800 flex flex-col items-center mt-4 mb-10 py-10">
      <h1 className="text-white text-2xl font-bold">Algebritz</h1>
      <p className="text-white font-bold mt-2 text-center">
        Answer Algebra Equations as fast as you can!
      </p>
      <div className="mt-4 w-full grid place-items-center">
        <Link
          href="/games/blitz"
          className="inline-flex items-center justify-center px-6 py-2 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600"
        >
          Play now
        </Link>
      </div>
    </div>
  </main>
  )
}