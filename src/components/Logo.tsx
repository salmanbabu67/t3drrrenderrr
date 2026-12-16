import { cn } from "@/lib/utils";

// The supplied GHISARA logo artwork, unchanged. Colour follows the text colour:
// leather brown on light backgrounds, cream on dark.
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="315 140 509 129"
      fill="currentColor"
      role="img"
      aria-label="Ghisara"
      className={cn("h-7 w-auto", className)}
    >
      <g fillRule="evenodd">
        <path transform="translate(0 0)" d="M430 157L424 166C390 137 333 155 333 205C333 268 424 277 432 214L385 216V208L459 206V146H472V201C488 175 530 180 530 213V259H517V215C517 182 474 192 472 217V259H459V214H446C438 285 318 282 318 206C318 153 382 125 430 157Z" />
        <path transform="translate(-8 0)" d="M551 188L564 184V259H551ZM549.5 163a8 8 0 1 0 16 0a8 8 0 1 0 -16 0" />
        <path transform="translate(-12 0)" d="M633 192L629 199C615 187 593 189 593 201C593 216 636 211 636 238C636 263 601 269 578 251L583 243C601 258 624 255 624 241C624 224 581 230 581 204C581 183 612 176 633 192Z" />
        <path transform="translate(-14 0)" d="M651 193Q663 183 683 183C702 183 710 193 710 209V259H697V247C681 268 643 265 643 241Q643 216 697 211Q698 182 655 199ZM697 217Q657 221 657 239C657 259 687 253 697 236Z" />
        <path transform="translate(-20 0)" d="M728 188L740 183L742 198Q755 178 775 185L771 197Q746 187 742 217V259H729V204Z" />
        <path transform="translate(108 0)" d="M651 193Q663 183 683 183C702 183 710 193 710 209V259H697V247C681 268 643 265 643 241Q643 216 697 211Q698 182 655 199ZM697 217Q657 221 657 239C657 259 687 253 697 236Z" />
      </g>
    </svg>
  );
}
