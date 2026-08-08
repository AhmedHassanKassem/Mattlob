import { ArrowLeft, ArrowRight, CloudUpload, Globe, PenLine, TriangleAlert } from "lucide-react";
import Button from "../../../Containers/Button";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { createWorker } from "tesseract.js";
import * as pdfjs from "pdfjs-dist";
import { PSM } from 'tesseract.js';
import { AppDispatch, RootState } from "../../../Redux/store";
import { useDispatch, useSelector } from "react-redux";
import { getSkillsAction } from "../../../Redux/Skills/skillsAction";
import { ICountry, IResume, ISkills } from "../../../Interfaces/interface";
import { axiosInst } from "../../../axios/axios";
import { useTranslation } from "react-i18next";
import { setResumeLangSlice } from "../../../Redux/Slices/resumeLang";
import MattlobSpinner from "../../../Containers/MattlobSpinners";
import { getErrorMessage, logError } from "../../../Utils/errors";
// import { setResumeLangSlice } from "../../../Redux/Slices/resumeLang";
pdfjs.GlobalWorkerOptions.workerPort = null;
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

const SelectResume = () => {
  const [loading, setLoading] = useState(false);
  const [showChangeLangModal, setShowChangeLangModal] = useState(false);
  const [countries, setCountries] = useState([]);
  const dispatch: AppDispatch = useDispatch();
  const token = useSelector((state: RootState) => state.token.token);
  const lang = useSelector((state: RootState) => state.lang.lang);
  const refSkills = useSelector((state: RootState) => state.skills.skills);
  const isDark = useSelector((state: RootState) => state.isDark.isDark); // ✅ أضفت السطر هنا
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation()
  const [selectedLanguage, setSelectedLanguage] = useState('ar');
  const getCountries = async () => {
    try {
      const res = await axiosInst.get('/api/Common/GetAllCountries');
      setCountries(res.data.data || []);
    } catch (err) {
      logError('Select.getCountries', err);
      setCountries([]);
      toast.error(getErrorMessage(err, t("Failed to load countries")));
    }
  };
  const resumeData = {
    certifications: [],
    languages: [],
    work_History: [],
    skills: [],
    personal_Links: ["", ""],
    education: [],
  }
  useEffect(() => {
    getCountries();
  }, []);

  useEffect(() => { }, [loading]);

  const getFilteredSkills = async (search: string = "") => {
    dispatch(getSkillsAction(search, token));
  };

  useEffect(() => {
    const rawTempId = Number(localStorage.getItem("tempId"));
    localStorage.setItem("tempId", JSON.stringify(rawTempId));
    getFilteredSkills();
  }, []);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const extractName = (text: string): { full_name: string } => {
    const firstLines = text.split("\n").slice(0, 15);
    for (const line of firstLines) {
      const trimmed = line.trim();
      // Added French/German keywords
      if (trimmed.length > 2 && trimmed.length < 50 && !/curriculum|resume|cv|biodata|personal|profile|summary|profil|lebenslauf|résumé|sommaire|zusammenfassung/i.test(trimmed)) {
        // Check if it looks like a name (mostly letters, spaces)
        if (!/\d/.test(trimmed) && !/@/.test(trimmed) && !/http/.test(trimmed)) {
          return { full_name: trimmed };
        }
      }
    }
    return { full_name: "" };
  };

  const extractLocation = (text: string, countries: ICountry[]): { city: any; country: any, address_info: string } => {
    let city: any = {};
    let country: any = {};
    let address_info = "";
    const loweredText = text.toLowerCase();
    let foundCountryObj: ICountry | undefined = undefined;

    for (const countryObj of countries) {
      const en = countryObj.en_name?.toLowerCase();
      const ar = countryObj.ar_name?.toLowerCase();
      if ((en && loweredText.includes(en)) || (ar && loweredText.includes(ar))) {
        foundCountryObj = countryObj;
        country = countryObj;
        break;
      }
    }

    if (foundCountryObj) {
      const lines = text.split("\n").slice(0, 30);
      const countryNameEn = (foundCountryObj.en_name || "").toLowerCase();

      for (const line of lines) {
        const loweredLine = line.toLowerCase();
        if (countryNameEn && loweredLine.includes(countryNameEn)) {
          address_info = line.trim();
          // Extract city: find the word before the country or words like "Cairo", "Dubai" etc.
          // For now, take the part after common separators or just the last few words
          let cleanLine = line.replace(new RegExp(foundCountryObj.en_name || "", "gi"), "")
            .replace(new RegExp(foundCountryObj.ar_name || "", "gi"), "")
            .replace(/address|residence|location|street|road|st\.|ave\.|district|city/gi, "")
            .replace(/[,\-–:]/g, " ")
            .trim();

          const parts = cleanLine.split(/\s+/);
          // If it's a long line (e.g. "Dental Care Cairo"), take just the last word
          // as it's more likely to be the city name in many formats
          let cityName = parts.length > 0 ? parts[parts.length - 1] : "";

          if (cityName.length > 2 && cityName.length < 20) {
            city = { en_name: cityName };
            break;
          }
        }
      }
    }
    return { city, country, address_info };
  };

  const extractSkills = (text: string, referenceSkills: ISkills[]): ISkills[] => {
    // Normalize text and skills for better matching
    const loweredText = text.toLowerCase();
    const matchedSkills = referenceSkills.filter(skill => {
      const skillName = skill.en_name?.toLowerCase().trim();
      if (!skillName) return false;
      // Check for exact word match to avoid partial matches like "C" in "Center"
      const pattern = new RegExp(`\\b${skillName.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
      return pattern.test(loweredText);
    });
    return matchedSkills;
  };

  const extractDate = (text: string): string => {
    // Relaxed regexes
    const dobRegexes = [
      /(?:date of birth|dob|born|birth|تاريخ الميلاد|naissance|geburt)\s*[:#-]?\s*(\d{1,2}[-/ .]\d{1,2}[-/ .]\d{2,4})/i,
      /(?:date of birth|dob|born|birth|تاريخ الميلاد|naissance|geburt)\s*[:#-]?\s*(\d{4}[-/ .]\d{1,2}[-/ .]\d{1,2})/i,
      /(\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4})/i,
    ];

    for (const regex of dobRegexes) {
      const match = text.match(regex);
      if (match && match[1]) {
        const dateStr = match[1].trim().replace(/st|nd|rd|th/ig, ""); // Remove ordinals
        const parsedDate = new Date(dateStr);
        if (!isNaN(parsedDate.getTime())) {
          return parsedDate.toISOString().split('T')[0];
        }
      }
    }
    return "";
  };

  const extractMarital = (text: string): string => {
    const firstPart = text.split("\n").slice(0, 30).join(" ");
    if (/\bmarried\b|متزوج|\bmarié\b|\bverheiratet\b/i.test(firstPart)) return "Married";
    if (/\bsingle\b|أعزب|\bcélibataire\b|\bledig\b/i.test(firstPart)) return "Single";
    if (/\bdivorced\b|مطلق|\bdivorcé\b|\bgeschieden\b/i.test(firstPart)) return "Divorced";
    if (/\bwidowed\b|أرمل|\bveuf\b|\bverwitwet\b/i.test(firstPart)) return "Widowed";
    return "";
  };

  const extractMilitary = (text: string): string => {
    const firstPart = text.split("\n").slice(0, 40).join(" ");
    if (/\bexempted\b|\bexempt\b|إعفاء|\bexempté\b|\bbefreit\b/i.test(firstPart)) return "Exempt";
    if (/\bcompleted\b|أدى|تمت|\bterminé\b|\babgeschlossen\b/i.test(firstPart)) return "Completed";
    if (/\bnot completed\b|لم يؤد/i.test(firstPart)) return "Not Completed";
    if (/\bpostponed\b|تأجيل|مؤجل|\breporté\b|\baufgeschoben\b/i.test(firstPart)) return "Postponed";
    if (/\bcurrently serving\b|مجند|\ben service\b|\bim dienst\b/i.test(firstPart)) return "Currently Serving";
    return "";
  };

  const extractGender = (text: string): string => {
    const firstPart = text.split("\n").slice(0, 30).join(" ");
    if (/\bmale\b|ذكر|\bhomme\b|\bmännlich\b/i.test(firstPart)) return "Male";
    if (/\bfemale\b|أنثى|\bfemme\b|\bweiblich\b/i.test(firstPart)) return "Female";
    return "";
  };

  const extractLinks = (text: string): string[] => {
    const links: string[] = [];
    const linkRegex = /(?:https?:\/\/)?(?:www\.)?(linkedin\.com\/in\/[a-zA-Z0-9_-]+|github\.com\/[a-zA-Z0-9_-]+|behance\.net\/[a-zA-Z0-9_-]+|[a-zA-Z0-9-]+\.com\/[^\s]+)/gi;
    const matches = text.match(linkRegex);
    if (matches) {
      matches.forEach(m => {
        if (!links.includes(m) && !m.includes("@") && m.length > 5) links.push(m);
      });
    }
    // Limit to 2 for the interface
    return links.slice(0, 2);
  };

  const extractSummary = (text: string): string => {
    const summaryHeaderRegex = /(?:profile|professional summary|summary|objective|about me|ملخص|نبذة عني|profil|résumé|sommaire|über mich|zusammenfassung)/i;
    const sectionStopRegex = /(?:experience|work|employment|education|skills|languages|contact|reference|military|projects|certifications|awards|expérience|bildung|sprachen)/i;
    const lines = text.split("\n");
    let startIndex = -1;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const colCheck = line.indexOf(':');
      // If it's a short line that matches the header, or a line like "Summary: ..."
      if (summaryHeaderRegex.test(line) && (line.split(" ").length < 6 || colCheck > -1)) {
        startIndex = i;
        break;
      }
    }

    if (startIndex !== -1) {
      let summaryLines = [];
      const headerLine = lines[startIndex].trim();
      // If the header line itself contains text after a colon, start with that
      if (headerLine.includes(':')) {
        const afterColon = headerLine.split(':')[1].trim();
        if (afterColon.length > 10) summaryLines.push(afterColon);
      }

      for (let i = startIndex + 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Stop if we hit another common section header
        if (sectionStopRegex.test(line) && line.split(" ").length < 5) break;

        // Junk filtering: avoid lines that are mostly numbers or look like OCR noise
        // (e.g. more than 5 digits in a row or mostly non-alphabetic)
        if (/\d{5,}/.test(line) && !/http/.test(line)) continue;
        if (line.length < 5 && !/^[A-Za-z]+$/.test(line)) continue;

        summaryLines.push(line);
        if (summaryLines.join(" ").length > 500) break; // Reasonable upper limit
      }
      return summaryLines.join(" ").trim();
    }
    // Fallback: search for a paragraph in the first 20 lines if no header found
    if (startIndex === -1) {
      const firstLines = text.split("\n").slice(0, 20);
      for (const line of firstLines) {
        const trimmed = line.trim();
        if (trimmed.length > 50 && trimmed.length < 400 && !sectionStopRegex.test(trimmed)) {
          return trimmed;
        }
      }
    }
    return "";
  };

  const extractExperience = (text: string): any[] => {
    const experience: any[] = [];
    const expHeaderRegex = /(?:experience|work history|employment history|work experience|employment|الخبرات العملية|الخبرة المهنية|expérience|berufserfahrung)/i;
    const sectionStopRegex = /(?:education|skills|languages|projects|certifications|courses|reference|military|formation|bildung)/i;

    const lines = text.split("\n");
    let inExpSection = false;
    let currentExp: any = {};

    const pushExp = (exp: any) => {
      if (exp.role || exp.company) {
        exp.present = /present|now|current/i.test(exp.to_year || "");
        if (exp.present) exp.to_year = "Present";
        if (!exp.role) exp.role = { en_name: "Role" };
        if (!exp.company) exp.company = "Company";
        experience.push(exp);
      }
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (expHeaderRegex.test(line) && line.split(" ").length < 6) {
        inExpSection = true;
        continue;
      }

      if (inExpSection && sectionStopRegex.test(line) && line.split(" ").length < 5) {
        inExpSection = false;
        pushExp(currentExp);
        currentExp = {};
        break;
      }

      if (inExpSection) {
        const dateRegex = /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|\d{1,2}[/-]\d{4}|\d{4})\s*(?:-|to|until|present|now|–)\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*\d{4}|\d{1,2}[/-]\d{4}|\d{4}|present|now|current)/i;
        const dateMatch = line.match(dateRegex);

        if (dateMatch) {
          pushExp(currentExp);
          currentExp = {};
          currentExp.from_year = dateMatch[1];
          currentExp.to_year = dateMatch[2];

          const textBefore = line.substring(0, dateMatch.index).trim();
          const textAfter = line.substring(dateMatch.index! + dateMatch[0].length).trim();

          if (textBefore.length > 3) {
            currentExp.company = textBefore;
          }
          if (textAfter.length > 3) {
            currentExp.role = { en_name: textAfter };
          }
        } else {
          if (line.length < 80) {
            // Heuristic for role vs company
            if (!currentExp.role && /(?:developer|engineer|manager|officer|consultant|specialist|analyst|designer|head|lead)/i.test(line)) {
              currentExp.role = { en_name: line };
            } else if (!currentExp.company && !currentExp.role) {
              currentExp.company = line;
            } else {
              currentExp.details = (currentExp.details || "") + line + ". ";
            }
          } else {
            currentExp.details = (currentExp.details || "") + line + ". ";
          }
        }
      }
    }
    pushExp(currentExp);
    return experience;
  };

  const extractEducation = (text: string): any[] => {
    const education: any[] = [];
    const eduHeaderRegex = /(?:education|academic|qualifications|التعليم|المؤهلات العلمية|formation|bildung)/i;
    const sectionStopRegex = /(?:experience|skills|languages|projects|certifications|courses|reference|military|expérience|erfahrung)/i;

    const lines = text.split("\n");
    let inEduSection = false;
    let currentEdu: any = {};

    const pushEdu = (edu: any) => {
      if (edu.university || edu.specialty) {
        if (!edu.university) edu.university = { en_name: "University" };
        if (!edu.specialty) edu.specialty = { en_name: "Degree" };
        education.push(edu);
      }
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (eduHeaderRegex.test(line) && line.split(" ").length < 6) {
        inEduSection = true;
        continue;
      }

      if (inEduSection && sectionStopRegex.test(line) && line.split(" ").length < 5) {
        inEduSection = false;
        pushEdu(currentEdu);
        currentEdu = {};
        break;
      }

      if (inEduSection) {
        const yearRegex = /\b(19|20)\d{2}\b/g;
        const years = line.match(yearRegex);

        if (years && years.length > 0) {
          pushEdu(currentEdu);
          currentEdu = {};
          currentEdu.from_year = years[0];
          currentEdu.to_year = years.length > 1 ? years[1] : years[0];

          const textWithoutDate = line.replace(yearRegex, "").trim();
          if (/university|college|institute|school|academy|جامعة|كلية|معهد/i.test(textWithoutDate)) {
            currentEdu.university = { en_name: textWithoutDate };
          } else {
            currentEdu.specialty = { en_name: textWithoutDate };
          }
        } else {
          if (line.length < 80) {
            if (/university|college|institute|school|academy/i.test(line)) {
              currentEdu.university = { en_name: line };
            } else if (/bachelor|master|phd|diploma|degree|psc|msc|bsc/i.test(line)) {
              currentEdu.specialty = { en_name: line };
            } else if (!currentEdu.specialty) {
              currentEdu.specialty = { en_name: line };
            }
          }
        }
      }
    }
    pushEdu(currentEdu);
    return education;
  };

  const extractLanguages = (text: string): any[] => {
    const langs = [];
    const langHeader = /(?:languages?|اللغات|langues|sprachen)/i;
    const lines = text.split("\n");
    let inLangSection = false;

    for (const line of lines) {
      if (langHeader.test(line.trim()) && line.trim().split(" ").length < 4) {
        inLangSection = true;
        continue;
      }
      if (inLangSection && /(?:education|experience|skills|projects|reference)/i.test(line.trim()) && line.trim().split(" ").length < 4) {
        break;
      }

      if (inLangSection) {
        // Split by comma or newline
        const parts = line.split(/,|•|-|\//);
        for (const part of parts) {
          const p = part.trim();
          if (p && p.length < 20) {
            // Basic check to see if it looks like a language or proficiency
            // Ignoring proficiency for now, effectively getting just items
            langs.push({ language: p, proficiency: "Good" });
          }
        }
      }
    }
    return langs;
  }

  const parsedResume = (text: string, countries: ICountry[], refSkills: ISkills[]): IResume => {
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = emailMatch ? emailMatch[0] : "";

    // Improved Phone Regex (International)
    const phoneRegex = /(?:\+?\d{1,4}[-.\s]?)?\(?\d{2,5}\)?[-.\s]?\d{3,5}[-.\s]?\d{3,6}/;
    const phoneMatch = text.match(phoneRegex);
    const phone = phoneMatch ? phoneMatch[0].replace(/[^\d+]/g, '') : "";

    const { full_name } = extractName(text);
    const { city, country, address_info } = extractLocation(text, countries);
    const birth_date = extractDate(text);
    const marital_status = extractMarital(text);
    const military_status = extractMilitary(text);
    const gender = extractGender(text);
    const personal_Links = extractLinks(text);
    const skills = extractSkills(text, refSkills);
    const summary = extractSummary(text);

    // Prioritizing Fill.tsx fields (strings/dropdowns)
    // De-prioritizing complex arrays if text is short or simple
    const isLargeResume = text.split("\n").length > 30;
    const work_History = isLargeResume ? extractExperience(text) : [];
    const education = isLargeResume ? extractEducation(text) : [];
    const languages = isLargeResume ? extractLanguages(text) : [];

    return {
      full_name,
      city,
      country,
      address_info,
      birth_date,
      marital_status,
      military_status,
      gender,
      phone,
      email,
      summary,
      skills,
      work_History,
      education,
      languages,
      personal_Links
    };
  };

  const extractTextFromPDF = async (buffer: ArrayBuffer): Promise<string> => {
    try {
      const pdf = await pdfjs.getDocument({
        data: buffer,
        standardFontDataUrl: undefined,
        cMapUrl: undefined,
        cMapPacked: false,
        verbosity: 0,
        disableAutoFetch: true,
        disableStream: true,
        disableRange: true
      }).promise;

      let fullText = "";
      const totalPages = pdf.numPages;

      for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
        try {
          const page = await pdf.getPage(pageNumber);
          const textContent = await page.getTextContent();
          let pageText = "";
          let lastY = null;
          for (const item of textContent.items) {
            if (item.hasOwnProperty('str')) {
              const textItem = item as any;
              if (lastY !== null && Math.abs(lastY - textItem.transform[5]) > 5) {
                pageText += "\n";
              }
              pageText += textItem.str;
              if (textItem.hasEOL) {
                pageText += "\n";
              } else if (textItem.str && !textItem.str.endsWith(" ")) {
                pageText += " ";
              }
              lastY = textItem.transform[5];
            }
          }
          pageText = pageText
            .replace(/\s+/g, ' ')
            .replace(/\n\s*\n/g, '\n')
            .trim();

          if (pageText) {
            fullText += pageText + "\n";
          }
          page.cleanup();
        } catch (pageError) {
          console.warn(`Error processing page ${pageNumber}:`, pageError);
          continue;
        }
      }

      fullText = fullText
        .replace(/\s+/g, ' ')
        .replace(/\n\s*\n/g, '\n')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .trim();

      return fullText;
    } catch (error) {
      console.error("PDF extraction error:", error);
      throw new Error("Failed to extract text from PDF");
    }
  };

  const extractTextWithOCR = async (buffer: ArrayBuffer): Promise<string> => {
    try {
      const pdf = await pdfjs.getDocument({
        data: buffer,
        verbosity: 0
      }).promise;

      let fullText = "";
      const totalPages = Math.min(pdf.numPages, 3);

      for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
        try {
          const page = await pdf.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 2.5 });

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;

          canvas.width = viewport.width;
          canvas.height = viewport.height;
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          await page.render({
            canvasContext: ctx,
            viewport,
            background: 'white'
          }).promise;

          const blob = await new Promise<Blob>((resolve) => {
            canvas.toBlob((blob) => resolve(blob!), "image/png", 1.0);
          });

          if (blob) {
            const worker = await createWorker("eng+ara");
            await worker.setParameters({
              tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@.-+() \n\t',
              tessedit_pageseg_mode: PSM.SINGLE_COLUMN
            });

            const { data: { text, confidence } } = await worker.recognize(blob);
            if (confidence > 60) {
              fullText += text + "\n";
            }
            await worker.terminate();
          }

          page.cleanup();
        } catch (pageError) {
          console.warn(`OCR error on page ${pageNumber}:`, pageError);
          continue;
        }
      }

      return fullText.trim();
    } catch (error) {
      console.error("OCR extraction error:", error);
      throw new Error("Failed to extract text using OCR");
    }
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error("Please upload a PDF file only.");
      return;
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error("File size should not exceed 10MB.");
      return;
    }

    if (file.size === 0) {
      toast.error("The uploaded file is empty.");
      return;
    }

    setLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const bufferForOCR = arrayBuffer.slice(0);
      let extractedText = await extractTextFromPDF(arrayBuffer);

      if (!extractedText || extractedText.trim().length < 20) {
        console.warn("Switching to OCR...");
        toast.info("Using OCR...");
        extractedText = await extractTextWithOCR(bufferForOCR);
        console.log(extractedText);
      }

      if (!extractedText || extractedText.trim().length < 10) {
        toast.error("No readable content found in the document.");
        return;
      }

      const resume = parsedResume(extractedText, countries, refSkills);
      if (!resume.full_name && !resume.email) {
        toast.warning("Couldn't detect basic details (name/email). You may need to fill them manually.");
      }

      localStorage.setItem("resumeData", JSON.stringify(resume));
      toast.success("CV uploaded and processed successfully!");
      setLoading(false);
      dispatch(setResumeLangSlice(selectedLanguage))
      localStorage.setItem('resumeLang', selectedLanguage)
      navigate("/build-resume/fill-data");

    } catch (error) {
      const errMsg = (error as any)?.message || "";
      console.error("CV processing failed:", error);

      if (errMsg.includes("No readable text")) {
        toast.error("Could not read text from the PDF. Please ensure it's not password protected or corrupted.");
      } else if (errMsg.includes("OCR")) {
        toast.error("OCR processing failed. Please try with a clearer document.");
      } else {
        toast.error("Failed to process CV. Please try again or use a different file.");
      }
    } finally {
      setLoading(false);
    }
  };

  const goBuildResume = () => {
    dispatch(setResumeLangSlice(selectedLanguage))
    localStorage.setItem('resumeLang', selectedLanguage)
    setLoading(true);
    localStorage.setItem("resumeData", JSON.stringify(resumeData));
    setTimeout(() => {
      setLoading(false);
      navigate("/build-resume/choose-temp");
    }, 3000);
  };
  const languages = [
    { code: 'ar', name: t('Arabic') },
    { code: 'en', name: t('English') },
    { code: 'fr', name: t('French') },
    { code: 'de', name: t('German') },
  ];
  const chooseLang = (code: string) => {
    setSelectedLanguage(code)
    setShowChangeLangModal(!showChangeLangModal)
    dispatch(setResumeLangSlice(code))
    localStorage.setItem('resumeLang', code)
  }

  return (
    <div className={`grid grid-cols-12 min-h-screen lg:pt-0 scrollbar-hide overflow-hidden ${isDark ? "bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white" : "bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50 text-black"}`}>
      {showChangeLangModal && (
        <div className="fixed inset-0 flex justify-center items-center z-50 backdrop-blur-sm bg-black/30">
          <div className="bg-white w-[90%] lg:max-w-lg max-w-sm rounded-3xl shadow-xl p-6 animate__animated animate__fadeIn animate__faster">

            <h3 className="text-center text-lg text-gray-800 font-semibold leading-6 flex">
              <TriangleAlert size={50} className="text-orange-400" /> {t("Changing the language will reset your resume and delete all entered data. Do you want to proceed?")}
            </h3>

            <div className="mt-6 flex  gap-2">
              <button
                onClick={() => { localStorage.setItem('resumeData', JSON.stringify({})), setShowChangeLangModal(false) }}
                className="w-full py-3 bg-red-600 text-white rounded-2xl text-base font-medium active:opacity-70"
              >
                {t("Confirm")}
              </button>

              <button
                onClick={() => setShowChangeLangModal(false)}
                className="w-full py-3 bg-gray-100 text-gray-700 rounded-2xl text-base font-medium active:bg-gray-200"
              >
                {t("Cancel")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Section with Sky Gradient */}
      <div className={`col-span-12 ${isDark ? "text-white" : "text-sky-700"} flex justify-center relative`}>
        <div className="relative z-10">
          <p className="text-center lg:text-4xl text-3xl font-bold pt-5 bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
            {t("What do you want to do?")}
          </p>
          <p className="lg:text-sm text-xs text-center pt-2 text-sky-600/80">
            {t("Upload or build your resume and see it live in your selected template")}
          </p>
        </div>

        {/* Decorative Sky Elements */}
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-sky-200/20 rounded-full blur-3xl"></div>
        <div className="absolute top-10 right-1/4 w-24 h-24 bg-blue-200/20 rounded-full blur-2xl"></div>
      </div>

      {/* Language Selection Section */}
      <div className="col-span-12 flex justify-center items-center py-2 px-2  animate__animated animate__fadeInDown">
        <div className={`rounded-2xl shadow-lg p-4 w-full max-w-lg transition-all duration-500 ${isDark
          ? "bg-gradient-to-br from-slate-800 to-blue-900 border border-sky-500/20"
          : "bg-white/80 backdrop-blur-sm border-2 border-sky-100"
          }`}>
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-gradient-to-br from-sky-400 to-blue-500 p-2 rounded-full">
              <Globe size={24} className="text-white" />
            </div>
            <p className={`font-bold text-sm bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent`}>
              {t("Select Resume Language")}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {languages.map((language) => (
              <button
                key={language.code}
                onClick={() => chooseLang(language.code)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 hover:scale-105 ${selectedLanguage === language.code
                  ? isDark
                    ? "bg-gradient-to-br from-sky-500 to-blue-600 shadow-lg"
                    : "bg-gradient-to-br from-sky-400 to-blue-500 shadow-lg"
                  : isDark
                    ? "bg-slate-700/50 hover:bg-slate-700"
                    : "bg-sky-50 hover:bg-sky-100"
                  }`}
              >
                <span className={`text-sm font-medium ${selectedLanguage === language.code
                  ? "text-white"
                  : isDark ? "text-sky-200" : "text-sky-700"
                  }`}>
                  {language.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Upload Resume Card */}
      <div className="lg:col-span-6 col-span-12 lg:py-0 py-5 flex justify-center items-center lg:pt-0 pt-15 animate__animated animate__fadeInUp">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx"
          onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
        />

        <Button
          onClick={handleClick}
          btnContentClassname="p-0"
          buttonContent={
            <div className={`w-90 flex flex-col justify-center items-center text-center rounded-2xl shadow-lg lg:px-20 lg:py-15 py-10 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 ${isDark
              ? "bg-gradient-to-br from-slate-800 to-blue-900 border border-sky-500/20"
              : "bg-white/80 backdrop-blur-sm border-2 border-sky-100"
              }`}>
              <div className="bg-gradient-to-br from-sky-400 to-blue-500 p-4 rounded-full mb-5 shadow-lg">
                <CloudUpload size={40} strokeWidth={1.5} className="text-white" />
              </div>
              <p className={`font-bold text-2xl bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent`}>
                {t("uploadResume")}
              </p>
            </div>
          }
        />
      </div>

      {/* Build Resume Card */}
      <div className="lg:col-span-6 col-span-12 flex justify-center items-center animate__animated animate__fadeInUp">
        <Button
          onClick={goBuildResume}
          buttonContent={
            <div className={`w-90 flex flex-col justify-center items-center text-center rounded-2xl shadow-lg lg:px-10 lg:py-15 py-10 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 ${isDark
              ? "bg-gradient-to-br from-slate-800 to-blue-900 border border-sky-500/20"
              : "bg-white/80 backdrop-blur-sm border-2 border-sky-100"
              }`}>
              <div className="bg-gradient-to-br from-blue-400 to-sky-500 p-4 rounded-full mb-5 shadow-lg">
                <PenLine size={40} strokeWidth={1.5} className="text-white" />
              </div>
              <p className={`font-bold text-2xl bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent`}>
                {t("buildFrom")}
              </p>
            </div>
          }
        />
      </div>

      {/* Back Button */}
      <div className="flex justify-start items-center font-bold">
        <Button
          onClick={() => navigate(-1)}
          buttonContent={
            <div className={`flex gap-1 lg:mx-30 ${isDark ? "text-white" : "text-sky-400"} p-3 rounded-full px-10 hover:bg-sky-100/50 transition-all duration-300`}>
              {lang === "en" ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}
              <p>{t("previous")}</p>
            </div>
          }
        />
      </div>

      {loading && (
        <div className='min-h-screen items-center flex justify-center bg-gray-900/90 fixed inset-0 z-50'>
          <MattlobSpinner variant='orbit' size='md' color='white' />
        </div>
      )}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SelectResume;
