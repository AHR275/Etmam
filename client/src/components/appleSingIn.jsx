import { FaApple } from "react-icons/fa";

export function AppleSignIn({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center gap-3 w-full py-2 px-4 
      border rounded-2 bg-black text-white hover:bg-gray-900 transition"
    >
      <FaApple size={18} />
      <span>Continue with </span>
    </button>
  );
}