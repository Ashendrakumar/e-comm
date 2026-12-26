import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button, Callout, TextField } from '@/components/common';

test('Button runs its action, and does nothing while busy', async () => {
  const press = jest.fn();
  await render(<Button title="Save" onPress={press} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
  expect(press).toHaveBeenCalledTimes(1);

  await screen.rerender(<Button title="Save" onPress={press} busy />);
  await fireEvent.press(screen.getByRole('button'));
  expect(press).toHaveBeenCalledTimes(1);
});

test('TextField shows its error and can reveal a password', async () => {
  await render(<TextField label="Password" value="secret" secureTextEntry error="Too short." />);
  expect(screen.getByText('Too short.')).toBeTruthy();
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  await fireEvent.press(screen.getByLabelText('Show password'));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
});

test('Callout uses the longer label for screen readers', async () => {
  const act = jest.fn();
  await render(
    <Callout title="Hi" text="Text" action="Try it" actionLabel="Use the sample account" onAction={act} />,
  );
  await fireEvent.press(screen.getByLabelText('Use the sample account'));
  expect(act).toHaveBeenCalled();
});
