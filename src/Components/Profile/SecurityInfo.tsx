import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { Key, Loader2 } from 'lucide-react';
import { axiosInst } from '../../axios/axios';
import Input from '../../Containers/Input';

const SecurityInfo: React.FC = () => {
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);

    const [passwordData, setPasswordData] = useState({
        old_pass: '',
        new_pass: '',
        confirm_pass: ''
    });

    const [errors, setErrors] = useState<Partial<Record<keyof typeof passwordData, string>>>({});

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
        if (errors[name as keyof typeof passwordData]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    const validatePassword = (): boolean => {
        const newErrors: Partial<Record<keyof typeof passwordData, string>> = {};
        let isValid = true;

        if (!passwordData.old_pass) {
            newErrors.old_pass = t('Current password is required');
            isValid = false;
        }

        if (!passwordData.new_pass) {
            newErrors.new_pass = t('New password is required');
            isValid = false;
        } else if (passwordData.new_pass.length < 6) {
            newErrors.new_pass = t('Password must be at least 6 characters');
            isValid = false;
        }

        if (passwordData.new_pass !== passwordData.confirm_pass) {
            newErrors.confirm_pass = t('Passwords do not match');
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const onPasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validatePassword()) {
            return;
        }

        setLoading(true);
        try {
            const response = await axiosInst.put('/api/Profile/changePassword', passwordData);
            if (response.data?.message?.messageTypeName === "error") {
                response.data?.message?.messages.forEach((element : {code : number ,  message : string}) => {
                   toast.error(element.message); 
                });
            }else{
             toast.success(response.data?.message?.messageTypeName);
               setPasswordData({ old_pass: '', new_pass: '', confirm_pass: '' });             
            }
        } catch (error: any) {
            const message = error.response?.data?.message || t('Failed to change password');
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={onPasswordSubmit} className="p-10 space-y-10">
            <section>
                <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center gap-3 border-b pb-4 border-gray-100">
                    <Key className="w-6 h-6 text-sky-600" />
                    {t('Change Password')}
                </h2>

                <div className="space-y-6 max-w-lg">
                    <Input
                        label={t('Current Password')}
                        name="old_pass"
                        type="password"
                        value={passwordData.old_pass}
                        onChange={handlePasswordChange}
                        errorMessage={errors.old_pass}
                        className={`w-full px-5 py-3 bg-gray-50 border-2 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition-all duration-300 ${errors.old_pass ? 'border-red-300' : 'border-gray-100 focus:border-sky-500'}`}
                        placeholderType="••••••••"
                    />

                    <Input
                        label={t('New Password')}
                        name="new_pass"
                        type="password"
                        value={passwordData.new_pass}
                        onChange={handlePasswordChange}
                        errorMessage={errors.new_pass}
                        className={`w-full px-5 py-3 bg-gray-50 border-2 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition-all duration-300 ${errors.new_pass ? 'border-red-300' : 'border-gray-100 focus:border-sky-500'}`}
                        placeholderType="••••••••"
                    />

                    <Input
                        label={t('Confirm New Password')}
                        name="confirm_pass"
                        type="password"
                        value={passwordData.confirm_pass}
                        onChange={handlePasswordChange}
                        errorMessage={errors.confirm_pass}
                        className={`w-full px-5 py-3 bg-gray-50 border-2 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition-all duration-300 ${errors.confirm_pass ? 'border-red-300' : 'border-gray-100 focus:border-sky-500'}`}
                        placeholderType="••••••••"
                    />
                </div>
            </section>

            <div className="flex w-full lg:justify-end sm:flex-row gap-6 pt-10">
                <button
                    type="submit"
                    disabled={loading}
                    className="lg:max-w-xs w-full py-3 px-8 bg-sky-600 to-indigo-700 text-white rounded-2xl font-bold shadow-xl hover:shadow-2xl  disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin text-white" /> : null}
                    {t('Update Password')}
                </button>
            </div>
        </form>
    );
};

export default SecurityInfo;
