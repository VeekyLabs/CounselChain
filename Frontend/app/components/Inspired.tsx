import confidenceIcon from "@/public/images/confidence-icon.svg";
import confidenceImg from "@/public/images/confidence-img.svg";
import marketBeliefIcon from "@/public/images/market-belief-icon.svg";
import marketBeliefImg from "@/public/images/market-belief-img.png";
import learningPathIcon from "@/public/images/learning-path-icon.svg";
import learningPathImg from "@/public/images/learning-path-img.svg";
import Image from "next/image";

const CARDS = [
  {
    icon: marketBeliefIcon,
    iconAlt: "Market Belief Icon",
    title: "AI Market Brief",
    image: marketBeliefImg,
    imageAlt: "Market Belief Image",
    body: "Get daily AI-powered summaries of crypto trends, price movements, and key market signals—explained in simple, beginner-friendly language.",
    cardClassName:
      "bg-[#1a1a4d] shadow-[0px_4px_80px_10px_#9e8d6b] border-white/20",
    bodyClassName: "text-[#e988f2]",
  },
  {
    icon: learningPathIcon,
    iconAlt: "Smart Learning Path Icon",
    title: "Smart Learning Path",
    image: learningPathImg,
    imageAlt: "Smart Learning Path Image",
    body: "Master crypto from beginner to pro with AI-guided lessons and instant feedback.",
    cardClassName:
      "bg-[#11152f] text-white shadow-[0px_4px_80px_10px_#4a1faf] border-[#e988f2]/20",
    bodyClassName: "text-white/80",
  },
  {
    icon: confidenceIcon,
    iconAlt: "Trade Confidence Icon",
    title: "Trade with Confidence",
    image: confidenceImg,
    imageAlt: "Trade Confidence Image",
    body: "Turn knowledge into action with secure, seamless Stellar-based trading tools that bridge learning and real-world crypto activity.",
    cardClassName:
      "bg-[#1a1a4d] shadow-[0px_4px_80px_10px_#9e8d6b] border-white/20",
    bodyClassName: "text-[#e988f2]",
  },
] as const;

function Inspired() {
  return (
    <section className="relative flex flex-col bg-black py-24">
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-6 mb-8">
        <h2 className="text-3xl font-light tracking-tight text-white sm:text-4xl lg:text-5xl  max-w-139.75 ">
          <span className="italic text-[#e988f2]">Stay inspired</span> with
          Quoin&apos;s latest market intelligence, verification, and cost
          insights.
        </h2>
        <p className="text-base leading-relaxed text-white sm:text-lg max-w-165.25 lg:text-[1.875rem]">
          Stay ahead with AI-generated market intelligence, educational tips,
          and real-time Stellar ecosystem updates.
        </p>
      </div>
      <div className="px-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto">
        {CARDS.map((card) => (
          <div
            key={card.title}
            className={`w-full max-w-1104.25 h-141.25 rounded-[28px] border-4 px-6 py-4 ${card.cardClassName}`}
          >
            <Image src={card.icon} alt={card.iconAlt} className="mb-16" />
            <h3 className="font-normal text-4xl mb-4">{card.title}</h3>
            <Image src={card.image} alt={card.imageAlt} className="mb-4" />
            <p
              className={`text-2xl lg:text-[1.875rem] leading-tight ${card.bodyClassName}`}
            >
              {card.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Inspired;
