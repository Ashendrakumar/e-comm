import { fireEvent, render, screen } from '@testing-library/react-native';
import App from '../../App';

const wait = { timeout: 5000 };

test('a customer can refuse a wrong password, then sign in and see their account', async () => {
  await render(<App />);
  await fireEvent.press(await screen.findByRole('tab', { name: 'Account' }, wait));
  await fireEvent.press(await screen.findByRole('button', { name: 'Sign in' }, wait));

  await fireEvent.changeText(await screen.findByLabelText('Email', {}, wait), 'shopper@example.com');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'nope');
  const buttons = screen.getAllByRole('button', { name: 'Sign in' });
  await fireEvent.press(buttons[buttons.length - 1]);
  expect(await screen.findByText('Incorrect email or password.', {}, wait)).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Use the sample account'));
  expect(await screen.findByText('Sample Shopper', {}, wait)).toBeTruthy();
}, 20000);
