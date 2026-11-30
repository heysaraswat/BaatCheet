import { MessagesSquare } from "lucide-react";
import { Link } from "react-router";

const BrandLogo = ({ iconClassName = "size-6", textClassName = "text-2xl" }) => (
  <Link to="/" className="flex w-fit items-center gap-2.5" aria-label="BaatCheet home">
    <span className="grid size-10 place-items-center rounded-xl bg-blue-700 text-white shadow-sm">
      <MessagesSquare className={iconClassName} strokeWidth={2} />
    </span>
    <span className={`font-sans font-bold tracking-tight text-base-content ${textClassName}`}>
      BaatCheet
    </span>
  </Link>
);

export default BrandLogo;
