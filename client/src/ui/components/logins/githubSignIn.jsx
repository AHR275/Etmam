import { FaGithub  } from "react-icons/fa";

export default function GithubSignIn({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center gap-3 w-full py-2 px-4 
      border rounded-2 hover:bg-accent transition"
    >
      <FaGithub size={20} />
      
    </button>
  );
}