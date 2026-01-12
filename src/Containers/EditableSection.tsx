import { Pen } from "lucide-react";

interface EditableSectionProps {
  children: React.ReactNode;
  onEdit?: () => void;
  t: (key: string) => string;
  accentColor: string;

}

const EditableSection: React.FC<EditableSectionProps> = ({ children, onEdit, accentColor , t }) => (
  <div className="relative group p-1 rounded-md">
    {/* CONTENT */}
    <div className="relative z-10">
      {children}
    </div>

    {/* OVERLAY */}
    <div
      className="absolute inset-0 bg-[#3c74b5]/50 opacity-0 group-hover:opacity-100 
      transition-opacity z-50 duration-300 rounded-md h-full"
      style={{ borderColor: accentColor }}
    ></div>

    {/* EDIT BTN */}
    <button
      onClick={onEdit}
      className="
        absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
        opacity-0 group-hover:opacity-100
        transition-all duration-300 z-50 
        bg-white text-black rounded-full shadow-lg
        text-sm font-semibold  flex gap-1 p-5
      "
    >
      {t("Edit")} <Pen size={15}/> 
    </button>
  </div>
);

export default EditableSection;
