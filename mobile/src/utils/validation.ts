export const rules = {
  email: (v: string) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && 'Enter a valid email address.',
  name: (v: string) =>
    (v.trim().length < 2 || v.trim().length > 100) && 'Enter your name, 2 to 100 characters.',
  message: (v: string) =>
    (v.trim().length < 10 || v.trim().length > 2000) && 'Write between 10 and 2,000 characters.',
  phone: (v: string) => {
    const d = v.replace(/\D/g, '').length;
    return (
      !!v.trim() &&
      (!/^[\d+()\-.\s]+$/.test(v) || d < 7 || d > 15) &&
      'Enter a phone number with 7 to 15 digits.'
    );
  },
};
