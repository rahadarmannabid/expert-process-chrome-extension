interface ButtonProps {
  onClick?: () => void;
  children?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ onClick, children }) => (
  <button
    className="h-min w-min text-white bg-blue-500 hover:bg-blue-600 cursor-pointer rounded-lg text-sm px-4 py-2 whitespace-nowrap"
    onClick={onClick}
  >
    {children}
  </button>
);

export default Button;
