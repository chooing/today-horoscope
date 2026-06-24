/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProfileForm } from './ProfileForm';

function setBirthday(value: string) {
  const input = screen.getByLabelText('생일');
  fireEvent.change(input, { target: { value } });
}

describe('ProfileForm', () => {
  it('renders a birthday field and the three job options', () => {
    render(<ProfileForm onSubmit={jest.fn()} />);

    expect(screen.getByLabelText('생일')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '기획자' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '개발자' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '디자이너' })).toBeInTheDocument();
  });

  it('blocks submission and shows errors when fields are empty', async () => {
    const onSubmit = jest.fn();
    render(<ProfileForm onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: /시작/ }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('생일을 입력해주세요.')).toBeInTheDocument();
    expect(screen.getByText('직업군을 선택해주세요.')).toBeInTheDocument();
  });

  it('rejects a birthday in the future', async () => {
    const onSubmit = jest.fn();
    render(<ProfileForm onSubmit={onSubmit} />);

    setBirthday('2999-01-01');
    await userEvent.click(screen.getByRole('radio', { name: '개발자' }));
    await userEvent.click(screen.getByRole('button', { name: /시작/ }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('생일은 미래일 수 없어요.')).toBeInTheDocument();
  });

  it('calls onSubmit with the validated profile when input is valid', async () => {
    const onSubmit = jest.fn();
    render(<ProfileForm onSubmit={onSubmit} />);

    setBirthday('1995-07-15');
    await userEvent.click(screen.getByRole('radio', { name: '디자이너' }));
    await userEvent.click(screen.getByRole('button', { name: /시작/ }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ birthday: '1995-07-15', jobGroup: 'designer' });
  });

  it('prefills fields from the initial profile (edit mode)', () => {
    render(
      <ProfileForm
        initial={{ birthday: '1988-12-22', jobGroup: 'planner' }}
        onSubmit={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('생일')).toHaveValue('1988-12-22');
    expect(screen.getByRole('radio', { name: '기획자' })).toBeChecked();
  });

  it('calls onCancel when the cancel control is used', async () => {
    const onCancel = jest.fn();
    render(<ProfileForm onSubmit={jest.fn()} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
