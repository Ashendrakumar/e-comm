export const emailInput = {
  icon: 'ti-mail',
  keyboardType: 'email-address',
  autoCapitalize: 'none',
  autoComplete: 'email',
  autoCorrect: false,
} as const;

export const passwordInput = {
  icon: 'ti-lock',
  secureTextEntry: true,
  autoCapitalize: 'none',
  autoCorrect: false,
} as const;

export const checkNewPassword = (v: string) =>
  v.length < 8 ? 'Use at least 8 characters.' : /^\d+$/.test(v) && 'Add some letters, not only numbers.';
