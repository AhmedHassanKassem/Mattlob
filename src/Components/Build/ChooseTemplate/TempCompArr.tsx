import Template1 from "./Template1";
import Template2 from "./Template2";

export const templates = [
  { id: 1, type: Template1, withColumn: false, withImage: false },
  { id: 2, type: Template2, withColumn: true, withImage: true },
];

export const colorOptions = [
  { label: 'Indigo', css: 'bg-[#c9c8c8]', code: '#c9c8c8' },
  { label: 'Amber', css: 'bg-[#252626]', code: '#252626' },
  { label: 'Teal', css: 'bg-[#3d68b2]', code: '#3d68b2' },
  { label: 'Teal', css: 'bg-[#4096d2]', code: '#4096d2' },

];

export default templates;
