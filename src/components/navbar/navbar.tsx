import Link from "next/link";

export default function Navbar() {
    return (
      <nav className="flex items-center gap-4 h-16">
        <div className="flex gap-4">
          <Link href="/signin">
            <button className="px-4 py-2 text-black font-bold rounded bg-white hover:bg-blue-700 hover:text-white">Log In</button>
          </Link>
          <Link href="/signup">
            <button className="px-4 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700">Sign Up</button> 
          </Link>
        </div>
      </nav>
    );
  }
