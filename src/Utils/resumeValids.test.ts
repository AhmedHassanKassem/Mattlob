import { describe, expect, it } from 'vitest';
import { IEducation, IExperience, IResume, ISkills } from '../Interfaces/interface';
import {
  getLastAllowedPath,
  isEducationComplete,
  isPersonalDataComplete,
  isSkillsComplete,
  isWorkHistoryComplete,
} from './resumeValids';

const education = [{ id: 1 } as unknown as IEducation];
const workHistory = [{ id: 1 } as unknown as IExperience];
const skills: ISkills[] = [{ id: 1, en_name: 'React' }];

const completePersonalData: IResume = {
  full_name: 'Ahmed',
  email: 'ahmed@example.com',
  phone: '+201000000000',
  address_info: 'Cairo, Egypt',
  country: { id: 1, en_name: 'Egypt', ar_name: 'مصر' },
  city: { id: 2, en_name: 'Cairo', ar_name: 'القاهرة' },
};

const fullResume: IResume = {
  ...completePersonalData,
  education,
  work_History: workHistory,
  skills,
};

describe('isPersonalDataComplete', () => {
  it('returns true when every personal field is filled', () => {
    expect(isPersonalDataComplete(completePersonalData)).toBe(true);
  });

  it('returns false when the resume is undefined', () => {
    expect(isPersonalDataComplete()).toBe(false);
  });

  it.each([
    ['full_name', { full_name: undefined }],
    ['email', { email: '' }],
    ['phone', { phone: '   ' }],
    ['address_info', { address_info: '' }],
  ])('returns false when %s is missing or blank', (_field, override) => {
    expect(isPersonalDataComplete({ ...completePersonalData, ...override })).toBe(false);
  });

  it('returns false when country or city is an empty object', () => {
    expect(isPersonalDataComplete({ ...completePersonalData, country: {} })).toBe(false);
    expect(isPersonalDataComplete({ ...completePersonalData, city: {} })).toBe(false);
  });
});

describe('list-based step validators', () => {
  it('validate education', () => {
    expect(isEducationComplete({ education })).toBe(true);
    expect(isEducationComplete({ education: [] })).toBe(false);
    expect(isEducationComplete()).toBe(false);
  });

  it('validate work history', () => {
    expect(isWorkHistoryComplete({ work_History: workHistory })).toBe(true);
    expect(isWorkHistoryComplete({ work_History: [] })).toBe(false);
    expect(isWorkHistoryComplete()).toBe(false);
  });

  it('validate skills', () => {
    expect(isSkillsComplete({ skills })).toBe(true);
    expect(isSkillsComplete({ skills: [] })).toBe(false);
    expect(isSkillsComplete()).toBe(false);
  });
});

describe('getLastAllowedPath', () => {
  it('sends an empty resume back to the personal data step', () => {
    expect(getLastAllowedPath()).toBe('/build-resume/fill-data');
    expect(getLastAllowedPath({})).toBe('/build-resume/fill-data');
  });

  it('walks the steps in order as the resume gets filled', () => {
    expect(getLastAllowedPath(completePersonalData)).toBe('/build-resume/add-educ');
    expect(getLastAllowedPath({ ...completePersonalData, education })).toBe(
      '/build-resume/work-history',
    );
    expect(
      getLastAllowedPath({ ...completePersonalData, education, work_History: workHistory }),
    ).toBe('/build-resume/add-skills');
  });

  it('allows the download step once every section is complete', () => {
    expect(getLastAllowedPath(fullResume)).toBe('/build-resume/pdf-download');
  });
});
