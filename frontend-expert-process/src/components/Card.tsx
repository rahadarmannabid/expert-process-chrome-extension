interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ className, children }) => {
  return (
    <div
      className={`
        min-w-[360px] h-full p-4 bg-white rounded-lg shadow-lg border border-slate-200 ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
