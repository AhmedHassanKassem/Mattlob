import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface DatePickerProps {
  name: string;
  value?: string; 
  onChange: (e: { target: { name: string; value: string } }) => void;
  errorsMessage?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  language?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({
  name,
  value,
  onChange,
  errorsMessage,
  label,
  placeholder,
  disabled = false,
  className = "",
  language = 'ar'
}) => {

  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState<Date>(value ? new Date(value) : new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(value ? new Date(value) : null);
  const [mode, setMode] = useState<'day' | 'month' | 'year'>('day');  // ★★ NEW MODE
  const {t : tr} = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null);
  
  const t = {
    months: language === 'ar'
      ? ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']
      : language === 'fr' ? ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']
      : language === 'de' ? ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'] 
      : ['January','February','March','April','May','June','July','August','September','October','November','December'],

    daysOfWeek: language === 'ar'
      ? ['أحد','إثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت']
      : language === 'fr' ? ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam']
      : language === 'de' ? ['So','Mo','Di','Mi','Do','Fr','Sa']
      : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
  };

  const isRTL = language === 'ar';

  const getDaysInMonth = (date: Date): (Date | null)[] => {
    const y = date.getFullYear();
    const m = date.getMonth();
    const first = new Date(y, m, 1).getDay();
    const count = new Date(y, m + 1, 0).getDate();
    const arr: (Date | null)[] = [];
    for (let i = 0; i < first; i++) arr.push(null);
    for (let i = 1; i <= count; i++) arr.push(new Date(y, m, i));
    return arr;
  };

  const days = getDaysInMonth(currentMonth);
  const handleSelect = (d: Date) => {
    setSelectedDate(d);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    onChange({ target: { name, value: `${year}-${month}-${day}` } });
    setIsOpen(false);
    setMode('day');
  };

  const formatDisplayDate = (date: Date | null) => {
    if (!date) 
    return placeholder || tr("Pick a date");
    return language === 'ar'
      ? `${date.getDate()} ${t.months[date.getMonth()]} ${date.getFullYear()}`
      : `${t.months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  useEffect(() => {
    if (value) {
      const d = new Date(value);
      setSelectedDate(d);
      setCurrentMonth(d);
    }
  }, [value]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setMode('day');
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className={`relative ${className}`} ref={containerRef}>

      {/* Label */}
      {label && (
        <label
          className={`block text-md text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}
        >
          {label}
        </label>
      )}

      {/* Input */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full px-4 py-2 bg-white border rounded-md flex items-center transition-all
          ${isRTL ? 'text-right' : 'text-left'}
          ${disabled ? 'bg-gray-50 opacity-60' : 'cursor-pointer'}
          ${errorsMessage ? 'border-red-400' : isOpen ? 'border-blue-500 shadow' : 'border-gray-300'}
        `}
      >
        {isRTL ? (
          <>
            <Calendar className="w-5 h-5 ml-2 text-gray-500" />
            {formatDisplayDate(selectedDate)}
          </>
        ) : (
          <>
            <span className="flex-1">{formatDisplayDate(selectedDate)}</span>
            <Calendar className="w-5 h-5 text-gray-500" />
          </>
        )}
      </button>

      {/* Error */}
      {errorsMessage && (
        <p className={`text-red-500 text-sm mt-2 ${isRTL ? 'text-right' : 'text-left'}`}>
          {errorsMessage}
        </p>
      )}

      {/* Popup */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 bg-white rounded-lg shadow-xl p-4 mt-2 z-50">

          {/* Header */}
          <div className="flex items-center justify-between mb-4">

            {/* Prev */}
            <button
              className="p-2 hover:bg-gray-100 rounded"
              onClick={(e) => {
                   e.preventDefault();
                if (mode === 'day')
                  setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
                if (mode === 'year')
                  setCurrentMonth(new Date(currentMonth.getFullYear() - 12, currentMonth.getMonth()));
              }}
            >
              {isRTL ? <ChevronRight /> : <ChevronLeft />}
            </button>

            {/* Title → click month/year */}
            <div className="text-lg font-bold flex gap-2">
              <span
                className="cursor-pointer hover:text-blue-600"
                onClick={() => setMode('month')}
              >
                {t.months[currentMonth.getMonth()]}
              </span>

              <span
                className="cursor-pointer hover:text-blue-600"
                onClick={() => setMode('year')}
              >
                {currentMonth.getFullYear()}
              </span>
            </div>

            {/* Next */}
            <button
              className="p-2 hover:bg-gray-100 rounded"
              onClick={(e) => {
                   e.preventDefault();
                if (mode === 'day')
                  setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
                if (mode === 'year')
                  setCurrentMonth(new Date(currentMonth.getFullYear() + 12, currentMonth.getMonth()));
              }}
            >
              {isRTL ? <ChevronLeft /> : <ChevronRight />}
            </button>
          </div>

          {/* MONTH PICKER */}
          {mode === 'month' && (
            <div className="grid grid-cols-3 gap-3">
              {t.months.map((m, i) => (
                <button
                  key={m}
                  className="py-2 rounded-lg hover:bg-blue-50"
                  onClick={() => {
                    setCurrentMonth(new Date(currentMonth.getFullYear(), i, 1));
                    setMode('day');
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          )}

          {/* YEAR PICKER */}
          {mode === 'year' && (
            <div className="grid grid-cols-4 gap-3">
              {Array.from({ length: 20 }, (_, idx) => currentMonth.getFullYear() - 10 + idx)
                .map((yr) => (
                  <button
                    key={yr}
                    className="py-2 rounded-lg hover:bg-blue-50"
                    onClick={() => {
                      setCurrentMonth(new Date(yr, currentMonth.getMonth(), 1));
                      setMode('day');
                    }}
                  >
                    {yr}
                  </button>
                ))}
            </div>
          )}

          {/* DAY PICKER */}
          {mode === 'day' && (
            <>
              <div className="grid grid-cols-7 text-center text-gray-500 mb-2">
                {t.daysOfWeek.map((d) => (
                  <div key={d} className="py-1 text-sm">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {days.map((d, idx) => (
                  <button
                    key={idx}
                    disabled={!d}
                    onClick={() => d && handleSelect(d)}
                    className={`
                      h-10 rounded-lg text-sm
                      ${!d ? 'invisible' : 'hover:bg-gray-100'}
                      ${d && selectedDate && d.toDateString() === selectedDate.toDateString()
                        ? 'bg-blue-600 text-white'
                        : ''}
                    `}
                  >
                    {d?.getDate()}
                  </button>
                ))}
              </div>
            </>
          )}

        </div>
      )}
    </div>
  );
};

export default DatePicker;
