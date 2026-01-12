import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/store';
import { tempProps } from '../../../Interfaces/interface';
import { templates } from './TempCompArr';

// Sample resume data used by all templates
export const sampleResume: tempProps = {
    color: '#374151',
    image: {},
    resume: {
        full_name: 'Put your name here',
        address_info: 'Address',
        city: { en_name: "City", ar_name: "المدينة" },
        country: { en_name: "Country", ar_name: "الدولة" },
        village: { en_name: "Village", ar_name: "القرية" },
        province: { en_name: "Province", ar_name: "المحافظة" },
        phone: '+1 (555) 123-4567',
        marital_status: 'Single',
        military_status: 'Completed',
        email: 'your.email@example.com',
        summary: 'Write some words about yourself, tell employers more...',
        work_History: [
            {
                role: { en_name: "Job Title", ar_name: "المسمى الوظيفي" },
                company: 'Company Name',
                from_year: '2020',
                to_year: '2021',
                from_month: '1',
                to_month: '1',
                address_info: 'Company Address',
                remote: false,
                employmentType: "full_time",
                present: true,
                country: { en_name: "Country", ar_name: "الدولة" },
                city: { en_name: "City", ar_name: "المدينة" },
                province: {},
                village: {},
                details: 'Describe your responsibilities and achievements...'
            },
        ],
        volunteers: [],
        public_service: [],
        skills: [
            { en_name: "Skill 1", ar_name: "مهارة 1" },
            { en_name: "Skill 2", ar_name: "مهارة 2" }
        ],
        education: [
            {
                edu_type: "university",
                edu_level: 'Degree / Certificate',
                university: { en_name: "University Name", ar_name: "اسم الجامعة" },
                specialty: { en_name: "Major", ar_name: "التخصص" },
                college: {},
                institute: {},
                country: { en_name: "Country", ar_name: "الدولة" },
                city: { en_name: "City", ar_name: "المدينة" },
                from_year: '2016',
                to_year: '2020'
            },
        ],
        languages: [
            { language: "English", proficiency: "Fluent" }
        ]
    }
};

interface TemplatePreviewProps {
    selectedTempId?: number;
    Template?: any;
    resume?: any;
    color?: string;
    accentColor?: string;
    scale?: number;
    baseWidth?: number;
    height?: number;
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({
    selectedTempId,
    Template,
    resume,
    color,
    accentColor = "#374151",
    scale = 0.45,
    baseWidth = 1000,
    height,
}) => {
    const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang);

    // Find template if selectedTempId is provided, fallback to first template
    const templateData = Template || (selectedTempId ? templates.find(t => t.id === Number(selectedTempId)) : templates[0]) || templates[0];

    // Use provided resume or fallback to sample resume
    const finalResume = resume || sampleResume.resume;
    const finalColor = color || accentColor;

    return (
        <div
            className="relative overflow-y-auto scrollbar-hide"
            style={{
                width: `${baseWidth * scale}px`,
                height: height ? `${height * scale}px` : "auto",
                maxHeight: "100%",
            }}
        >
            <div
                style={{
                    padding: `${20 * scale}px`,
                    width: `${'100%'}`,
                }}
            >
                {templateData && (
                    <templateData.type
                        resume={finalResume}
                        resumeLang={resumeLang}
                        accentColor={finalColor}
                        isEditable={false}
                    />
                )}
            </div>
        </div>
    );
};

export default TemplatePreview;
