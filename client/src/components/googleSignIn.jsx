import { FcGoogle } from "react-icons/fc";

export function GoogleSignIn({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center gap-3 w-full py-2 px-4 
      border rounded-2 hover:bg-accent transition"
    >
      <FcGoogle size={20} />
      <span>Continue with </span>
    </button>
  );
}